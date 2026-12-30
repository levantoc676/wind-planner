"use strict";
const test = require("node:test"), assert = require("node:assert");
const { them } = require("../scripts/them-tin.js");
const t = (link, o = {}) => ({ muc: "claude", tieuDe: "Tin", link, ...o });
test("tin tức: thêm tin, bỏ trùng link với ngày trước, bỏ link lạ và mục sai kho", () => {
  const a = them("ai", {}, [t("https://a.com/1"), t("https://a.com/1/?utm_source=x"), t("javascript:alert(1)"), t("https://a.com/2", { muc: "tiktok" })], "2026-12-30");
  assert.strictEqual(a.so, 1);
  const b = them("ai", a.data, [t("https://a.com/1"), t("https://a.com/3")], "2026-12-31");
  assert.strictEqual(b.so, 1); assert.deepStrictEqual(b.data.ngay.map(d => d.ngay), ["2026-12-31", "2026-12-30"]);
});
test("tin tức: chạy lại cùng ngày không mất tin cũ; giữ 30 ngày", () => {
  const a = them("ai", { ngay: [{ ngay: "2026-11-01", tin: [t("https://a.com/x")] }, { ngay: "2026-12-30", tin: [t("https://a.com/1")] }] }, [t("https://a.com/2")], "2026-12-30");
  assert.deepStrictEqual(a.data.ngay.map(d => [d.ngay, d.tin.length]), [["2026-12-30", 2]]);
});
test("tin tức: giữ ý chính, từ khó, ghi chú nguồn đọc; bỏ giá trị lạ", () => {
  const x = them("ai", {}, [t("https://a.com/1", { yChinh: ["Ý  một", "", "Ý hai"], tuKho: "sai kiểu", docTu: "Chỉ đọc phần giới thiệu" })], "2026-12-30").data.ngay[0].tin[0];
  assert.deepStrictEqual([x.yChinh, x.tuKho, x.docTu], [["Ý một", "Ý hai"], [], "Chỉ đọc phần giới thiệu"]);
});
const { doc, homNay } = require("../scripts/nguon-tin.js");
test("nguồn tin: file thật đúng dạng, chọn đúng theo ngày", () => {
  const o = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../src/data/nguon-tin.json"), "utf8"));
  assert.deepStrictEqual(doc(o).loi, []);
  const n = [{ loai: "web", ten: "A", link: "https://a.com", nhip: "ngay" }, { loai: "web", ten: "B", link: "https://b.com", nhip: "tuan" }, { loai: "youtube", ten: "C", link: "https://youtube.com/@c" }, { loai: "tiktok", ten: "D", link: "https://www.tiktok.com/@d" }, { loai: "facebook", ten: "E", link: "https://facebook.com/e" }, { loai: "web", ten: "F", link: "https://f.com", tat: true }, { loai: "web", ten: "G", link: "http://g.com" }];
  const k = { nguon: n, tiktok: { moiNgay: ["x"], thu4: ["y"] } };
  assert.deepStrictEqual(homNay(k, "ai", "2026-12-30").nguon.map(x => x.ten), ["A", "C"]);
  assert.deepStrictEqual(homNay(k, "ai", "2027-01-03").nguon.map(x => x.ten), ["A", "B", "C"]);
  const t = homNay(k, "tiktok", "2026-12-30"); assert.deepStrictEqual([t.tuKhoa, t.kenh.map(x => x.ten), t.canhBao.length], [["x", "y"], ["D"], 1]);
});
