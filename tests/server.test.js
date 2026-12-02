const test = require("node:test");
const assert = require("node:assert/strict");

test("serverless handler initializes as an Express app", () => {
  const handler = require("../api/index");
  assert.equal(typeof handler, "function");
  assert.equal(typeof handler.listen, "function");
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
