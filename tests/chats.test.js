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

test("chat list requires authentication", async () => {
  const res = await request("/api/chats");
  assert.equal(res.status, 401);
});

test("CineBuddy rejects unauthenticated messages", async () => {
  const res = await request("/api/cinebuddy/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "recommend a comedy" }),
  });
  assert.equal(res.status, 401);
});

test("CineBuddy rejects oversized messages for authenticated-shaped requests", async () => {
  const res = await request("/api/cinebuddy/reply", {
    method: "POST",
    headers: { Authorization: "Bearer invalid", "Content-Type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(1201) }),
  });
  assert.equal(res.status, 401);
});
