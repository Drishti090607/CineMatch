const express = require("express");
const { db } = require("../db");
const { TMDB_API_KEY, OMDB_API_KEY } = require("../config");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const isShortKey = (k) => k.length > 0 && k.length <= 12;
const ALLOWED_EXACT = new Set([
  "/search/movie",
  "/trending/movie/week",
  "/movie/popular",
  "/movie/top_rated",
  "/discover/movie",
]);

function isAllowedTmdbPath(tmdbPath) {
  if (ALLOWED_EXACT.has(tmdbPath)) return true;
  return /^\/movie\/\d+$/.test(tmdbPath);
}

function getEffectiveKeys() {
  const tmdbKey = TMDB_API_KEY && !isShortKey(TMDB_API_KEY) ? TMDB_API_KEY : "";
  const omdbKey = OMDB_API_KEY || (isShortKey(TMDB_API_KEY) ? TMDB_API_KEY : "");
  return { tmdbKey, omdbKey };
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 9000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctl.signal });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { status: res.status, ok: res.ok, json, text };
  } finally {
    clearTimeout(timer);
  }
}

router.get("/status", (_req, res) => {
  const { tmdbKey, omdbKey } = getEffectiveKeys();
  if (tmdbKey) {
    return res.json({ configured: true, source: "tmdb", canDiscover: true });
  }
  if (omdbKey) {
    return res.json({ configured: true, source: "omdb", canDiscover: false });
  }
  return res.json({ configured: false, source: "none", canDiscover: false });
});

router.get("/omdb", requireAuth, async (req, res) => {
  const { omdbKey } = getEffectiveKeys();
  if (!omdbKey) {
    return res.status(503).json({ error: "OMDb API key is not configured on the server." });
  }

  const title = String(req.query.t || "").trim();
  const year = String(req.query.y || "").trim();
  if (!title) return res.status(400).json({ error: "Query parameter 't' is required." });

  const qs = new URLSearchParams({ t: title, apikey: omdbKey });
  if (year) qs.set("y", year);
  const cacheKey = `omdb:${title.toLowerCase()}:${year}`;

  const cached = db
    .prepare("SELECT payload_json, expires_at FROM tmdb_cache WHERE cache_key = ?")
    .get(cacheKey);
  if (cached && cached.expires_at > Date.now()) {
    return res.type("application/json").send(cached.payload_json);
  }

  try {
    const upstream = await fetchJsonWithTimeout(`https://www.omdbapi.com/?${qs.toString()}`);
    if (upstream.status === 401) {
      return res.status(401).json(upstream.json || { error: "OMDb rejected the server key." });
    }
    if (!upstream.ok || !upstream.json) {
      return res.status(502).json({ error: `OMDb answered with status ${upstream.status}` });
    }
    const payload = JSON.stringify(upstream.json);
    db.prepare(
      "INSERT OR REPLACE INTO tmdb_cache (cache_key, payload_json, expires_at) VALUES (?, ?, ?)"
    ).run(cacheKey, payload, Date.now() + 24 * 3600 * 1000);
    return res.type("application/json").send(payload);
  } catch (err) {
    return res.status(504).json({
      error: err.name === "AbortError" ? "OMDb request timed out." : "Couldn't reach OMDb from server.",
    });
  }
});

router.get("/*", requireAuth, async (req, res) => {
  const { tmdbKey } = getEffectiveKeys();
  if (!tmdbKey) {
    return res.status(503).json({ error: "TMDB API key is not configured on the server." });
  }

  const tmdbPath = "/" + String(req.params[0] || "").replace(/^\/+/, "");
  if (!isAllowedTmdbPath(tmdbPath)) {
    return res.status(400).json({ error: "Unsupported TMDB endpoint." });
  }

  const params = new URLSearchParams();
  const sortedKeys = Object.keys(req.query).sort();
  for (const key of sortedKeys) {
    if (key === "api_key") continue;
    const val = req.query[key];
    if (Array.isArray(val)) {
      if (val[0] !== undefined) params.set(key, String(val[0]));
    } else if (val !== undefined) {
      params.set(key, String(val));
    }
  }
  if (!params.has("include_adult")) params.set("include_adult", "false");

  const cacheKey = `tmdb:${tmdbPath}?${params.toString()}`;
  const cached = db
    .prepare("SELECT payload_json, expires_at FROM tmdb_cache WHERE cache_key = ?")
    .get(cacheKey);
  if (cached && cached.expires_at > Date.now()) {
    return res.type("application/json").send(cached.payload_json);
  }

  const isBearer = tmdbKey.length > 40;
  if (!isBearer) params.set("api_key", tmdbKey);

  const url = `https://api.themoviedb.org/3${tmdbPath}?${params.toString()}`;
  const headers = isBearer ? { Authorization: `Bearer ${tmdbKey}` } : {};

  try {
    const upstream = await fetchJsonWithTimeout(url, { headers });
    if (upstream.status === 401) {
      return res.status(401).json({ error: "TMDB rejected the server API key." });
    }
    if (!upstream.ok || !upstream.json) {
      return res.status(502).json({ error: `TMDB answered with error ${upstream.status}` });
    }

    const ttlMs = /^\/movie\/\d+$/.test(tmdbPath) || tmdbPath === "/search/movie"
      ? 24 * 3600 * 1000
      : 6 * 3600 * 1000;
    const payload = JSON.stringify(upstream.json);
    db.prepare(
      "INSERT OR REPLACE INTO tmdb_cache (cache_key, payload_json, expires_at) VALUES (?, ?, ?)"
    ).run(cacheKey, payload, Date.now() + ttlMs);

    return res.type("application/json").send(payload);
  } catch (err) {
    return res.status(504).json({
      error: err.name === "AbortError" ? "TMDB request timed out." : "Couldn't reach TMDB from server.",
    });
  }
});

module.exports = router;
