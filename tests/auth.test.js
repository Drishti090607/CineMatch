const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server/index");

async function withServer(run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    await run(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("health endpoint responds", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).ok, true);
  });
});

test("auth config reports an available authentication mode", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/api/auth/config`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(["supabase", "local"].includes(body.mode));
  });
});

test("protected route rejects invalid bearer token", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/api/watchlist`, {
      headers: { Authorization: "Bearer definitely-invalid" },
    });
    assert.equal(res.status, 401);
  });
});
