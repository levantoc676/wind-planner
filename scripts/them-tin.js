#!/usr/bin/env node
/* Thêm tin của một ngày vào trang Tin tức. Hai tác vụ buổi sáng chạy file này, mỗi tác vụ một kho riêng để không ghi đè nhau.
   Dùng:  node scripts/them-tin.js ai|tiktok <file.json> [YYYY-MM-DD]
   file.json là mảng tin: [{ "muc": "claude|chatgpt|ai|blog|youtube|tiktok", "tieuDe", "tomTat", "voiBan", "link": "https://…", "nguon", "ngayDang": "YYYY-MM-DD",
     "yChinh": ["3-6 ý chính, mỗi ý 1-2 câu"], "tuKho": ["Từ: nghĩa dễ hiểu"], "docTu": "ghi khi chưa đọc được cả bài, ví dụ: Chỉ đọc phần giới thiệu" }]
   Trong yChinh dùng được **đậm** và `code`.
   Tự bỏ tin trùng link với các ngày trước, giữ 30 ngày gần nhất. In ra số tin đã thêm. */
"use strict";
const fs = require("fs"), path = require("path");
const MUC = { ai: ["claude", "chatgpt", "ai", "blog", "youtube"], tiktok: ["tiktok"] };
const gon = u => { const x = new URL(u); x.hash = ""; [...x.searchParams.keys()].filter(k => /^(utm_|fbclid|ref$)/.test(k)).forEach(k => x.searchParams.delete(k)); return x.href.replace(/\/$/, ""); };
function them(kho, cu, tin, ngay, luc = new Date().toISOString()) {
  if (!MUC[kho]) throw new Error("Kho phải là ai hoặc tiktok");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay)) throw new Error("Ngày phải có dạng YYYY-MM-DD");
  if (!Array.isArray(tin)) throw new Error("File tin phải là một mảng");
  const chu = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const ds = (v, so, n) => (Array.isArray(v) ? v : []).map(x => chu(x, n)).filter(Boolean).slice(0, so);
  const ngayCu = Array.isArray(cu.ngay) ? cu.ngay : [], da = new Set(ngayCu.filter(d => d.ngay !== ngay).flatMap(d => d.tin.map(t => gon(t.link))));
  const homNay = ngayCu.find(d => d.ngay === ngay)?.tin || [], moi = [];
  homNay.forEach(t => da.add(gon(t.link)));
  for (const t of tin) {
    if (!t || !MUC[kho].includes(t.muc) || !chu(t.tieuDe) || !/^https:\/\/[^\s"'<>]+$/.test(t.link || "")) continue;
    const k = gon(t.link); if (da.has(k)) continue; da.add(k);
    moi.push({ muc: t.muc, tieuDe: chu(t.tieuDe, 160), tomTat: chu(t.tomTat, 400), voiBan: chu(t.voiBan, 240), link: t.link, nguon: chu(t.nguon, 60), ngayDang: /^\d{4}-\d{2}-\d{2}$/.test(t.ngayDang) ? t.ngayDang : "", yChinh: ds(t.yChinh, 7, 360), tuKho: ds(t.tuKho, 4, 160), docTu: chu(t.docTu, 120) });
  }
  const han = new Date(Date.parse(ngay) - 30 * 864e5).toISOString().slice(0, 10);
  const ngayMoi = [{ ngay, tin: [...homNay, ...moi] }, ...ngayCu.filter(d => d.ngay !== ngay)].filter(d => d.tin.length && d.ngay > han).sort((a, b) => b.ngay.localeCompare(a.ngay));
  return { so: moi.length, bo: tin.length - moi.length, data: { capNhat: luc, ngay: ngayMoi } };
}
module.exports = { them };
if (require.main === module) {
  const [kho, file, ngay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10)] = process.argv.slice(2);
  try {
    const ra = path.join(__dirname, "..", "src", "data", `tin-${kho}.json`);
    const cu = fs.existsSync(ra) ? JSON.parse(fs.readFileSync(ra, "utf8")) : { ngay: [] };
    const r = them(kho, cu, JSON.parse(fs.readFileSync(file, "utf8")), ngay);
    if (r.so) fs.writeFileSync(ra, JSON.stringify(r.data, null, 1) + "\n");
    console.log(`Đã thêm ${r.so} tin cho ngày ${ngay}, bỏ ${r.bo} tin trùng hoặc sai dạng.`);
  } catch (e) { console.error("✖ " + e.message); process.exit(1); }
}
