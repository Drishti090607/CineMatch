const path = require("node:path");
const crypto = require("node:crypto");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const ROOT_DIR = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT) || 8765;
const DB_PATH = process.env.DB_PATH
  ? path.resolve(ROOT_DIR, process.env.DB_PATH)
  : path.join(ROOT_DIR, "data", "cinematch.db");

const TMDB_API_KEY = (
  process.env.TMDB_API_KEY ||
  process.env.TBMD_API_KEY ||
  ""
).trim();

const OMDB_API_KEY = (process.env.OMDB_API_KEY || "").trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const SUPABASE_URL = (process.env.SUPABASE_URL || "")
  .trim()
  .replace(/\/(rest|auth)\/v1\/?$/i, "")
  .replace(/\/+$/, "");
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || "").trim();
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || "").trim();
const GOOGLE_CLIENT_SECRET = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
const FACEBOOK_APP_ID = (process.env.FACEBOOK_APP_ID || "").trim();
const FACEBOOK_APP_SECRET = (process.env.FACEBOOK_APP_SECRET || "").trim();
const APP_URL = (process.env.APP_URL || "").trim().replace(/\/+$/, "");

const isValidSupabaseUrl = /^https?:\/\/[^/]+/i.test(SUPABASE_URL) && !/your_supabase/i.test(SUPABASE_URL);
const isValidSupabaseKey = Boolean(SUPABASE_ANON_KEY) && !/your_supabase/i.test(SUPABASE_ANON_KEY);
const SUPABASE_ENABLED = isValidSupabaseUrl && isValidSupabaseKey;
const NODE_ENV = process.env.NODE_ENV || "development";

if (process.env.VERCEL && !SUPABASE_ENABLED) {
  throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY are required on Vercel.");
}

const SESSION_SECRET =
  (process.env.SESSION_SECRET || "").trim() ||
  crypto.createHash("sha256").update(ROOT_DIR + (TMDB_API_KEY || "dev")).digest("hex");

module.exports = {
  ROOT_DIR,
  DB_PATH,
  PORT,
  APP_URL,
  NODE_ENV,
  TMDB_API_KEY,
  OMDB_API_KEY,
  GEMINI_API_KEY,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_ENABLED,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  FACEBOOK_APP_ID,
  FACEBOOK_APP_SECRET,
  SESSION_SECRET,
  SESSION_COOKIE: "cm_sid",
};
