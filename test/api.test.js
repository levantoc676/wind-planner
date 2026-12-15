// Hàm Vercel /api/parse-task (H5–H7): giả lập Google tokeninfo, Upstash Redis và Gemini bằng fetch giả
const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/parse-task.js");

function setup({ token = { aud: "cid", iss: "https://accounts.google.com", email_verified: "true", exp: String(Math.floor(Date.now() / 1000) + 600), sub: "u1", email: "a@x" }, gemini = { tasks: [{ title: "Họp" }] }, geminiStatus = 200 } = {}) {
  Object.assign(process.env, { GEMINI_API_KEY: "k", GOOGLE_CLIENT_ID: "other,cid", UPSTASH_REDIS_REST_URL: "https://redis.test", UPSTASH_REDIS_REST_TOKEN: "t", AI_USER_DAILY: "2", AI_APP_DAILY: "3", AI_USER_PER_MIN: "10" });
  const store = {}, calls = [];
  global.fetch = async (url, opts = {}) => {
    calls.push(String(url));
    if (/tokeninfo/.test(url)) return { ok: !!token, json: async () => token };
    if (/redis\.test\/pipeline/.test(url)) {
      const out = JSON.parse(opts.body).map(([cmd, k]) => ({ result: cmd === "INCR" ? (store[k] = (store[k] || 0) + 1) : 1 }));
      return { ok: true, json: async () => out };
    }
    if (/generativelanguage/.test(url)) {
      const b = JSON.parse(opts.body); calls.push("prompt:" + b.contents[0].parts[0].text.slice(0, 400));
      return { ok: geminiStatus === 200, status: geminiStatus, json: async () => geminiStatus === 200 ? { candidates: [{ content: { parts: [{ text: JSON.stringify(gemini) }] } }] } : { error: { message: "quota" } } };
    }
    throw new Error("fetch lạ " + url);
  };
  return { store, calls };
}
function call(body, { auth = "Bearer idtok", method = "POST" } = {}) {
  return new Promise(resolve => {
    const res = { headers: {}, statusCode: 200, setHeader(k, v) { this.headers[k] = v; }, end(s) { resolve({ status: this.statusCode, body: s ? JSON.parse(s) : null, headers: this.headers }); } };
    handler({ method, headers: { authorization: auth }, body }, res);
  });
}

test("API: trả kết quả AI và số lượt còn lại; lời nhắc dùng giờ của người dùng", async () => {
  const { calls } = setup();
  const r = await call({ kind: "task", text: "mai họp", now: "2026-12-18T09:30", tz: "Asia/Ho_Chi_Minh" });
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body.raw), { tasks: [{ title: "Họp" }] });
  assert.equal(r.body.remaining, 1);
  assert.ok(calls.some(c => /Thứ sáu 2026-12-18 09:30/.test(c)));
  assert.equal(r.headers["Access-Control-Allow-Origin"], "*");
});
test("API: từ chối ID token sai app, hết hạn, chưa xác minh email, thiếu token", async () => {
  for (const bad of [{ aud: "khac" }, { exp: "1" }, { email_verified: "false" }, { iss: "evil.com" }]) {
    setup({ token: { aud: "cid", iss: "accounts.google.com", email_verified: "true", exp: String(Math.floor(Date.now() / 1000) + 600), sub: "u", ...bad } });
    assert.equal((await call({ kind: "task", text: "a" })).status, 401);
  }
  setup({ token: null });
  assert.equal((await call({ kind: "task", text: "a" })).status, 401);
  setup();
  assert.equal((await call({ kind: "task", text: "a" }, { auth: "" })).status, 401);
});
test("API: giới hạn lượt mỗi người mỗi ngày và cả app mỗi ngày", async () => {
  setup();
  assert.equal((await call({ kind: "task", text: "a" })).status, 200);
  assert.equal((await call({ kind: "task", text: "a" })).body.remaining, 0);
  const r = await call({ kind: "task", text: "a" });
  assert.equal(r.status, 429); assert.equal(r.body.error, "user_quota");
});
test("API: preflight CORS, sai phương thức, câu rỗng, môn học, Gemini hết quota", async () => {
  setup();
  assert.equal((await call(null, { method: "OPTIONS" })).status, 204);
  assert.equal((await call(null, { method: "GET" })).status, 405);
  assert.equal((await call({ kind: "task", text: "  " })).status, 400);
  assert.equal((await call('{"kind":"course","title":"Tiếng Anh"}')).status, 200);
  setup({ geminiStatus: 429 });
  const r = await call({ kind: "task", text: "a" });
  assert.equal(r.status, 429); assert.equal(r.body.error, "app_quota");
});
test("API: chưa cấu hình biến môi trường thì báo 503", async () => {
  setup(); delete process.env.GEMINI_API_KEY;
  assert.equal((await call({ kind: "task", text: "a" })).status, 503);
});
