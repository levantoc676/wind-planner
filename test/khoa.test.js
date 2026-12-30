"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
Object.assign(process.env, { GOOGLE_WEB_CLIENT_ID: "web-id", WIND_EMAILS: "chu@x.vn, Hai@x.vn", WIND_PHIEN_KEY: "k".repeat(40) });
const P = require("../api/_phien.js"), dn = require("../api/dang-nhap.js"), rieng = require("../api/rieng.js");
const tk = o => ({ aud: "web-id", iss: "https://accounts.google.com", email_verified: "true", exp: String(Date.now() / 1000 + 600 | 0), email: "chu@x.vn", ...o });
const goi = (h, { method = "GET", headers = {}, body, query } = {}) => new Promise(ok => {
  const res = { statusCode: 200, h: {}, setHeader(k, v) { this.h[k] = v; }, end(d) { ok({ status: this.statusCode, h: this.h, d: String(d) }); } };
  h({ method, headers: { host: "w.vn", ...headers }, body, query }, res);
});
const ck = v => ({ cookie: "a=1; __Host-wind=" + v });
const vao = (t, o = {}) => { global.fetch = async () => ({ ok: !!t, json: async () => t }); return goi(dn, { method: "POST", headers: { origin: "https://w.vn" }, body: { credential: "x" }, ...o }); };
test("khóa: đúng email thì có phiên, đọc được nội dung riêng", async () => {
  const r = await vao(tk({ email: "HAI@x.vn" })); assert.equal(r.status, 200);
  const c = r.h["Set-Cookie"]; assert.match(c, /HttpOnly; Secure; SameSite=Lax/);
  const v = c.split(";")[0].split("=").slice(1).join("=");
  assert.equal(JSON.parse((await goi(dn, { headers: ck(v) })).d).ok, true);
  const f = await goi(rieng, { headers: ck(v), query: { f: "data/sections.json" } });
  assert.equal(f.status, 200); assert.ok(JSON.parse(f.d).length); assert.equal(f.h["Cache-Control"], "private, no-store");
});
test("khóa: từ chối email lạ, token của app khác, hết hạn, chưa xác minh, trang khác gửi sang", async () => {
  assert.equal((await vao(tk({ email: "la@x.vn" }))).status, 403);
  for (const o of [{ aud: "khac" }, { exp: "1" }, { email_verified: "false" }, { iss: "evil" }]) assert.equal((await vao(tk(o))).status, 401);
  assert.equal((await vao(null)).status, 401);
  assert.equal((await vao(tk(), { headers: { origin: "https://evil.vn" } })).status, 403);
  assert.equal((await vao(tk(), { headers: {} })).status, 403);
});
test("khóa: phiên giả, hết hạn, email đã bị bỏ thì không đọc được", async () => {
  const v = P.tao("chu@x.vn"), [p, s] = v.split("."), xem = c => goi(rieng, { headers: c ? ck(c) : {}, query: { f: "data/sections.json" } });
  const gia = Buffer.from(JSON.stringify({ e: "chu@x.vn", x: 9e9 })).toString("base64url");
  for (const c of ["", p, p + ".", gia + "." + s, v + ".x", P.tao("la@x.vn"), P.tao("chu@x.vn", Date.now() - 31 * 864e5)]) assert.equal((await xem(c)).status, 401, c);
  assert.equal((await xem(v)).status, 200);
});
test("khóa: không đọc được file ngoài thư mục riêng", async () => {
  const c = ck(P.tao("chu@x.vn"));
  for (const f of ["../../package.json", "data/../../../package.json", "/etc/passwd", "data", "", "data/khong-co.json"]) assert.equal((await goi(rieng, { headers: c, query: { f } })).status, 404, f);
});
test("khóa: thiếu cài đặt thì đóng, không mở", async () => {
  const k = process.env.WIND_PHIEN_KEY, v = P.tao("chu@x.vn"); process.env.WIND_PHIEN_KEY = "";
  assert.equal((await goi(rieng, { headers: ck(v), query: { f: "data/sections.json" } })).status, 401);
  assert.equal((await goi(dn)).status, 503); process.env.WIND_PHIEN_KEY = k;
});
test("khóa: nội dung riêng không nằm trong thư mục đưa lên web", () => {
  const fs = require("node:fs"); for (const d of ["data", "content", "files", "images"]) assert.equal(fs.existsSync(`${__dirname}/../src/y-tuong/${d}`), false);
});
