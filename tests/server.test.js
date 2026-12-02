const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");

test("serverless handler initializes as an Express app", () => {
  const handler = require("../api/index");
  assert.equal(typeof handler, "function");
  assert.equal(typeof handler.listen, "function");
});

test("Vercel startup fails clearly without Supabase configuration", () => {
  const result = spawnSync(process.execPath, ["-e", "require('./server/config')"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: { ...process.env, VERCEL: "1", SUPABASE_URL: "", SUPABASE_ANON_KEY: "" },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /SUPABASE_URL and SUPABASE_ANON_KEY are required on Vercel/);
});

test("frontend entry is served", async () => {
  const app = require("../server/index");
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /CeneMatch/i);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
test("Supabase browser SDK is served", async () => {
  const app = require("../server/index");
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/vendor/supabase.js`);
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /createClient/i);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("frontend CSS and JavaScript assets are served", async () => {
  const app = require("../server/index");
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const asset of ["/css/style.css", "/css/site.css", "/js/script.js", "/js/site.js"]) {
      const res = await fetch(base + asset);
      assert.equal(res.status, 200, asset);
      assert.ok(Number(res.headers.get("content-length")) > 0, asset);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
