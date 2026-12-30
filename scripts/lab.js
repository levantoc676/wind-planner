#!/usr/bin/env node
/* Sau khi thêm hoặc sửa bài trong src/data/lab/: chạy node scripts/lab.js để cập nhật muc.json. Cách viết: docs/cach-viet-lab.md */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "src", "data", "lab");
global.window = global.window || {}; require("../src/lab.js");
function muc() {
  return fs.readdirSync(D).filter(f => f.endsWith(".md")).sort().map(f => {
    const d = window.LAB_DOC(fs.readFileSync(path.join(D, f), "utf8")), id = f.slice(0, -3), loi = t => { throw new Error(f + ": " + t); };
    if (!/^[a-z0-9-]+$/.test(id)) loi("tên file chỉ gồm chữ thường không dấu, số và dấu gạch ngang");
    for (const k of ["ten", "nhom", "mo"]) if (!d[k]) loi(`thiếu "${k}" ở đầu file`);
    const th = d.phan.filter(p => p.so);
    if (!th.length) loi("chưa có trường hợp nào (## TH1. Tên)");
    if (new Set(th.map(p => p.so)).size !== th.length) loi("trùng số TH");
    th.forEach(p => { if (p.md.split("### Kết quả\n").length !== 2) loi(`TH${p.so} cần đúng một mục "### Kết quả"`); });
    th.forEach(p => { if ((p.md.match(/^```de$/gm) || []).length !== 1) loi(`TH${p.so} cần đúng một khối đề bài (\`\`\`de)`); });
    th.forEach(p => { if (!p.huong || !p.vanDe) loi(`TH${p.so} thiếu khối huong (hướng giải quyết, ---, vấn đề còn lại)`); });
    return { tt: +d.thuTu || 999, id, ten: d.ten, nhom: d.nhom, mo: d.mo, th: th.map(p => [p.so, p.ten]) };
  }).sort((a, b) => a.tt - b.tt).map(({ tt, ...b }) => b);
}
module.exports = { muc };
if (require.main === module) { const m = muc(); fs.writeFileSync(path.join(D, "muc.json"), JSON.stringify(m, null, 1) + "\n"); console.log(m.map(b => `${b.id}: ${b.th.length} TH`).join("\n")); }
