    /* =====================================================
       CeneMatch Login – script.js
       1. Small helpers          2. Gold dust + popcorn effect
       3. Mouse effects          4. Buttons & links
       5. Login / Sign up / Forgot password (demo, no server)
       ===================================================== */

    /* ---------- 1. SMALL HELPERS ---------- */
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);

    // Show a short message at the bottom of the screen
    let toastTimer;
    function showToast(message) {
      const toast = $("#toast");
      toast.textContent = message;
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
    }

    // Mark an input as wrong and show a message under it. Returns false so we can write: ok = showError(...)
    function showError(inputId, message) {
      const field = $("#" + inputId).closest(".field");
      field.classList.add("has-error");
      field.querySelector(".error").textContent = message;
      return false;
    }
    function clearErrors() {
      $$(".field").forEach((field) => field.classList.remove("has-error"));
    }
    function shakeCard() {
      const panel = $("#panel");
      panel.classList.remove("shake");
      void panel.offsetWidth;            // restarts the animation
      panel.classList.add("shake");
    }
    function setLoading(form, isLoading) {
      form.querySelector(".btn-gold").classList.toggle("is-loading", isLoading);
    }
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    /* ---------- 2. GOLD DUST + POPCORN EFFECT ----------
       Every dot is an object: position (x, y), size (r), speed (rise), see-through-ness (alpha).
       Popcorn kernels are the same dots, but with "popped: true" so gravity pulls them down. */
    const canvas = $("#dust");
    const ctx = canvas.getContext("2d");
    const mouse = { x: -999, y: -999 };
    let dots = [];

    function newDust(randomHeight) {
      return {
        x: Math.random() * canvas.width,
        y: randomHeight ? Math.random() * canvas.height : canvas.height + 10,
        r: Math.random() * 2.6 + 0.6,
        rise: Math.random() * 0.35 + 0.1,
        alpha: Math.random() * 0.5 + 0.15,
        popped: false, vx: 0, vy: 0,
      };
    }
    function resizeCanvas() {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const count = Math.min(60, Math.floor(innerWidth / 18));
      dots = Array.from({ length: count }, () => newDust(true));
    }
    function burst(x, y, amount = 16) {          // shoot kernels out from a point
      for (let i = 0; i < amount; i++) {
        dots.push({
          x, y, r: 3, rise: 0, alpha: 1, popped: true,
          vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 9 - 3
        });
      }
    }
    function drawDots() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.y -= d.rise;
        d.x += Math.sin(d.y / 50) * 0.25 + d.vx;

        if (d.popped) {                          // kernel: fall and fade
          d.vy += 0.2; d.y += d.vy; d.alpha -= 0.007;
          if (d.alpha <= 0) { dots.splice(i, 1); continue; }
        } else {                                 // dust: drift up, move away from the mouse
          const dx = d.x - mouse.x, dy = d.y - mouse.y, distance = Math.hypot(dx, dy);
          if (distance < 90) { d.x += (dx / distance) * 1.4; d.y += (dy / distance) * 1.4; }
          if (d.y < -5) Object.assign(d, newDust(false));
        }

        ctx.beginPath();
        ctx.shadowColor = "#d9ac4c";
        ctx.shadowBlur = d.popped ? 10 : d.r * 4;
        ctx.fillStyle = d.popped ? `rgba(255,244,200,${d.alpha})` : `rgba(245,217,139,${d.alpha})`;
        ctx.arc(d.x, d.y, d.popped ? 6 : d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawDots);
    }
    resizeCanvas();
    addEventListener("resize", resizeCanvas);
    drawDots();

    // Click the popcorn bucket or the film reel on the artwork
    $("#bucket").addEventListener("click", (event) => {
      const box = event.currentTarget.getBoundingClientRect();
      burst(event.clientX || box.left + box.width / 2, event.clientY || box.top + box.height * 0.2);
      showToast("Fresh popcorn 🍿");
    });
    $("#reel").addEventListener("click", (event) => {
      const box = event.currentTarget.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.height / 2, 22);
      showToast("Lights, camera… action!");
    });

    /* ---------- 3. MOUSE EFFECTS ---------- */
    addEventListener("pointermove", (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;

      // a) artwork moves a little opposite to the mouse (parallax)
      // (artwork parallax removed: the artwork stays still)

      // b) the "torch" light follows the cursor inside the artwork
      const stage = $("#stage").getBoundingClientRect();
      $("#torch").style.setProperty("--x", event.clientX - stage.left + "px");
      $("#torch").style.setProperty("--y", event.clientY - stage.top + "px");

      // c) the login card tilts toward the cursor
      const card = $("#card").getBoundingClientRect();
      const tiltX = (event.clientX - card.left - card.width / 2) / card.width;
      const tiltY = (event.clientY - card.top - card.height / 2) / card.height;
      const closeEnough = Math.abs(tiltX) < 1 && Math.abs(tiltY) < 1;
      // (card tilt removed: the card stays still)
    });
    $("#card").addEventListener("pointerleave", () => ($("#panel").style.transform = ""));

    // Clicking the clapperboard logo makes it "snap"
    $("#logo").addEventListener("click", (event) => {
      event.currentTarget.classList.add("snap");
      setTimeout(() => event.currentTarget.classList.remove("snap"), 250);
    });

    /* ---------- 4. BUTTONS & LINKS ----------
       One click listener handles every button by looking at its data-... attribute. */
    function showView(viewId) {                  // switch between Login and Sign up
      $$(".view").forEach((view) => view.classList.toggle("is-active", view.id === viewId));
      clearErrors();
    }
    let redirectTimer;
    function openWelcome(name, user) {
      // Remember user for UI display, play the welcome animation, then open the movie site.
      window.__currentUser = user;
      try { localStorage.setItem("cm_session", JSON.stringify(user)); } catch (error) { }
      $("#welcome-name").textContent = "Welcome, " + name;
      $("#welcome").classList.add("is-open");
      burst(innerWidth / 2, innerHeight / 2, 40);
      redirectTimer = setTimeout(() => { $("#welcome").classList.remove("is-open"); window.enterSite(user); }, 1800);
    }

    /* ---------- AUTH CLIENT (Supabase when configured, otherwise backend cookie auth) ---------- */
    const CeneAuth = (() => {
      let mode = "local";
      let sb = null;
      let initPromise = null;
      let recoveryMode = false;

      function mapSbUser(u) {
        if (!u) return null;
        return {
          id: u.id,
          email: u.email || "",
          name:
            u.user_metadata?.name ||
            u.user_metadata?.full_name ||
            (u.email ? u.email.split("@")[0] : "Movie Lover"),
          meta: u.user_metadata || {},
        };
      }

      async function init() {
        if (initPromise) return initPromise;
        initPromise = (async () => {
          try {
            const res = await fetch("/api/auth/config", { cache: "no-store" });
            if (res.ok) {
              const cfg = await res.json();
              if (cfg.mode === "supabase" && cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) {
                mode = "supabase";
                sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
                  auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
                });
                sb.auth.onAuthStateChange((event, session) => {
                  if (event === "PASSWORD_RECOVERY") {
                    recoveryMode = true;
                    showForgotStep("reset", true);
                    $("#forgot-modal").classList.add("is-open");
                    setTimeout(() => $("#reset-password").focus(), 50);
                  } else if (
                    event === "SIGNED_IN" &&
                    session?.user &&
                    !recoveryMode &&
                    !document.body.classList.contains("in-site") &&
                    !$("#welcome").classList.contains("is-open")
                  ) {
                    if (typeof window.enterSite === "function") {
                      window.enterSite(mapSbUser(session.user));
                    }
                  }
                });
                await sb.auth.getSession();
                if (location.search.includes("code=") || location.hash.includes("access_token=")) {
                  const sp = new URLSearchParams(location.search);
                  sp.delete("code");
                  const cleanHash = location.hash.includes("access_token=") ? "#home" : location.hash;
                  const clean = location.pathname + (sp.toString() ? "?" + sp.toString() : "") + cleanHash;
                  history.replaceState(null, "", clean);
                }
              }
            }
          } catch (e) { }
          return { mode, sb };
        })();
        return initPromise;
      }

      async function getSessionUser() {
        await init();
        if (mode === "supabase" && sb) {
          const { data } = await sb.auth.getSession();
          return mapSbUser(data?.session?.user);
        }
        try {
          const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            return data.user || null;
          }
        } catch (e) { }
        return null;
      }

      async function getAccessToken() {
        await init();
        if (mode === "supabase" && sb) {
          const { data } = await sb.auth.getSession();
          return data?.session?.access_token || "";
        }
        return "";
      }

      async function authFetch(url, options = {}) {
        await init();
        const token = await getAccessToken();
        const headers = { ...(options.headers || {}) };
        if (token) headers.Authorization = "Bearer " + token;
        return fetch(url, { credentials: "same-origin", ...options, headers });
      }

      async function logout() {
        await init();
        if (mode === "supabase" && sb) {
          try { await sb.auth.signOut(); } catch (e) { }
        }
        try { await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); } catch (e) { }
        window.__currentUser = null;
        try { localStorage.removeItem("cm_session"); } catch (e) { }
      }

      return {
        init,
        getMode: () => mode,
        getClient: () => sb,
        isRecoveryMode: () => recoveryMode,
        clearRecovery: () => { recoveryMode = false; },
        mapSbUser,
        getSessionUser,
        authFetch,
        logout,
      };
    })();
    window.CeneAuth = CeneAuth;
    CeneAuth.init();

    let authProviders = null;
    async function loadProviders() {
      if (authProviders) return authProviders;
      try {
        const res = await fetch("/api/auth/providers", { cache: "no-store" });
        if (res.ok) authProviders = await res.json();
      } catch (e) { }
      return authProviders || { google: false, facebook: false };
    }
    loadProviders();

    function closeModals() {
      $$(".modal").forEach((m) => m.classList.remove("is-open"));
    }
    function showForgotStep(step, hideTokenField = false) {
      $("#forgot-form").style.display = step === "forgot" ? "block" : "none";
      $("#reset-form").style.display = step === "reset" ? "block" : "none";
      $("#reset-token-field").style.display = hideTokenField ? "none" : "flex";
      $("#reset-desc").textContent = hideTokenField
        ? "Enter a new password for your account."
        : "Paste your reset token and choose a new password.";
      clearErrors();
    }

    (function checkOAuthError() {
      const searchParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams(location.hash.startsWith("#") ? location.hash.slice(1) : "");
      const err =
        searchParams.get("oauth_error") ||
        searchParams.get("error_description") ||
        hashParams.get("error_description");
      if (err) {
        showToast(err);
        searchParams.delete("oauth_error");
        searchParams.delete("error_description");
        searchParams.delete("error");
        const clean = location.pathname + (searchParams.toString() ? "?" + searchParams.toString() : "") + (hashParams.get("error_description") ? "" : location.hash);
        history.replaceState(null, "", clean);
      }
    })();

    document.addEventListener("click", async (event) => {
      const button = event.target.closest("button");
      if (!button) return;

      if (button.dataset.showView) showView(button.dataset.showView);

      if (button.dataset.openModal) {
        if (button.dataset.openModal === "forgot-modal") showForgotStep("forgot");
        $("#" + button.dataset.openModal).classList.add("is-open");
        setTimeout(() => $("#forgot-email").focus(), 50);
      }
      if (button.hasAttribute("data-close-modal")) closeModals();

      if (button.id === "show-reset-step") {
        showForgotStep("reset", false);
        setTimeout(() => $("#reset-token").focus(), 50);
      }
      if (button.id === "back-to-forgot") {
        CeneAuth.clearRecovery();
        showForgotStep("forgot");
        setTimeout(() => $("#forgot-email").focus(), 50);
      }
      if (button.id === "oauth-use-email") {
        closeModals();
        showView("signup-form");
      }

      if (button.dataset.social) {
        const provider = button.dataset.social;
        const key = provider.toLowerCase();
        await CeneAuth.init();
        if (CeneAuth.getMode() === "supabase" && CeneAuth.getClient()) {
          const { error } = await CeneAuth.getClient().auth.signInWithOAuth({
            provider: key,
            options: { redirectTo: location.origin + "/" },
          });
          if (error) showToast(error.message || `${provider} sign-in failed.`);
          return;
        }
        const providers = await loadProviders();
        if (providers[key]) {
          location.href = "/api/auth/" + key;
          return;
        }
        $("#oauth-title").textContent = `${provider} Sign-In Setup`;
        $("#oauth-desc").textContent = `Add SUPABASE_URL and SUPABASE_ANON_KEY (or ${key === "google" ? "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET" : "FACEBOOK_APP_ID and FACEBOOK_APP_SECRET"}) in your .env file and restart the server, or sign up with email right now.`;
        $("#oauth-modal").classList.add("is-open");
      }

      if (button.dataset.togglePassword) {       // show / hide password
        const input = $("#" + button.dataset.togglePassword);
        input.type = input.type === "password" ? "text" : "password";
        button.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password");
      }

      if (button.classList.contains("btn-gold")) {   // ripple under the click
        const box = button.getBoundingClientRect();
        const size = Math.max(box.width, box.height) / 3;
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      }
    });

    // Close popups by clicking the dark area or pressing Escape
    $$(".modal").forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModals();
      });
    });
    addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModals();
    });

    /* ---------- 5. LOGIN / SIGN UP / FORGOT PASSWORD ---------- */
    const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
    const isStrongPassword = (text) => text.length >= 8 && /\d/.test(text) && /[A-Za-z]/.test(text);

    async function apiAuth(url, body) {
      const res = await fetch(url, {
        method: body ? "POST" : "GET",
        credentials: "same-origin",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    }

    // "Remember me" fills the email box next time
    function restoreRememberedEmail() {
      try {
        const email = localStorage.getItem("cm_remember");
        if (email) { $("#login-email").value = email; $("#remember").checked = true; }
      } catch (error) { }
    }
    restoreRememberedEmail();

    // ----- Login -----
    $("#login-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();
      const form = event.target;
      const email = $("#login-email").value.trim().toLowerCase();
      const password = $("#login-password").value;
      const remember = $("#remember").checked;

      let ok = true;
      if (!isEmail(email)) ok = showError("login-email", "Enter a valid email address.");
      if (!password) ok = showError("login-password", "Enter your password.");
      if (!ok) return shakeCard();

      setLoading(form, true);
      try {
        await CeneAuth.init();
        if (CeneAuth.getMode() === "supabase" && CeneAuth.getClient()) {
          const { data, error } = await CeneAuth.getClient().auth.signInWithPassword({ email, password });
          if (error || !data?.user) {
            showError("login-password", error?.message || "Email or password is incorrect.");
            return shakeCard();
          }
          try {
            if (remember) localStorage.setItem("cm_remember", email);
            else localStorage.removeItem("cm_remember");
          } catch (e) { }
          const user = CeneAuth.mapSbUser(data.user);
          return openWelcome(user.name.split(" ")[0], user);
        }

        const res = await apiAuth("/api/auth/login", { email, password, remember });
        if (!res.ok) {
          showError(res.data.field || "login-password", res.data.error || "Email or password is incorrect.");
          return shakeCard();
        }
        try {
          if (remember) localStorage.setItem("cm_remember", email);
          else localStorage.removeItem("cm_remember");
        } catch (error) { }
        const user = res.data.user;
        openWelcome(user.name.split(" ")[0], user);
      } catch (error) {
        showError("login-password", "Unable to reach the server. Please try again.");
        shakeCard();
      } finally {
        setLoading(form, false);
      }
    });

    // ----- Sign up -----
    $("#signup-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();
      const form = event.target;
      const name = $("#signup-name").value.trim();
      const email = $("#signup-email").value.trim().toLowerCase();
      const password = $("#signup-password").value;

      let ok = true;
      if (name.length < 2) ok = showError("signup-name", "Enter your name.");
      if (!isEmail(email)) ok = showError("signup-email", "Enter a valid email address.");
      if (!isStrongPassword(password)) ok = showError("signup-password", "Use 8+ characters with letters and a number.");
      if (!ok) return shakeCard();

      setLoading(form, true);
      try {
        await CeneAuth.init();
        if (CeneAuth.getMode() === "supabase" && CeneAuth.getClient()) {
          const { data, error } = await CeneAuth.getClient().auth.signUp({
            email,
            password,
            options: { data: { name }, emailRedirectTo: location.origin + "/" },
          });
          if (error) {
            showError("signup-email", error.message || "Could not create account.");
            return shakeCard();
          }
          form.reset();
          if (data?.session && data.user) {
            const user = CeneAuth.mapSbUser(data.user);
            return openWelcome(user.name.split(" ")[0], user);
          }
          showView("login-form");
          return showToast("Account created! Check your email to confirm, then log in.");
        }

        const res = await apiAuth("/api/auth/signup", { name, email, password });
        if (!res.ok) {
          showError(res.data.field || "signup-email", res.data.error || "Could not create account.");
          return shakeCard();
        }
        form.reset();
        const user = res.data.user;
        openWelcome(user.name.split(" ")[0], user);
      } catch (error) {
        showError("signup-email", "Unable to reach the server. Please try again.");
        shakeCard();
      } finally {
        setLoading(form, false);
      }
    });

    // ----- Forgot password & Reset password -----
    $("#forgot-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();
      const email = $("#forgot-email").value.trim().toLowerCase();
      if (!isEmail(email)) return showError("forgot-email", "Enter a valid email address.");
      try {
        await CeneAuth.init();
        if (CeneAuth.getMode() === "supabase" && CeneAuth.getClient()) {
          const { error } = await CeneAuth.getClient().auth.resetPasswordForEmail(email, {
            redirectTo: location.origin + "/",
          });
          if (error) return showError("forgot-email", error.message || "Could not send reset email.");
          event.target.reset();
          closeModals();
          return showToast(`If ${email} has an account, a password reset link was sent to your email.`);
        }

        const res = await apiAuth("/api/auth/forgot-password", { email });
        event.target.reset();
        showForgotStep("reset", false);
        showToast(res.data.message || `If ${email} has an account, a reset token has been generated (check server console in dev mode).`);
      } catch (error) {
        showError("forgot-email", "Unable to reach the server. Please try again.");
      }
    });

    $("#reset-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();
      const password = $("#reset-password").value;

      await CeneAuth.init();
      if (CeneAuth.getMode() === "supabase" && CeneAuth.getClient() && CeneAuth.isRecoveryMode()) {
        if (!isStrongPassword(password)) {
          return showError("reset-password", "Use 8+ characters with letters and a number.");
        }
        try {
          const { data, error } = await CeneAuth.getClient().auth.updateUser({ password });
          if (error) return showError("reset-password", error.message || "Could not update password.");
          CeneAuth.clearRecovery();
          event.target.reset();
          closeModals();
          showToast("Password updated! Signing you in…");
          const user = CeneAuth.mapSbUser(data.user);
          return openWelcome(user.name.split(" ")[0], user);
        } catch (error) {
          return showError("reset-password", "Unable to reach Supabase. Please try again.");
        }
      }

      const token = $("#reset-token").value.trim();
      let ok = true;
      if (!token) ok = showError("reset-token", "Enter your reset token.");
      if (!isStrongPassword(password)) ok = showError("reset-password", "Use 8+ characters with letters and a number.");
      if (!ok) return;

      try {
        const res = await apiAuth("/api/auth/reset-password", { token, password });
        if (!res.ok) {
          return showError("reset-token", res.data.error || "Reset token is invalid or expired.");
        }
        event.target.reset();
        closeModals();
        showToast("Password updated! Signing you in…");
        const user = res.data.user;
        openWelcome(user.name.split(" ")[0], user);
      } catch (error) {
        showError("reset-token", "Unable to reach the server. Please try again.");
      }
    });

    // ----- Sign out (from the welcome screen) -----
    $("#signout").addEventListener("click", async () => {
      clearTimeout(redirectTimer);                        // stop the automatic jump to the movie site
      await CeneAuth.logout();
      $("#welcome").classList.remove("is-open");
      showView("login-form");
      $("#login-form").reset();
      restoreRememberedEmail();
    });

