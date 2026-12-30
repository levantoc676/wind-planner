#!/usr/bin/env node
/* Sau khi sửa src/lo-trinh/trang.html: chạy node scripts/muc-lo-trinh.js để cập nhật danh sách mục cho trang Hôm nay */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "src", "lo-trinh");
function muc() {
  const h = fs.readFileSync(path.join(D, "trang.html"), "utf8"), a = h.indexOf("const S=["), b = h.indexOf("// Chi tiết:", a);
  const S = new Function(h.slice(a, b) + ";return S")();
  return S.flatMap((s, i) => [...s.q.map(q => [q[0], q[2], q[1]]), [i + 1 + "p", "Sản phẩm: " + s.p[0], +s.w.match(/\d+$/)[0]]]);
}
module.exports = { muc };
if (require.main === module) { const m = muc(); fs.writeFileSync(path.join(D, "muc.json"), JSON.stringify(m)); console.log(m.length + " mục"); }
