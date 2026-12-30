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
test("tên file sạch", () => { assert.equal(T.tenFile("557 shares · 800 comments | Trending SFX Part 3 🔊"), "Trending SFX Part 3"); assert.equal(T.tenFile("../a<b>"), "a b"); assert.equal(T.tenFile("🔊"), "am-thanh"); });
test("crc32 đúng chuẩn", () => assert.equal(T.crc(new TextEncoder().encode("123456789")), 0xCBF43926));
test("cắt theo hình: tiếng dính nhau vẫn tách ở chỗ hình đổi", () => {
  const that = [[.5, 2.96], [3.02, 5.9], [6.05, 8]], diem = Array(110).fill(0); diem[30] = 9; diem[60] = 5; diem[61] = 12;
  const canh = T.doiCanh(diem, 10); assert.deepEqual(canh, [3, 6.1]);
  const ds = T.theoCanh(T.doTo(tao(that)), canh); assert.equal(ds.length, 3);
  that.forEach((t, i) => t.forEach((x, j) => assert.ok(Math.abs(ds[i][j] - x) <= .03, `${ds[i]}`)));
});
test("dòng chữ nhỏ đổi thì thấy, chỗ chuyển động suốt thì bỏ qua", () => {
  const khac = Array.from({ length: 100 }, (_, i) => Array.from({ length: 50 }, (_, k) => k < 20 ? ((i + k) % 5 ? 0 : 30) : k < 24 && i === 40 ? 12 : 0));
  assert.deepEqual(T.doiCanh(T.doDoi(khac, 10), 10), [4]);
});
test("bỏ phần theo dõi trong link", () => {
  assert.equal(T.sachLink("https://www.facebook.com/share/r/1ELgXRhL8f/?mibextid=wwXIfr"), "https://www.facebook.com/share/r/1ELgXRhL8f/");
  assert.equal(T.sachLink("https://www.youtube.com/watch?v=abc&si=x"), "https://www.youtube.com/watch?v=abc"); assert.equal(T.sachLink("javascript:alert(1)"), "");
});
const D = (a, b, chon = false, ten = "") => ({ a, b, chon, ten });
test("gộp các đoạn đã tick thành một đoạn liền", () => {
  assert.deepEqual(T.gop([D(0, 1), D(1.2, 2, true), D(2.1, 2.4), D(2.5, 3, true, "gõ phím"), D(4, 5)]), [D(0, 1), D(1.2, 3, false, "gõ phím"), D(4, 5)]);
  const it = [D(0, 1, true), D(2, 3)]; assert.equal(T.gop(it), it);
});
test("cắt đôi tại vạch", () => { assert.deepEqual(T.catDoi([D(0, 1), D(2, 4, false, "a")], 3), [D(0, 1), D(2, 3, false, "a"), D(3, 4)]); assert.equal(T.catDoi([D(0, 1)], 1.5), null); });
test("đoạn đã khoá không bị gộp, cắt hay tách lại", () => {
  const k = { ...D(1, 2, true, "ting"), khoa: true };
  assert.equal(T.catDoi([k], 1.5), null);
  assert.equal(T.gop([D(0, .9, true), k, D(2.1, 3, true)]), null);
  assert.deepEqual(T.giuKhoa([D(0, .5), k], [D(0, .8), D(1.5, 2.5), D(2, 3)]).map(d => [d.a, d.b, !!d.khoa]), [[0, .8, false], [1, 2, true], [2, 3, false]]);
});
