// Dựng trang .html cho ghi chú Lộ trình AIE từ file .md cùng tên.
// Dùng: node scripts/ghi-chu.js ten-file [ten-file…]   (không kèm đuôi .md)
// Đầu file .md: title, channel, source, length, saved. Hình minh hoạ viết như src/y-tuong/HINH.md.
"use strict";
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../src/lo-trinh/notes/");
const M = require("../src/y-tuong/vendor/marked.js"), marked = M.marked || M;
const e = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const css = (() => { const h = fs.readFileSync(D + "barry-zhang-effective-agents.html", "utf8"); return h.slice(h.indexOf("<style>") + 7, h.indexOf("</style>")).trim(); })();

function dung(ten) {
  const md = fs.readFileSync(D + ten + ".md", "utf8"), m = md.match(/^---\n([\s\S]*?)\n---\n+# .+\n+([\s\S]*)$/);
  if (!m) throw Error(ten + ".md thiếu phần đầu hoặc tiêu đề");
  const t = Object.fromEntries(m[1].split("\n").map(l => { const i = l.indexOf(": "); return [l.slice(0, i), l.slice(i + 2).replace(/^"|"$/g, "")]; }));
  const nut = /youtu/.test(t.source) ? "Xem video gốc" : /github\.com/.test(t.source) ? "Mở bản gốc" : "Mở khóa học";
  const than = marked.parse(m[2]).replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http')
    .replace(/<table>/g, '<div class="tb"><table>').replace(/<\/table>/g, "</table></div>");
  fs.writeFileSync(D + ten + ".html", `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(t.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet">
<style>
${css}
main{--text:var(--ink);--muted:var(--mut);--chip:var(--sub);--accent:var(--line)}main .hinh{--line:var(--hair)}
</style>
</head>
<body>
<main class="body">
<h1>${e(t.title)}</h1>
<p class="meta">${e(t.channel)} · ${e(t.length)}</p>
<p><a class="play" target="_blank" rel="noopener" href="${e(t.source)}">${nut} ↗</a></p>
${than.trim()}
</main>
<script src="../../y-tuong/hinh.js"></script>
<script>window.HINH && window.HINH.ve(document.querySelector("main"))</script>
</body>
</html>
`);
}
if (require.main === module) { const a = process.argv.slice(2); if (!a.length) { console.log("Dùng: node scripts/ghi-chu.js ten-file"); process.exit(1); } a.forEach(dung); console.log("Đã dựng " + a.length + " ghi chú"); }
module.exports = { dung };
