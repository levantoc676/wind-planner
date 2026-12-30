/* Đăng nhập web Wind bằng Google.
   GET: đang đăng nhập chưa (và client ID để hiện nút Google) · POST { credential }: đổi ID token của Google lấy phiên · DELETE: đăng xuất */
const { daCai, emails, tao, doc, cookie, gui, env, HAN } = require("./_phien.js");

async function kiemGoogle(token) {
  if (typeof token !== "string" || !token || token.length > 4096) return null;
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(token));
  if (!r.ok) return null;
  const t = await r.json();
  return t.aud === env("GOOGLE_WEB_CLIENT_ID") && ["accounts.google.com", "https://accounts.google.com"].includes(t.iss)
    && String(t.email_verified) === "true" && Number(t.exp) * 1000 > Date.now() ? String(t.email || "").toLowerCase() : null;
}
module.exports = async (req, res) => {
  if (!daCai()) return gui(res, 503, { loi: "chua_cai" });
  // Chỉ nhận yêu cầu thay đổi từ chính trang Wind
  if (req.method !== "GET") { let h = ""; try { h = new URL(req.headers.origin || "").host; } catch (e) { /* thiếu origin */ } if (h !== req.headers.host) return gui(res, 403, { loi: "origin" }); }
  if (req.method === "GET") {
    const p = doc(req);
    if (p && p.han - Date.now() / 1000 < HAN - 86400) res.setHeader("Set-Cookie", cookie(tao(p.email))); // dùng thường xuyên thì tự gia hạn
    return gui(res, 200, { ok: !!p, email: p ? p.email : "", clientId: env("GOOGLE_WEB_CLIENT_ID") });
  }
  if (req.method === "DELETE") { res.setHeader("Set-Cookie", cookie("", 0)); return gui(res, 200, { ok: false }); }
  if (req.method !== "POST") return gui(res, 405, { loi: "method" });
  try {
    let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
    const email = await kiemGoogle(b && b.credential);
    if (!email) return gui(res, 401, { loi: "token" });
    if (!emails().includes(email)) return gui(res, 403, { loi: "email" });
    res.setHeader("Set-Cookie", cookie(tao(email)));
    return gui(res, 200, { ok: true, email });
  } catch (e) { console.error(e); return gui(res, 502, { loi: "google" }); }
};
