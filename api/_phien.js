/* Phiên đăng nhập của web Wind: cookie HttpOnly có chữ ký, chỉ cấp cho email trong danh sách.
   Biến môi trường: GOOGLE_WEB_CLIENT_ID (client loại Web application), WIND_EMAILS (cách nhau dấu phẩy), WIND_PHIEN_KEY (chuỗi ngẫu nhiên, ít nhất 32 ký tự) */
const crypto = require("node:crypto");
const TEN = "__Host-wind", HAN = 30 * 24 * 3600; // giây
const env = k => String(process.env[k] || "").trim();
const emails = () => env("WIND_EMAILS").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
const daCai = () => !!env("GOOGLE_WEB_CLIENT_ID") && emails().length > 0 && env("WIND_PHIEN_KEY").length >= 32;
const ky = s => crypto.createHmac("sha256", env("WIND_PHIEN_KEY")).update(s).digest("base64url");
const tao = (email, now = Date.now()) => { const p = Buffer.from(JSON.stringify({ e: email.toLowerCase(), x: Math.floor(now / 1000) + HAN })).toString("base64url"); return p + "." + ky(p); };
/** Trả về { email, han } hoặc null. Bỏ email khỏi WIND_EMAILS là phiên cũ hết hiệu lực ngay */
function doc(req, now = Date.now()) {
  if (!daCai()) return null;
  const c = String((req.headers || {}).cookie || "").split(/;\s*/).find(x => x.startsWith(TEN + "="));
  const [p, s, thua] = c ? c.slice(TEN.length + 1).split(".") : [];
  if (!p || !s || thua !== undefined) return null;
  const a = Buffer.from(s), b = Buffer.from(ky(p));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const o = JSON.parse(Buffer.from(p, "base64url").toString()); return o.x * 1000 > now && emails().includes(o.e) ? { email: o.e, han: o.x } : null; } catch (e) { return null; }
}
const cookie = (v, han = HAN) => `${TEN}=${v}; Path=/; Max-Age=${han}; HttpOnly; Secure; SameSite=Lax`;
const gui = (res, status, body) => { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "private, no-store"); res.end(JSON.stringify(body)); };
module.exports = { daCai, emails, tao, doc, cookie, gui, env, HAN };
