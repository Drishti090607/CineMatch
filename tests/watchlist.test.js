const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server/index");

async function request(path, options) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    return await fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("watchlist rejects unauthenticated reads", async () => {
  const res = await request("/api/watchlist");
  assert.equal(res.status, 401);
});

test("watchlist rejects requests with an invalid bearer token", async () => {
  const res = await request("/api/watchlist/movie-1", {
    method: "PUT",
    headers: { Authorization: "Bearer invalid", "Content-Type": "application/json" },
    body: JSON.stringify({ status: "unknown" }),
  });
  assert.equal(res.status, 401);
});
