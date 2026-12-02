const express = require("express");
const { db } = require("../db");
const { SUPABASE_ENABLED } = require("../config");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  if (SUPABASE_ENABLED && req.supabase) {
    const { data, error } = await req.supabase
      .from("watchlist")
      .select("movie_id, status, movie_json, updated_at")
      .order("updated_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    const items = {};
    for (const row of data || []) {
      items[row.movie_id] = {
        status: row.status,
        movie: row.movie_json || null,
        updatedAt: row.updated_at,
      };
    }
    return res.json({ items });
  }

  const rows = db
    .prepare("SELECT movie_id, status, movie_json, updated_at FROM watchlist WHERE user_id = ? ORDER BY updated_at DESC")
    .all(req.user.id);

  const items = {};
  for (const row of rows) {
    let movie = null;
    if (row.movie_json) {
      try {
        movie = JSON.parse(row.movie_json);
      } catch {
        movie = null;
      }
    }
    items[row.movie_id] = { status: row.status, movie, updatedAt: row.updated_at };
  }

  res.json({ items });
});

router.put("/:movieId", async (req, res) => {
  const movieId = String(req.params.movieId || "").trim();
  const status = String(req.body?.status || "");
  if (!movieId || movieId.length > 80) {
    return res.status(400).json({ error: "Invalid movieId." });
  }
  if (status !== "want" && status !== "watched") {
    return res.status(400).json({ error: "Status must be 'want' or 'watched'." });
  }

  let movieObj = null;
  let movieJson = null;
  if (req.body?.movie && typeof req.body.movie === "object") {
    const serialized = JSON.stringify(req.body.movie);
    if (serialized.length <= 8192) {
      movieObj = req.body.movie;
      movieJson = serialized;
    }
  }

  if (SUPABASE_ENABLED && req.supabase) {
    const nowIso = new Date().toISOString();
    const row = {
      user_id: req.user.id,
      movie_id: movieId,
      status,
      updated_at: nowIso,
    };
    if (movieObj) row.movie_json = movieObj;

    const { error } = await req.supabase
      .from("watchlist")
      .upsert(row, { onConflict: "user_id,movie_id" });
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, movieId, status, updatedAt: nowIso });
  }

  const now = Date.now();
  db.prepare(
    `INSERT INTO watchlist (user_id, movie_id, status, movie_json, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, movie_id) DO UPDATE SET
       status = excluded.status,
       movie_json = COALESCE(excluded.movie_json, watchlist.movie_json),
       updated_at = excluded.updated_at`
  ).run(req.user.id, movieId, status, movieJson, now);

  res.json({ ok: true, movieId, status, updatedAt: now });
});

router.delete("/:movieId", async (req, res) => {
  const movieId = String(req.params.movieId || "").trim();
  if (SUPABASE_ENABLED && req.supabase) {
    const { error } = await req.supabase
      .from("watchlist")
      .delete()
      .eq("user_id", req.user.id)
      .eq("movie_id", movieId);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, movieId });
  }

  db.prepare("DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?").run(req.user.id, movieId);
  res.json({ ok: true, movieId });
});

module.exports = router;
