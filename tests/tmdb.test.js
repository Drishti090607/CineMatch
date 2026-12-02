const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server/index");

async function startRequest(path, options) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    return await fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("TMDB status endpoint is public and honestly reports configuration", async () => {
  const res = await startRequest("/api/tmdb/status");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(typeof body.configured, "boolean");
});

test("TMDB proxy rejects unsupported unauthenticated access", async () => {
  const res = await startRequest("/api/tmdb/not-allowed");
  assert.equal(res.status, 401);
});
