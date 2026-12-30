"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), D = __dirname + "/../src/lo-trinh/";
test("lộ trình AIE: danh sách mục khớp trang, ghi chú nào được nhắc cũng có file", () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(D + "muc.json", "utf8")), require("../scripts/muc-lo-trinh.js").muc());
  const h = fs.readFileSync(D + "trang.html", "utf8"), R = h.slice(h.indexOf("const R={"), h.indexOf("const S=["));
  const ten = [...R.matchAll(/,'([a-z0-9-]+)'\],?$/gm)].map(m => m[1]);
  assert.ok(ten.length >= 25, "thấy " + ten.length);
  for (const t of ten) for (const d of [".html", ".md"]) assert.ok(fs.existsSync(D + "notes/" + t + d), t + d);
});
