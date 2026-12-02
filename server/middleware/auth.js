const crypto = require("node:crypto");
const { db } = require("../db");
const { NODE_ENV, SESSION_COOKIE, SESSION_SECRET, SUPABASE_ENABLED } = require("../config");
const { supabase, createUserSupabase } = require("../supabase");

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function hashToken(rawToken) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(rawToken).digest("hex");
}

function createSession(userId, remember = true) {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const now = Date.now();
  const maxAgeMs = remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = now + maxAgeMs;

  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(tokenHash, userId, expiresAt, now);

  return { token, maxAgeMs, expiresAt };
}

function setSessionCookie(res, token, maxAgeMs) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeMs,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: NODE_ENV === "production",
    path: "/",
  });
}

function getBearerToken(req) {
  const auth = req.headers.authorization || "";
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, "").trim();
  return "";
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;

  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, s.expires_at, s.token_hash
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return { id: row.id, name: row.name, email: row.email, tokenHash: row.token_hash };
}

async function resolveUser(req) {
  if (SUPABASE_ENABLED && supabase) {
    const token = getBearerToken(req);
    if (!token) return null;
    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) return null;
      const u = data.user;
      const name =
        u.user_metadata?.name ||
        u.user_metadata?.full_name ||
        (u.email ? u.email.split("@")[0] : "Movie Lover");
      return {
        user: { id: u.id, name, email: u.email || "" },
        supabaseClient: createUserSupabase(token),
      };
    } catch {
      return null;
    }
  }
  const localUser = getSessionUser(req);
  return localUser ? { user: localUser, supabaseClient: null } : null;
}

async function requireAuth(req, res, next) {
  const resolved = await resolveUser(req);
  if (!resolved) return res.status(401).json({ error: "Authentication required." });
  req.user = resolved.user;
  req.supabase = resolved.supabaseClient;
  next();
}

async function optionalAuth(req, _res, next) {
  const resolved = await resolveUser(req);
  req.user = resolved ? resolved.user : null;
  req.supabase = resolved ? resolved.supabaseClient : null;
  next();
}

module.exports = {
  parseCookies,
  hashToken,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  getSessionUser,
  requireAuth,
  optionalAuth,
};
