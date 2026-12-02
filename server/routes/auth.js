const crypto = require("node:crypto");
const express = require("express");
const { db } = require("../db");
const { supabase, createUserSupabase } = require("../supabase");
const {
  NODE_ENV,
  APP_URL,
  SUPABASE_ENABLED,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  FACEBOOK_APP_ID,
  FACEBOOK_APP_SECRET,
} = require("../config");
const {
  parseCookies,
  hashToken,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  getSessionUser,
  requireAuth,
} = require("../middleware/auth");

const router = express.Router();

function supabaseError(error) {
  if (!error) return "Authentication failed.";
  if (/already been registered|already exists/i.test(error.message || "")) {
    return "An account with this email already exists.";
  }
  if (/invalid login|invalid credentials/i.test(error.message || "")) {
    return "Email or password is incorrect.";
  }
  return error.message || "Authentication failed.";
}

const isEmail = (text) => typeof text === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
const isStrongPassword = (text) =>
  typeof text === "string" && text.length >= 8 && /\d/.test(text) && /[A-Za-z]/.test(text);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

router.post("/signup", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ field: "signup-name", error: "Enter your name (at least 2 characters)." });
  }
  if (!isEmail(email) || email.length > 254) {
    return res.status(400).json({ field: "signup-email", error: "Enter a valid email address." });
  }
  if (!isStrongPassword(password)) {
    return res.status(400).json({ field: "signup-password", error: "Use 8+ characters with letters and a number." });
  }
  if (SUPABASE_ENABLED && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: `${APP_URL || getBaseUrl(req)}/` },
    });
    if (error) {
      const duplicate = /already been registered|already exists/i.test(error.message || "");
      return res.status(duplicate ? 409 : 400).json({
        field: "signup-email",
        error: duplicate ? "An account with this email already exists." : supabaseError(error),
      });
    }
    if (data?.session && data.user) {
      return res.status(201).json({
        user: {
          id: data.user.id,
          name: data.user.user_metadata?.name || name,
          email: data.user.email || email,
        },
      });
    }
    return res.status(202).json({ ok: true, message: "Account created. Check your email to confirm the account." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ field: "signup-email", error: "An account with this email already exists." });
  }

  const passwordHash = hashPassword(password);
  const now = Date.now();
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)")
    .run(name, email, passwordHash, now);

  const userId = Number(result.lastInsertRowid);
  const { token, maxAgeMs } = createSession(userId, true);
  setSessionCookie(res, token, maxAgeMs);

  res.status(201).json({ user: { id: userId, name, email } });
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const remember = req.body?.remember !== false;

  if (!isEmail(email)) {
    return res.status(400).json({ field: "login-email", error: "Enter a valid email address." });
  }
  if (!password) {
    return res.status(400).json({ field: "login-password", error: "Enter your password." });
  }
  if (SUPABASE_ENABLED && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data?.user) {
      return res.status(401).json({ field: "login-password", error: supabaseError(error) });
    }
    const u = data.user;
    return res.json({
      session: data.session,
      user: {
        id: u.id,
        name: u.user_metadata?.name || u.user_metadata?.full_name || u.email?.split("@")[0] || "Movie Lover",
        email: u.email || email,
      },
    });
  }

  const user = db
    .prepare("SELECT id, name, email, password_hash, auth_provider FROM users WHERE email = ?")
    .get(email);

  if (user && String(user.password_hash).startsWith("oauth:")) {
    return res.status(401).json({
      field: "login-password",
      error: `This email is linked to ${user.auth_provider} sign-in. Continue with ${user.auth_provider} or reset your password.`,
    });
  }

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ field: "login-password", error: "Email or password is incorrect." });
  }

  const { token, maxAgeMs } = createSession(user.id, remember);
  setSessionCookie(res, token, maxAgeMs);

  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.post("/logout", async (req, res) => {
  if (SUPABASE_ENABLED && supabase) {
    return res.json({ ok: true });
  }
  const user = getSessionUser(req);
  if (user) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(user.tokenHash);
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email } });
});

router.post("/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!isEmail(email)) {
    return res.status(400).json({ field: "forgot-email", error: "Enter a valid email address." });
  }
  if (SUPABASE_ENABLED && supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${APP_URL || getBaseUrl(req)}/`,
    });
    if (error) {
      return res.status(400).json({ field: "forgot-email", error: supabaseError(error) });
    }
  } else {
    const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (user) {
      const rawToken = crypto.randomBytes(24).toString("hex");
      const tokenHash = hashToken(rawToken);
      const expiresAt = Date.now() + 30 * 60 * 1000;
      db.prepare("DELETE FROM password_resets WHERE user_id = ?").run(user.id);
      db.prepare(
        "INSERT INTO password_resets (token_hash, user_id, expires_at, used) VALUES (?, ?, ?, 0)"
      ).run(tokenHash, user.id, expiresAt);
      if (NODE_ENV !== "production") {
        console.log(`[CeneMatch] Password reset token for ${email}: ${rawToken}`);
      }
    }
  }
  res.json({
    ok: true,
    message: `If ${email} has an account, a password reset link has been generated.`,
  });
});

router.post("/reset-password", async (req, res) => {
  const rawToken = String(req.body?.token || "").trim();
  const password = String(req.body?.password || "");

  if (!isStrongPassword(password)) {
    return res.status(400).json({ error: "Use 8+ characters with letters and a number." });
  }
  if (SUPABASE_ENABLED && supabase) {
    const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
    const userClient = createUserSupabase(bearer);
    if (!userClient) return res.status(401).json({ error: "Authentication required." });
    const { data, error } = await userClient.auth.updateUser({ password });
    if (error) return res.status(400).json({ error: supabaseError(error) });
    const u = data?.user;
    return res.json({
      ok: true,
      user: u ? {
        id: u.id,
        name: u.user_metadata?.name || u.user_metadata?.full_name || u.email?.split("@")[0] || "Movie Lover",
        email: u.email || "",
      } : null,
    });
  }
  if (!rawToken) return res.status(400).json({ error: "Reset token is required." });

  const tokenHash = hashToken(rawToken);
  const reset = db
    .prepare("SELECT token_hash, user_id, expires_at, used FROM password_resets WHERE token_hash = ?")
    .get(tokenHash);

  if (!reset || reset.used || reset.expires_at < Date.now()) {
    return res.status(400).json({ error: "Reset token is invalid or expired." });
  }

  const newHash = hashPassword(password);
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(newHash, reset.user_id);
  db.prepare("UPDATE password_resets SET used = 1 WHERE token_hash = ?").run(tokenHash);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(reset.user_id);

  const user = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(reset.user_id);
  const { token, maxAgeMs } = createSession(user.id, true);
  setSessionCookie(res, token, maxAgeMs);

  res.json({ ok: true, user });
});

function getBaseUrl(req) {
  if (APP_URL) return APP_URL;
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "http";
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return `${proto}://${host}`;
}

function upsertOAuthUser(provider, name, email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanName = String(name || cleanEmail.split("@")[0] || "Movie Lover").trim().slice(0, 80);
  let user = db.prepare("SELECT id, name, email FROM users WHERE email = ?").get(cleanEmail);
  if (!user) {
    const placeholderHash = "oauth:" + crypto.randomBytes(16).toString("hex");
    const res = db
      .prepare("INSERT INTO users (name, email, password_hash, auth_provider, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(cleanName, cleanEmail, placeholderHash, provider, Date.now());
    user = { id: Number(res.lastInsertRowid), name: cleanName, email: cleanEmail };
  }
  return user;
}

router.get("/config", (_req, res) => {
  res.json({
    mode: SUPABASE_ENABLED ? "supabase" : "local",
    supabaseUrl: SUPABASE_ENABLED ? SUPABASE_URL : "",
    supabaseAnonKey: SUPABASE_ENABLED ? SUPABASE_ANON_KEY : "",
  });
});

router.get("/providers", (_req, res) => {
  res.json({
    google: SUPABASE_ENABLED || Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET),
    facebook: SUPABASE_ENABLED || Boolean(FACEBOOK_APP_ID && FACEBOOK_APP_SECRET),
  });
});

router.get("/google", (req, res) => {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.redirect("/?oauth_error=Google+OAuth+is+not+configured+in+.env");
  }
  const state = crypto.randomBytes(20).toString("hex");
  res.cookie("cm_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: NODE_ENV === "production",
    path: "/",
    maxAge: 10 * 60 * 1000,
  });
  const redirectUri = `${getBaseUrl(req)}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get("/google/callback", async (req, res) => {
  const cookies = parseCookies(req);
  const expectedState = cookies.cm_oauth_state;
  res.clearCookie("cm_oauth_state", { path: "/" });

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.redirect("/?oauth_error=Google+OAuth+is+not+configured");
  }
  if (!req.query.code || !expectedState || req.query.state !== expectedState) {
    return res.redirect("/?oauth_error=Google+sign-in+could+not+be+verified");
  }

  try {
    const redirectUri = `${getBaseUrl(req)}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(req.query.code),
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect("/?oauth_error=Google+token+exchange+failed");
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: "Bearer " + tokenData.access_token },
    });
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.email) {
      return res.redirect("/?oauth_error=Google+did+not+return+an+email+address");
    }

    const user = upsertOAuthUser("Google", profile.name, profile.email);
    const { token, maxAgeMs } = createSession(user.id, true);
    setSessionCookie(res, token, maxAgeMs);
    return res.redirect("/#home");
  } catch (err) {
    console.error("[CeneMatch Google OAuth]", err);
    return res.redirect("/?oauth_error=Google+sign-in+failed");
  }
});

router.get("/facebook", (req, res) => {
  if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
    return res.redirect("/?oauth_error=Facebook+OAuth+is+not+configured+in+.env");
  }
  const state = crypto.randomBytes(20).toString("hex");
  res.cookie("cm_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: NODE_ENV === "production",
    path: "/",
    maxAge: 10 * 60 * 1000,
  });
  const redirectUri = `${getBaseUrl(req)}/api/auth/facebook/callback`;
  const params = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,
    redirect_uri: redirectUri,
    state,
    scope: "email,public_profile",
  });
  res.redirect(`https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`);
});

router.get("/facebook/callback", async (req, res) => {
  const cookies = parseCookies(req);
  const expectedState = cookies.cm_oauth_state;
  res.clearCookie("cm_oauth_state", { path: "/" });

  if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
    return res.redirect("/?oauth_error=Facebook+OAuth+is+not+configured");
  }
  if (!req.query.code || !expectedState || req.query.state !== expectedState) {
    return res.redirect("/?oauth_error=Facebook+sign-in+could+not+be+verified");
  }

  try {
    const redirectUri = `${getBaseUrl(req)}/api/auth/facebook/callback`;
    const tokenParams = new URLSearchParams({
      client_id: FACEBOOK_APP_ID,
      client_secret: FACEBOOK_APP_SECRET,
      redirect_uri: redirectUri,
      code: String(req.query.code),
    });
    const tokenRes = await fetch(`https://graph.facebook.com/v20.0/oauth/access_token?${tokenParams.toString()}`);
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect("/?oauth_error=Facebook+token+exchange+failed");
    }

    const profileRes = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(tokenData.access_token)}`
    );
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.email) {
      return res.redirect("/?oauth_error=Facebook+did+not+return+an+email+address");
    }

    const user = upsertOAuthUser("Facebook", profile.name, profile.email);
    const { token, maxAgeMs } = createSession(user.id, true);
    setSessionCookie(res, token, maxAgeMs);
    return res.redirect("/#home");
  } catch (err) {
    console.error("[CeneMatch Facebook OAuth]", err);
    return res.redirect("/?oauth_error=Facebook+sign-in+failed");
  }
});

module.exports = router;
