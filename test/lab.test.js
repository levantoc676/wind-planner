"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { muc } = require("../scripts/lab.js");
test("lab: mọi bài đúng dạng và muc.json khớp file (lệch thì chạy node scripts/lab.js)", () => {
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(__dirname, "../src/data/lab/muc.json"), "utf8")), muc());
});
test("lab: dấu # trong khối code không bị hiểu là tiêu đề", () => {
  const d = window.LAB_DOC("---\nten: A: B\n---\n# Nhóm\n## TH2. Tên\n```bash\n# ghi chú\n## TH9. giả\n```\n### Kết quả\nxong\n## Đọc thêm\nx");
  assert.equal(d.ten, "A: B");
  assert.deepEqual(d.phan.map(p => [p.so, p.ten, p.nhom, !!p.coKq]), [[2, "Tên", "Nhóm", true], [0, "Đọc thêm", "Nhóm", false]]);
});
