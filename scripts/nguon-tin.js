#!/usr/bin/env node
/* In ra nguồn tin cần xem hôm nay, lấy từ src/data/nguon-tin.json (sửa ở web: Tin tức > Nguồn tin).
   Dùng:  node scripts/nguon-tin.js ai|tiktok [YYYY-MM-DD]
   File bị sửa sai cú pháp thì dùng bản đúng gần nhất trong git và báo ở "canhBao". */
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const GOC = path.join(__dirname, ".."), FILE = "src/data/nguon-tin.json";
const THU = ["chuNhat", "thu2", "thu3", "thu4", "thu5", "thu6", "thu7"], LOAI = ["web", "youtube", "tiktok", "facebook"], MUC = ["claude", "chatgpt", "ai", "blog"];
const chu = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const linkOk = u => /^https:\/\/[^\s"'<>]+$/.test(u || "");
/** Lọc nguồn đúng dạng; dòng sai đi vào loi */
function doc(o) {
  const loi = [], nguon = [];
  (Array.isArray(o && o.nguon) ? o.nguon : []).forEach((x, i) => {
    if (!x || !LOAI.includes(x.loai) || !chu(x.ten, 80) || !linkOk(x.link)) return loi.push(`Dòng nguồn ${i + 1}${x && x.ten ? ` (${chu(x.ten, 40)})` : ""} thiếu hoặc sai loai, ten, link`);
    nguon.push({ loai: x.loai, muc: x.loai === "web" ? (MUC.includes(x.muc) ? x.muc : "blog") : x.loai, ten: chu(x.ten, 80), link: x.link, nhip: x.nhip === "tuan" ? "tuan" : "ngay", ...(chu(x.cachTim, 200) && { cachTim: chu(x.cachTim, 200) }), ...(x.tat === true && { tat: true }) });
  });
  return { nguon, loi };
}
function homNay(o, kho, ngay) {
  const { nguon, loi } = doc(o), thu = new Date(ngay + "T00:00:00Z").getUTCDay();
  const can = nguon.filter(x => !x.tat && x.loai !== "facebook" && (x.loai === "tiktok") === (kho === "tiktok") && (x.nhip === "ngay" || thu === 0)).map(({ nhip, ...x }) => ({ ...x, trong: nhip === "tuan" ? "7 ngày gần nhất" : "2 ngày gần nhất" }));
  const ds = v => (Array.isArray(v) ? v : []).map(x => chu(x, 80)).filter(Boolean), t = o.tiktok || {};
  return kho === "tiktok" ? { tuKhoa: [...new Set([...ds(t.moiNgay), ...ds(t[THU[thu]])])].slice(0, 4), kenh: can, canhBao: loi } : { nguon: can, timKiem: ds(o.timKiem).slice(0, 6), canhBao: loi };
}
function docFile() {
  try { return [JSON.parse(fs.readFileSync(path.join(GOC, FILE), "utf8")), []]; } catch (e) {
    const git = (...a) => execFileSync("git", a, { cwd: GOC, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    for (const c of git("log", "-20", "--format=%H", "--", FILE).split("\n").filter(Boolean)) try { return [JSON.parse(git("show", `${c}:${FILE}`)), ["File nguon-tin.json đang sai cú pháp, đã dùng bản đúng trước đó. Thường do thiếu hoặc thừa dấu phẩy."]]; } catch (e2) { /* thử bản cũ hơn */ }
    throw new Error("Không đọc được " + FILE);
  }
}
module.exports = { doc, homNay };
if (require.main === module) {
  const [kho, ngay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10)] = process.argv.slice(2);
  try {
    if (!["ai", "tiktok"].includes(kho) || !/^\d{4}-\d{2}-\d{2}$/.test(ngay)) throw new Error("Dùng: node scripts/nguon-tin.js ai|tiktok [YYYY-MM-DD]");
    const [o, cb] = docFile(), r = homNay(o, kho, ngay); r.canhBao.unshift(...cb); console.log(JSON.stringify(r, null, 1));
  } catch (e) { console.error("✖ " + e.message); process.exit(1); }
}
