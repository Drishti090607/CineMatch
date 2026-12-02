const express = require("express");
const { db } = require("../db");
const { GEMINI_API_KEY, SUPABASE_ENABLED } = require("../config");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function serializeChat(row) {
  let msgs = [];
  if (Array.isArray(row.messages_json)) {
    msgs = row.messages_json;
  } else {
    try {
      msgs = JSON.parse(row.messages_json || "[]");
    } catch {
      msgs = [];
    }
  }
  return {
    id: row.id,
    title: row.title,
    msgs,
    updatedAt: row.updated_at,
  };
}

router.get("/chats", requireAuth, async (req, res) => {
  if (SUPABASE_ENABLED && req.supabase) {
    const { data, error } = await req.supabase
      .from("chats")
      .select("id, title, messages_json, updated_at")
      .order("updated_at", { ascending: false })
      .limit(15);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ chats: (data || []).map(serializeChat) });
  }

  const rows = db
    .prepare("SELECT id, title, messages_json, updated_at FROM chats WHERE user_id = ? ORDER BY updated_at DESC LIMIT 15")
    .all(req.user.id);
  res.json({ chats: rows.map(serializeChat) });
});

router.post("/chats", requireAuth, async (req, res) => {
  const title = String(req.body?.title || "").slice(0, 80);
  const msgs = Array.isArray(req.body?.msgs) ? req.body.msgs.slice(-60) : [];

  if (SUPABASE_ENABLED && req.supabase) {
    const { data, error } = await req.supabase
      .from("chats")
      .insert({
        user_id: req.user.id,
        title,
        messages_json: msgs,
        updated_at: new Date().toISOString(),
      })
      .select("id, title, messages_json, updated_at")
      .single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json({ chat: serializeChat(data) });
  }

  const now = Date.now();
  const result = db
    .prepare("INSERT INTO chats (user_id, title, messages_json, updated_at) VALUES (?, ?, ?, ?)")
    .run(req.user.id, title, JSON.stringify(msgs), now);

  res.status(201).json({
    chat: { id: Number(result.lastInsertRowid), title, msgs, updatedAt: now },
  });
});

router.put("/chats/:id", requireAuth, async (req, res) => {
  const rawChatId = String(req.params.id || "");
  const chatId = SUPABASE_ENABLED ? rawChatId : Number(rawChatId);
  if (SUPABASE_ENABLED ? !/^[0-9a-f-]{36}$/i.test(rawChatId) : (!Number.isInteger(chatId) || chatId <= 0)) {
    return res.status(400).json({ error: "Invalid chat id." });
  }

  if (SUPABASE_ENABLED && req.supabase) {
    const { data: existing, error: fetchErr } = await req.supabase
      .from("chats")
      .select("id, title, messages_json")
      .eq("id", chatId)
      .eq("user_id", req.user.id)
      .maybeSingle();
    if (fetchErr) return res.status(500).json({ error: fetchErr.message });
    if (!existing) return res.status(404).json({ error: "Chat not found." });

    const title = req.body?.title !== undefined ? String(req.body.title).slice(0, 80) : existing.title;
    const msgs = Array.isArray(req.body?.msgs)
      ? req.body.msgs.slice(-60)
      : (existing.messages_json || []);

    const { data: updated, error: upErr } = await req.supabase
      .from("chats")
      .update({ title, messages_json: msgs, updated_at: new Date().toISOString() })
      .eq("id", chatId)
      .eq("user_id", req.user.id)
      .select("id, title, messages_json, updated_at")
      .single();
    if (upErr) return res.status(500).json({ error: upErr.message });
    return res.json({ chat: serializeChat(updated) });
  }

  const existing = db
    .prepare("SELECT id, title, messages_json FROM chats WHERE id = ? AND user_id = ?")
    .get(chatId, req.user.id);
  if (!existing) return res.status(404).json({ error: "Chat not found." });

  const title = req.body?.title !== undefined ? String(req.body.title).slice(0, 80) : existing.title;
  const msgs = Array.isArray(req.body?.msgs)
    ? req.body.msgs.slice(-60)
    : JSON.parse(existing.messages_json || "[]");
  const now = Date.now();

  db.prepare("UPDATE chats SET title = ?, messages_json = ?, updated_at = ? WHERE id = ? AND user_id = ?").run(
    title,
    JSON.stringify(msgs),
    now,
    chatId,
    req.user.id
  );

  res.json({ chat: { id: chatId, title, msgs, updatedAt: now } });
});

router.delete("/chats/:id", requireAuth, async (req, res) => {
  const rawChatId = String(req.params.id || "");
  const chatId = SUPABASE_ENABLED ? rawChatId : Number(rawChatId);
  if (SUPABASE_ENABLED ? !/^[0-9a-f-]{36}$/i.test(rawChatId) : (!Number.isInteger(chatId) || chatId <= 0)) {
    return res.status(400).json({ error: "Invalid chat id." });
  }
  if (SUPABASE_ENABLED && req.supabase) {
    const { error } = await req.supabase
      .from("chats")
      .delete()
      .eq("id", chatId)
      .eq("user_id", req.user.id);
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true });
  }

  db.prepare("DELETE FROM chats WHERE id = ? AND user_id = ?").run(chatId, req.user.id);
  res.json({ ok: true });
});

async function askGemini(message, catalog) {
  if (!GEMINI_API_KEY) return null;
  const sample = catalog.slice(0, 80).map((m) => `${m.id}: ${m.title} (${m.year}, ${m.lang}, ${(m.genres || []).join("/")}, ★${m.rating})`).join("\n");
  const prompt = `You are CineBuddy, a friendly movie recommendation assistant for CeneMatch.
User asks: "${message}"

Available catalog IDs and titles (prefer picking matching IDs from this list when relevant):
${sample}

Reply ONLY with valid JSON: {"text": "short helpful 1-3 sentence reply", "ids": ["id1", "id2"]}. Pick up to 4 IDs from the catalog above.`;

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctl.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.text === "string") {
      const validIds = new Set(catalog.map((m) => m.id));
      const ids = Array.isArray(parsed.ids) ? parsed.ids.filter((id) => validIds.has(id)).slice(0, 4) : [];
      return { text: parsed.text, ids };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function localCineReply(text, catalog) {
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const has = (t, word) => new RegExp("\\b" + word + "\\b").test(t);
  const era = (y) => (y < 1990 ? "Classics" : y < 2000 ? "90s" : y < 2010 ? "2000s" : y < 2020 ? "2010s" : "Recent");
  const durBucket = (d) => (!d ? "" : d < 90 ? "Under 90 minutes" : d <= 120 ? "90–120 minutes" : "More than 120 minutes");
  const inLang = (m, l) => m.lang === l || (m.langs || []).includes(l);

  const GENRE_WORDS = {
    horror: "Horror", scary: "Horror", romantic: "Romance", romance: "Romance", "love story": "Romance",
    comedy: "Comedy", funny: "Comedy", thriller: "Thriller", suspense: "Thriller", mystery: "Mystery",
    action: "Action", "sci fi": "Sci-Fi", "science fiction": "Sci-Fi", fantasy: "Fantasy",
    drama: "Drama", emotional: "Drama", adventure: "Action",
  };
  const LANG_WORDS = {
    bollywood: "Hindi", hindi: "Hindi", english: "English", hollywood: "English",
    korean: "Korean", tamil: "Tamil", kollywood: "Tamil", telugu: "Telugu", tollywood: "Telugu",
  };

  const t = norm(text);
  const named = catalog.find((m) => {
    const full = norm(m.title);
    const bare = full.replace(/^(the|a) /, "");
    return [full, String(m.id).replace(/-/g, " "), bare.length > 5 && bare !== "others" ? bare : full]
      .some((a) => a && has(t, a));
  });

  if (/^(hi|hello|hey|hii|yo)\b/.test(t) && !named) {
    return { text: "Hey! 🍿 Tell me a mood, a genre, a language or a movie you loved, and I’ll find your next watch.", ids: [] };
  }
  if (/\b(thanks|thank you)\b/.test(t)) {
    return { text: "Happy to help! Want another pick?", ids: [] };
  }
  if (named && /\b(similar|like|same as|such as|more)\b/.test(t)) {
    const ids = catalog
      .filter((x) => x.id !== named.id)
      .map((x) => ({
        x,
        s: (x.genres || []).filter((g) => (named.genres || []).includes(g)).length * 3 +
          (x.lang === named.lang ? 2 : 0) +
          (Math.abs(x.year - named.year) < 8 ? 1 : 0) +
          (x.rating || 0) / 20,
      }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 4)
      .map((o) => o.x.id);
    return { text: `If you liked ${named.title}, these should hit the same spot:`, ids };
  }
  if (named) {
    const hm = named.dur ? `${Math.floor(named.dur / 60)}h ${String(named.dur % 60).padStart(2, "0")}m` : "—";
    return {
      text: `${named.title} (${named.year}) was directed by ${named.dir || "N/A"} and stars ${named.cast || "N/A"}. ${named.desc || ""} It runs ${hm} and is rated ${(named.rating || 0).toFixed(1)}/10.`,
      ids: [named.id],
    };
  }
  if (/\bjump ?scares?\b/.test(t) && /\b(horror|scary)\b/.test(t)) {
    return {
      text: "These horror picks lean more on atmosphere and dread than sudden jump scares. Everyone’s tolerance is different, so skim a few reviews before you press play.",
      ids: ["the-others", "tumbbad", "shutter-island", "babadook"].filter((id) => catalog.some((m) => m.id === id)),
    };
  }

  const genres = [...new Set(Object.keys(GENRE_WORDS).filter((w) => has(t, w)).map((w) => GENRE_WORDS[w]))];
  const lang = Object.keys(LANG_WORDS).filter((w) => has(t, w)).map((w) => LANG_WORDS[w])[0] || "";
  const eraWant = /\b(90s|1990s|nineties)\b/.test(t) ? "90s" : has(t, "2000s") ? "2000s" : has(t, "2010s") ? "2010s" : /\b(classic|classics|old)\b/.test(t) ? "Classics" : /\b(recent|latest|new|2020s)\b/.test(t) ? "Recent" : "";
  const dur = /\b(short|quick|under 90)\b/.test(t) ? "Under 90 minutes" : /\b(long|epic)\b/.test(t) ? "More than 120 minutes" : "";

  if (/\b(underrated|hidden gems?|lesser known)\b/.test(t)) {
    const gemIds = new Set(["tumbbad", "andhadhun", "wednesday", "kahaani", "train-to-busan", "prestige", "memories-of-murder", "badla", "raatsasan", "the-others"]);
    let picked = catalog.filter((m) => gemIds.has(m.id) && (!genres.length || genres.some((g) => (m.genres || []).includes(g))) && (!lang || inLang(m, lang)));
    if (!picked.length) picked = catalog.filter((m) => gemIds.has(m.id));
    return { text: "Here are some underrated picks that deserve more attention:", ids: picked.slice(0, 4).map((m) => m.id) };
  }

  if (!genres.length && !lang && !eraWant && !dur) {
    if (/\b(tonight|something|anything|surprise|watch)\b/.test(t)) {
      const top = [...catalog].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 12).sort(() => Math.random() - 0.5).slice(0, 3);
      return { text: "Here are three well-loved picks for tonight:", ids: top.map((m) => m.id) };
    }
    return { text: "I’m not sure what you’re after yet. Try a mood, a genre, a language, an era, or a movie you love. For example: “funny Hindi movies” or “movies like Inception”.", ids: [] };
  }

  const max = genres.length * 3 + (lang ? 4 : 0) + (eraWant ? 2 : 0) + (dur ? 2 : 0);
  const ranked = catalog.map((m) => {
    const s = genres.filter((g) => (m.genres || []).includes(g)).length * 3 +
      (lang && inLang(m, lang) ? 4 : 0) +
      (eraWant && era(m.year) === eraWant ? 2 : 0) +
      (dur && durBucket(m.dur) === dur ? 2 : 0);
    return { m, s, rank: s + (m.rating || 0) / 20 };
  }).filter((x) => x.s > 0).sort((a, b) => b.rank - a.rank).slice(0, 4);

  const exact = ranked.filter((x) => x.s === max).length;
  const label = `${dur ? (dur.startsWith("Under") ? "short " : "long ") : ""}${lang ? lang + " " : ""}${genres.join(" / ").toLowerCase()} movies${eraWant ? " from the " + eraWant.replace("Classics", "classic era") : ""}`.replace("  ", " ");
  const note = exact === ranked.length ? "" : exact ? ` I found ${exact} exact match${exact > 1 ? "es" : ""} in my collection, plus the closest alternatives.` : " I don’t have an exact match yet, so these are the closest.";
  return { text: `Here are ${ranked.length} picks for ${label}.${note}`, ids: ranked.map((x) => x.m.id) };
}

router.post("/cinebuddy/reply", requireAuth, async (req, res) => {
  const message = String(req.body?.message || "").trim();
  if (!message) return res.status(400).json({ error: "Message is required." });
  if (message.length > 1200) return res.status(400).json({ error: "Message is too long." });

  const catalog = Array.isArray(req.body?.catalog) ? req.body.catalog.slice(0, 80) : [];
  const reply = (await askGemini(message, catalog)) || localCineReply(message, catalog);

  const chatId = String(req.body?.chatId || "").trim();
  const validChatId = SUPABASE_ENABLED
    ? /^[0-9a-f-]{36}$/i.test(chatId)
    : Number.isInteger(Number(chatId)) && Number(chatId) > 0;
  if (validChatId) {
    if (SUPABASE_ENABLED && req.supabase) {
      const { data: existing } = await req.supabase
        .from("chats")
        .select("id, title, messages_json")
        .eq("id", chatId)
        .eq("user_id", req.user.id)
        .maybeSingle();
      if (existing) {
        const msgs = Array.isArray(existing.messages_json) ? [...existing.messages_json] : [];
        msgs.push({ role: "user", text: message }, { role: "bot", text: reply.text, ids: reply.ids });
        const title = existing.title || message.slice(0, 34);
        await req.supabase
          .from("chats")
          .update({ title, messages_json: msgs.slice(-60), updated_at: new Date().toISOString() })
          .eq("id", chatId)
          .eq("user_id", req.user.id);
      }
    } else {
      const existing = db
        .prepare("SELECT id, title, messages_json FROM chats WHERE id = ? AND user_id = ?")
        .get(chatId, req.user.id);
      if (existing) {
        let msgs = [];
        try { msgs = JSON.parse(existing.messages_json || "[]"); } catch { msgs = []; }
        msgs.push({ role: "user", text: message }, { role: "bot", text: reply.text, ids: reply.ids });
        const title = existing.title || message.slice(0, 34);
        db.prepare("UPDATE chats SET title = ?, messages_json = ?, updated_at = ? WHERE id = ? AND user_id = ?").run(
          title,
          JSON.stringify(msgs.slice(-60)),
          Date.now(),
          chatId,
          req.user.id
        );
      }
    }
  }

  res.json(reply);
});

module.exports = router;
