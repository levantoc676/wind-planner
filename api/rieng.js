/* Nội dung riêng (thư mục rieng/): chỉ trả về khi đã đăng nhập đúng email. vercel.json chuyển /app/y-tuong/data|content|files|images tới đây */
const fs = require("node:fs"), path = require("node:path");
const { doc, gui } = require("./_phien.js");
const GOC = path.join(__dirname, "..", "rieng", "y-tuong");
const LOAI = { ".json": "application/json; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".bat": "application/octet-stream" };
module.exports = (req, res) => {
  if (req.method !== "GET") return gui(res, 405, { loi: "method" });
  if (!doc(req)) return gui(res, 401, { loi: "dang_nhap" });
  const f = String((req.query || {}).f || ""), file = path.resolve(GOC, f), loai = LOAI[path.extname(file).toLowerCase()];
  if (!/^(data|content|files|images)\//.test(f) || !file.startsWith(GOC + path.sep) || !loai) return gui(res, 404, { loi: "khong_co" });
  let d; try { d = fs.readFileSync(file); } catch (e) { return gui(res, 404, { loi: "khong_co" }); }
  res.statusCode = 200; res.setHeader("Content-Type", loai); res.setHeader("Cache-Control", "private, no-store"); res.setHeader("X-Content-Type-Options", "nosniff");
  if (loai === "application/octet-stream") res.setHeader("Content-Disposition", "attachment");
  res.end(d);
};
