const dns = require("node:dns");
const https = require("node:https");
const express = require("express");
const { db } = require("../db");
const { TMDB_API_KEY, OMDB_API_KEY, SUPABASE_ENABLED } = require("../config");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const memoryCache = new Map();
const dnsCache = new Map();

function readCache(cacheKey) {
  if (SUPABASE_ENABLED) {
    const entry = memoryCache.get(cacheKey);
    if (entry && entry.expiresAt > Date.now()) return entry.payload;
    if (entry) memoryCache.delete(cacheKey);
    return null;
  }
  const cached = db.prepare("SELECT payload_json, expires_at FROM tmdb_cache WHERE cache_key = ?").get(cacheKey);
  if (cached && cached.expires_at > Date.now()) return cached.payload_json;
  return null;
}

function writeCache(cacheKey, payload, ttlMs) {
  if (SUPABASE_ENABLED) {
    memoryCache.set(cacheKey, { payload, expiresAt: Date.now() + ttlMs });
    return;
  }
  db.prepare(
    "INSERT OR REPLACE INTO tmdb_cache (cache_key, payload_json, expires_at) VALUES (?, ?, ?)"
  ).run(cacheKey, payload, Date.now() + ttlMs);
}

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
  const parsedUrl = new URL(url);
  if (parsedUrl.protocol === "https:" && ["api.themoviedb.org", "www.omdbapi.com"].includes(parsedUrl.hostname)) {
    let addresses = dnsCache.get(parsedUrl.hostname);
    if (!addresses || addresses.expiresAt <= Date.now()) {
      try {
        addresses = {
          values: await resolveWithPublicDns(parsedUrl.hostname),
          expiresAt: Date.now() + 5 * 60 * 1000,
        };
        dnsCache.set(parsedUrl.hostname, addresses);
      } catch {
        addresses = null;
      }
    }
    if (addresses?.values.length) {
      try {
        return await fetchJsonWithResolvedAddress(parsedUrl, options, timeoutMs, addresses.values[0]);
      } catch {
        dnsCache.delete(parsedUrl.hostname);
      }
    }
  }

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

function resolveWithPublicDns(hostname) {
  const resolver = new dns.promises.Resolver();
  resolver.setServers(["1.1.1.1"]);
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      resolver.cancel();
      reject(new Error("Public DNS lookup timed out."));
    }, 1500);
  });
  return Promise.race([resolver.resolve4(hostname), timeout]).finally(() => clearTimeout(timer));
}

function fetchJsonWithResolvedAddress(url, options, timeoutMs, address) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new Error("Upstream request timed out.");
      error.name = "AbortError";
      request.destroy(error);
    }, timeoutMs);
    const request = https.request(url, {
      method: options.method || "GET",
      headers: options.headers || {},
      lookup: (_hostname, lookupOptions, callback) => {
        if (lookupOptions.all) callback(null, [{ address, family: 4 }]);
        else callback(null, address, 4);
      },
    }, (response) => {
      let text = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { text += chunk; });
      response.on("end", () => {
        clearTimeout(timer);
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = null;
        }
        resolve({
          status: response.statusCode || 502,
          ok: Boolean(response.statusCode && response.statusCode >= 200 && response.statusCode < 300),
          json,
          text,
        });
      });
    });
    request.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    request.end();
  });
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

  const cached = readCache(cacheKey);
  if (cached) return res.type("application/json").send(cached);

  try {
    const upstream = await fetchJsonWithTimeout(`https://www.omdbapi.com/?${qs.toString()}`);
    if (upstream.status === 401) {
      return res.status(401).json(upstream.json || { error: "OMDb rejected the server key." });
    }
    if (!upstream.ok || !upstream.json) {
      return res.status(502).json({ error: `OMDb answered with status ${upstream.status}` });
    }
    const payload = JSON.stringify(upstream.json);
    writeCache(cacheKey, payload, 24 * 3600 * 1000);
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
  const cached = readCache(cacheKey);
  if (cached) return res.type("application/json").send(cached);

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
    writeCache(cacheKey, payload, ttlMs);

    return res.type("application/json").send(payload);
  } catch (err) {
    return res.status(504).json({
      error: err.name === "AbortError" ? "TMDB request timed out." : "Couldn't reach TMDB from server.",
    });
  }
});

module.exports = router;
