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
