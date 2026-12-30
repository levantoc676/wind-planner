const { test } = require("node:test"), assert = require("node:assert");
globalThis.location = { hostname: "x" };
const T = require("../src/y-tuong/tai-tieng.js");
const R = 44100;
function tao(doan, nen = 0) {
  const x = new Float32Array(R * 11);
  for (let i = 0; i < x.length; i++) x[i] = nen * Math.sin(i / 9) + (doan.some(([a, b]) => i / R >= a && i / R < b) ? .5 * Math.sin(i / 7) : 0);
  return [x];
}
test("tách đúng số tiếng và mốc giờ", () => {
  const that = [[.5, .8], [2, 2.15], [3.5, 4.4], [6, 6.1], [7, 8.5]], db = T.doTo(tao(that, .0005)), ds = T.timDoan(db, T.tuDong(db));
  assert.equal(ds.length, 5);
  ds.forEach((d, i) => { assert.ok(Math.abs(d[0] - that[i][0]) <= .02); assert.ok(Math.abs(d[1] - that[i][1]) <= .02); });
});
test("tiếng liên tục thì ra một đoạn", () => { const db = T.doTo(tao([[0, 11]])); assert.equal(T.timDoan(db, T.tuDong(db)).length, 1); });
test("đọc mốc giờ", () => { assert.equal(T.docGio("1,5"), 1.5); assert.equal(T.docGio("0:03.5"), 3.5); assert.equal(T.docGio("1:02"), 62); assert.ok(Number.isNaN(T.docGio("abc"))); assert.ok(Number.isNaN(T.docGio(""))); });
test("tên file sạch", () => { assert.equal(T.tenFile("557 shares · 800 comments | Trending SFX Part 3 🔊"), "Trending SFX Part 3"); assert.equal(T.tenFile("../a<b>"), "a b"); assert.equal(T.tenFile("🔊"), "am-thanh"); });
test("crc32 đúng chuẩn", () => assert.equal(T.crc(new TextEncoder().encode("123456789")), 0xCBF43926));
