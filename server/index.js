const path = require("node:path");
const express = require("express");
const { PORT, ROOT_DIR, SUPABASE_ENABLED } = require("./config");
const { cleanupExpired } = require("./db");
const authRoutes = require("./routes/auth");
const watchlistRoutes = require("./routes/watchlist");
const chatRoutes = require("./routes/chats");
const tmdbRoutes = require("./routes/tmdb");

const app = express();

app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "2mb" }));

app.get("/vendor/supabase.js", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "node_modules", "@supabase", "supabase-js", "dist", "umd", "supabase.js"));
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api", chatRoutes);
app.use("/api/tmdb", tmdbRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

const PUBLIC_DIR = path.join(ROOT_DIR, "public");

// Serve only explicitly public frontend assets.
app.use("/css", express.static(path.join(PUBLIC_DIR, "css"), { dotfiles: "deny" }));
app.use("/js", express.static(path.join(PUBLIC_DIR, "js"), { dotfiles: "deny" }));

app.get(["/", "/index.html"], (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.use((_req, res) => {
  res.status(404).send("Not found");
});

app.use((err, _req, res, _next) => {
  console.error("[CeneMatch server error]", err);
  res.status(500).json({ error: "Internal server error." });
});

if (require.main === module) {
  if (!SUPABASE_ENABLED) {
    setInterval(cleanupExpired, 60 * 60 * 1000).unref();
  }
  app.listen(PORT, () => {
    console.log(`CeneMatch server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
