/* Wind Planner — AI dùng key chung (H5–H7). Hàm Vercel, không cần thư viện (vercel.json bỏ qua bước cài).
   POST /api/parse-task  Authorization: Bearer <Google ID token>
   body: { kind: "task", text, now: "YYYY-MM-DDTHH:MM", tz }  hoặc  { kind: "course", title, detail }
   Trả về { raw, remaining } — app tự kiểm tra kết quả bằng Core.validateAiTasks / aiCourseToOutline.
   Biến môi trường: GEMINI_API_KEY, GEMINI_MODEL, GOOGLE_CLIENT_ID (có thể nhiều, cách nhau dấu phẩy),
   UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, AI_USER_DAILY (mặc định 25), AI_APP_DAILY (mặc định 300), AI_USER_PER_MIN (mặc định 6) */
const Core = require("../src/core.js");

const env = (k, d) => (process.env[k] == null || process.env[k] === "" ? d : process.env[k]);
const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
};

// Kiểm tra ID token của Google (H6): đúng app (aud), đúng Google (iss), email đã xác minh, chưa hết hạn
async function verifyIdToken(token) {
  if (!token) return null;
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(token));
  if (!r.ok) return null;
  const t = await r.json();
  const auds = env("GOOGLE_CLIENT_ID", "").split(",").map(s => s.trim()).filter(Boolean);
  if (!auds.includes(t.aud)) return null;
  if (!["accounts.google.com", "https://accounts.google.com"].includes(t.iss)) return null;
  if (String(t.email_verified) !== "true") return null;
  if (Number(t.exp) * 1000 < Date.now()) return null;
  return { sub: t.sub, email: t.email };
}

// Bộ đếm lượt trong Upstash Redis (H7): mỗi người mỗi ngày, cả app mỗi ngày, mỗi người mỗi phút
async function redis(cmds) {
  const r = await fetch(env("UPSTASH_REDIS_REST_URL", "").replace(/\/$/, "") + "/pipeline", {
    method: "POST", headers: { Authorization: "Bearer " + env("UPSTASH_REDIS_REST_TOKEN", ""), "Content-Type": "application/json" }, body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).map(x => x.result);
}
// Ngày theo giờ Việt Nam để lượt được cấp lại lúc 0 giờ
const vnDay = (now = Date.now()) => new Date(now + 7 * 3600e3).toISOString().slice(0, 10);
async function takeQuota(sub, now = Date.now()) {
  const day = vnDay(now), min = Math.floor(now / 60000);
  const [u, , a, , m] = await redis([
    ["INCR", `ai:u:${sub}:${day}`], ["EXPIRE", `ai:u:${sub}:${day}`, 172800],
    ["INCR", `ai:all:${day}`], ["EXPIRE", `ai:all:${day}`, 172800],
    ["INCR", `ai:m:${sub}:${min}`], ["EXPIRE", `ai:m:${sub}:${min}`, 120],
  ]);
  const userMax = Number(env("AI_USER_DAILY", 25)), appMax = Number(env("AI_APP_DAILY", 300)), perMin = Number(env("AI_USER_PER_MIN", 6));
  if (m > perMin) return { ok: false, code: "rate" };
  if (u > userMax) return { ok: false, code: "user_quota" };
  if (a > appMax) return { ok: false, code: "app_quota" };
  return { ok: true, remaining: Math.max(0, userMax - u) };
}

async function gemini(prompt, schema) {
  const model = env("GEMINI_MODEL", Core.AI_MODEL_DEFAULT);
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env("GEMINI_API_KEY", "") },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2 } }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error((body.error && body.error.message) || "gemini " + r.status); e.status = r.status; throw e; }
  const c = (body.candidates || [])[0];
  return ((c && c.content && c.content.parts) || []).map(p => p.text || "").join("");
}

// Giờ của người dùng ("YYYY-MM-DDTHH:MM") → Date có cùng ngày, giờ, thứ khi đọc bằng getDay/getHours
function clientNow(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || ""));
  if (!m) { const v = new Date(Date.now() + 7 * 3600e3); return new Date(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate(), v.getUTCHours(), v.getUTCMinutes()); } // mặc định giờ Việt Nam
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
}

async function handler(req, res) {
  // App .exe gọi từ WebView (http://tauri.localhost): cần CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  if (!env("GEMINI_API_KEY") || !env("UPSTASH_REDIS_REST_URL")) return send(res, 503, { error: "not_configured" });
  try {
    const user = await verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
    if (!user) return send(res, 401, { error: "auth" });
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
    if (!body || typeof body !== "object") return send(res, 400, { error: "bad_request" });
    let prompt, schema;
    if (body.kind === "course") {
      const title = String(body.title || "").trim();
      if (!title) return send(res, 400, { error: "bad_request" });
      prompt = Core.aiCoursePrompt(title, body.detail); schema = Core.AI_COURSE_SCHEMA;
    } else {
      const text = String(body.text || "").trim();
      if (!text || text.length > 2000) return send(res, 400, { error: "bad_request" });
      prompt = Core.aiTaskPrompt(text, clientNow(body.now), String(body.tz || "Asia/Ho_Chi_Minh").slice(0, 60)); schema = Core.AI_TASK_SCHEMA;
    }
    const q = await takeQuota(user.sub);
    if (!q.ok) return send(res, 429, { error: q.code, remaining: 0 });
    const raw = await gemini(prompt, schema);
    return send(res, 200, { raw, remaining: q.remaining });
  } catch (e) {
    console.error(e);
    if (e.status === 429) return send(res, 429, { error: "app_quota", remaining: 0 }); // quota Gemini của cả app
    return send(res, 502, { error: "upstream" });
  }
}
module.exports = handler;
module.exports.verifyIdToken = verifyIdToken;
module.exports.takeQuota = takeQuota;
module.exports.vnDay = vnDay;
