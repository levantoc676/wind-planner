/* Wind Planner — phần lõi xử lý dữ liệu, không đụng tới giao diện.
   Dùng chung cho app (window.WindCore) và test (`npm test`, chạy bằng node --test). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.WindCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- Đọc số tiền ----------
  // 45000 · 45.000 · 45,000 · 45k · 45.5k (=45.500) · 2tr · 1.5tr · 1,5tr · 1tr5 (=1.500.000) · 1k5 (=1.500)
  const UNITS = { k: 1e3, ng: 1e3, "nghìn": 1e3, nghin: 1e3, "ngàn": 1e3, ngan: 1e3, tr: 1e6, "triệu": 1e6, trieu: 1e6, m: 1e6, "tỷ": 1e9, "tỉ": 1e9, ty: 1e9 };
  const MONEY_RE = /^(\d+(?:[.,]\d+)*)(nghìn|nghin|ngàn|ngan|triệu|trieu|tỷ|tỉ|ty|ng|tr|k|m)?(\d+)?$/;

  // Phần số có dấu . hoặc , : nhóm 3 chữ số là dấu phân cách hàng nghìn, còn lại là dấu thập phân
  function readNumber(s) {
    const parts = s.split(/[.,]/);
    if (parts.length === 1) return Number(s);
    const rest = parts.slice(1);
    if (rest.every(p => p.length === 3) && parts[0].length <= 3) return Number(parts.join(""));
    if (parts.length === 2) return Number(parts[0] + "." + parts[1]);
    return NaN;
  }

  /** Trả về số tiền (đồng, đã làm tròn) hoặc null nếu không hợp lệ */
  function parseMoney(input) {
    const s = String(input == null ? "" : input).toLowerCase().normalize("NFC")
      .replace(/\s+/g, "").replace(/(₫|đồng|dong|đ|vnđ|vnd)$/, "");
    const m = MONEY_RE.exec(s);
    if (!m) return null;
    const [, num, unit, tail] = m;
    let n;
    if (tail) {
      if (!unit || /[.,]/.test(num)) return null; // "1tr5" được, "1.5tr5" thì không
      n = Number(num + "." + tail);
    } else n = readNumber(num);
    const v = Math.round(n * (unit ? UNITS[unit] : 1));
    return Number.isFinite(v) && v > 0 ? v : null;
  }

  // ---------- Cấu trúc dữ liệu ----------
  const SCHEMA_VERSION = 4;
  // Các danh sách có id, updatedAt và dấu đã xoá
  const KINDS = ["tasks", "notes", "habits", "goals", "money", "moneyCats", "courses", "quests", "sessions"];
  // Cài đặt riêng của từng máy: không đồng bộ, không lấy từ file sao lưu
  const DEVICE_KEYS = ["sound", "soundUrl", "volume", "autostartInit"];
  // Dấu đã xoá giữ trong 180 ngày để máy khác (sau này đồng bộ) biết mục đó đã bị xoá
  const KEEP_REMOVED_DAYS = 180;

  const clone = x => JSON.parse(JSON.stringify(x));
  // Băm ngắn, cố định: hai máy chuyển đổi cùng dữ liệu sẽ ra cùng id
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  // ---------- Nhóm thu chi ----------
  const DEFAULT_MONEY_CATS = {
    out: ["Ăn uống", "Đi lại", "Nhà ở & hoá đơn", "Mua sắm", "Học tập", "Giải trí", "Sức khoẻ", "Gia đình", "Khác"],
    in: ["Lương", "Thu nhập khác"],
  };
  // Nhóm dự phòng của mỗi loại: không xoá được, nhận các khoản của nhóm bị xoá
  const FALLBACK_CAT = { out: "Khác", in: "Thu nhập khác" };
  const sameName = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  // id cố định theo loại + tên gốc: hai máy chuyển đổi cùng dữ liệu ra cùng id
  const moneyCatId = (type, name) => "c" + hash(type + "|" + String(name).trim().toLowerCase());

  /** Tìm nhóm theo loại và tên (không phân biệt hoa thường). create: chưa có thì tạo */
  function moneyCat(S, type, name, create, now = 0) {
    S.moneyCats = S.moneyCats || [];
    let c = S.moneyCats.find(c => c.type === type && sameName(c.name, name));
    if (!c && create) {
      let id = moneyCatId(type, name);
      // Không dùng lại id đang có hoặc id đã bị xoá (nhóm đổi tên rồi tạo lại tên cũ, hoặc xoá rồi tạo lại)
      const taken = new Set([...S.moneyCats.map(x => x.id), ...((S.removed && S.removed.moneyCats) || []).map(t => t.id)]);
      while (taken.has(id)) id += "x";
      c = { id, type, name: String(name).trim(), updatedAt: now };
      S.moneyCats.push(c);
    }
    return c || null;
  }
  const isFallbackCat = c => !!c && sameName(c.name, FALLBACK_CAT[c.type]);
  const fallbackCat = (S, type, now) => moneyCat(S, type, FALLBACK_CAT[type], true, now);

  /** Đổi tên nhóm. Trả về lỗi (chuỗi) hoặc "" */
  function renameMoneyCat(S, id, name, now = Date.now()) {
    const c = (S.moneyCats || []).find(c => c.id === id);
    name = String(name || "").trim();
    if (!c) return "Không tìm thấy nhóm";
    if (!name) return "Tên nhóm không được trống";
    if (isFallbackCat(c) && !sameName(c.name, name)) return `Không đổi tên được nhóm "${c.name}"`;
    if (S.moneyCats.some(x => x !== c && x.type === c.type && sameName(x.name, name))) return `Đã có nhóm "${name}"`;
    c.name = name; c.updatedAt = now;
    return "";
  }

  /** Xoá nhóm: các khoản của nhóm chuyển sang nhóm dự phòng ("Khác" / "Thu nhập khác"). Trả về { moved, fallback } hoặc null */
  function removeMoneyCat(S, id, now = Date.now()) {
    const c = (S.moneyCats || []).find(c => c.id === id);
    if (!c || isFallbackCat(c)) return null;
    const fb = fallbackCat(S, c.type, now);
    const moved = [];
    for (const x of S.money || []) if (x.catId === id) { x.catId = fb.id; x.updatedAt = now; moved.push(x.id); }
    removeItem(S, "moneyCats", id, now);
    return { cat: c, moved, fallback: fb };
  }

  const emptyRemoved = () => Object.fromEntries(KINDS.map(k => [k, []]));

  /** Chuyển cài đặt riêng của máy từ `settings` sang `device`. Chạy nhiều lần vẫn ra cùng kết quả */
  function splitDevice(d) {
    d.settings = d.settings || {};
    d.device = d.device || {};
    for (const key of DEVICE_KEYS) {
      if (key in d.settings) { if (!(key in d.device)) d.device[key] = d.settings[key]; delete d.settings[key]; }
    }
    return d;
  }

  // Mỗi bước nâng dữ liệu từ phiên bản v lên v + 1
  const MIGRATIONS = {
    // 1 → 2: updatedAt, id cho phiên Pomodoro, giờ tick thói quen, tách cài đặt máy, dấu đã xoá
    1(d) {
      for (const k of KINDS) d[k] = Array.isArray(d[k]) ? d[k] : [];
      // Giá trị cố định (không dùng giờ hiện tại) để hai máy chuyển đổi cùng dữ liệu ra cùng kết quả
      for (const k of ["tasks", "habits", "goals", "money"]) {
        for (const x of d[k]) if (x.updatedAt == null) x.updatedAt = x.createdAt || x.doneAt || 0;
      }
      for (const n of d.notes) if (n.updatedAt == null) n.updatedAt = n.createdAt || 0;
      for (const h of d.habits) { h.log = h.log || {}; h.logAt = h.logAt || {}; }
      d.focus = d.focus || {};
      d.focus.sessions = Array.isArray(d.focus.sessions) ? d.focus.sessions : [];
      d.focus.sessions.forEach((s, i) => {
        if (!s.id) s.id = "f" + hash([i, s.date, s.time, s.minutes, s.taskId || ""].join("|"));
      });
      splitDevice(d);
      d.removed = Object.assign(emptyRemoved(), d.removed || {});
    },
    // 2 → 3: nhóm thu chi có id, tách nhóm Thu và nhóm Chi; khoản thu chi trỏ tới nhóm bằng catId
    2(d) {
      d.money = Array.isArray(d.money) ? d.money : [];
      d.moneyCats = Array.isArray(d.moneyCats) ? d.moneyCats : [];
      for (const type of ["out", "in"]) DEFAULT_MONEY_CATS[type].forEach(name => moneyCat(d, type, name, true));
      for (const x of d.money) {
        const type = x.type === "in" ? "in" : "out";
        if (!x.catId) x.catId = moneyCat(d, type, x.cat || FALLBACK_CAT[type], true).id;
        delete x.cat;
      }
      d.removed = Object.assign(emptyRemoved(), d.removed || {});
    },
    // 3 → 4: học tập kiểu nhiệm vụ: môn (courses) → nhiệm vụ (quests) → buổi học (sessions)
    3(d) {
      for (const k of ["courses", "quests", "sessions"]) d[k] = Array.isArray(d[k]) ? d[k] : [];
      d.removed = Object.assign(emptyRemoved(), d.removed || {});
    },
  };

  /** Nâng dữ liệu lên SCHEMA_VERSION. Sửa trực tiếp trên `data`.
   *  Trả về { data, from, to, changed, newer } — newer: dữ liệu do bản app mới hơn ghi, giữ nguyên */
  function migrate(data) {
    const from = Number(data.schemaVersion) || 1;
    if (from > SCHEMA_VERSION) return { data, from, to: from, changed: false, newer: true };
    let v = from;
    while (v < SCHEMA_VERSION) {
      const step = MIGRATIONS[v];
      if (!step) throw new Error(`Thiếu bước chuyển đổi dữ liệu từ phiên bản ${v}`);
      step(data);
      v++;
    }
    data.schemaVersion = SCHEMA_VERSION;
    return { data, from, to: v, changed: from !== v, newer: false };
  }

  // ---------- Sửa, xoá, hoàn tác ----------
  function touch(item, now = Date.now()) { if (item) item.updatedAt = now; return item; }

  /** Xoá mục `id` khỏi S[kind] và ghi dấu đã xoá. Trả về { item, index } để hoàn tác, hoặc null */
  function removeItem(S, kind, id, now = Date.now()) {
    const list = S[kind] || [];
    const index = list.findIndex(x => x.id === id);
    if (index < 0) return null;
    const [item] = list.splice(index, 1);
    S.removed = S.removed || emptyRemoved();
    const tombs = (S.removed[kind] = (S.removed[kind] || []).filter(t => t.id !== id));
    tombs.push({ id, deletedAt: now });
    return { item, index };
  }

  /** Hoàn tác removeItem: bỏ dấu đã xoá, đưa mục về đúng chỗ cũ */
  function restoreItem(S, kind, item, index, now = Date.now()) {
    if (S.removed && S.removed[kind]) S.removed[kind] = S.removed[kind].filter(t => t.id !== item.id);
    const list = S[kind] = S[kind] || [];
    if (!list.some(x => x.id === item.id)) list.splice(Math.min(index == null ? list.length : index, list.length), 0, item);
    delete item.deletedAt;
    return touch(item, now);
  }

  /** Bỏ các dấu đã xoá quá `days` ngày */
  function pruneRemoved(S, now = Date.now(), days = KEEP_REMOVED_DAYS) {
    if (!S.removed) return 0;
    const limit = now - days * 864e5;
    let n = 0;
    for (const k of Object.keys(S.removed)) {
      const before = S.removed[k].length;
      S.removed[k] = S.removed[k].filter(t => t.deletedAt >= limit);
      n += before - S.removed[k].length;
    }
    return n;
  }

  // ---------- Sao lưu ra file / khôi phục ----------
  const SECRET_ACCOUNT_KEYS = ["accessToken", "refreshToken", "expiresAt", "idToken"];

  /** Bản sao để xuất file: không có token Google và client secret */
  function forExport(S) {
    const d = clone(S);
    if (d.google) {
      delete d.google.clientSecret;
      d.google.accounts = (d.google.accounts || []).map(a => {
        for (const k of SECRET_ACCOUNT_KEYS) delete a[k];
        return a;
      });
    }
    return d;
  }

  /** Dữ liệu sau khi khôi phục từ file: lấy nội dung của file, giữ tài khoản Google,
   *  lịch Google đã tải và cài đặt riêng của máy đang dùng */
  function forImport(current, incoming) {
    if (!incoming || typeof incoming !== "object" || !Array.isArray(incoming.tasks) || !Array.isArray(incoming.notes))
      throw new Error("File không đúng định dạng Wind Planner");
    const r = migrate(clone(incoming));
    if (r.newer) throw new Error("File được tạo bởi bản Wind Planner mới hơn. Hãy cập nhật app rồi thử lại.");
    const d = r.data;
    for (const k of ["google", "gEvents", "gPostponed", "notified", "device"]) {
      if (current && current[k] !== undefined) d[k] = clone(current[k]);
      else delete d[k];
    }
    return d;
  }

  // ---------- Màu nền ----------
  // 12 màu có sẵn. Chỉ lấy sắc độ của màu gốc; độ sáng do app đặt theo giao diện sáng/tối nên chữ luôn dễ đọc.
  const BG_PRESETS = [
    ["co", "Cỏ (mặc định)", "#7dba80"], ["tho", "Thổ", "#c8a27a"], ["cat", "Cát vàng", "#d6b45a"], ["datnung", "Đất nung", "#c46d4e"], ["dao", "Hồng đào", "#e39a7c"],
    ["anhdao", "Anh đào", "#e08aa3"], ["oaihuong", "Oải hương", "#9b8ac9"], ["bien", "Xanh biển", "#4f86b5"], ["troi", "Xanh trời", "#79b4d8"],
    ["bacha", "Bạc hà", "#6fbfa6"], ["reu", "Rêu", "#8a9a5b"], ["tro", "Xám tro", "#9a958f"], ["than", "Than chì", "#5d6670"],
  ];
  const BG_DEFAULT = "co";
  const HEX_RE = /^#[0-9a-f]{6}$/i;

  function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (!d) return [0, 0, l * 100];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, s * 100, l * 100];
  }
  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return "#" + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, "0")).join("");
  }
  /** settings.bg ("co", khoá màu có sẵn, hoặc "#rrggbb") → màu gốc hex, hoặc null nếu không hợp lệ */
  function bgBase(bg) {
    if (bg == null || bg === "") bg = BG_DEFAULT;
    const p = BG_PRESETS.find(x => x[0] === bg);
    if (p) return p[2];
    return HEX_RE.test(bg) ? bg.toLowerCase() : null;
  }
  /** Biến CSS cho nền: --bg và màu rừng cây. null = dùng màu mặc định trong styles.css (nền Cỏ) */
  function bgVars(bg, dark) {
    if (bg == null || bg === "" || bg === BG_DEFAULT) return null;
    const base = bgBase(bg);
    if (!base) return null;
    const [h, s0] = hexToHsl(base);
    const s = Math.min(s0, 60);
    return dark
      ? { "--bg": hslToHex(h, Math.min(s, 22), 9), "--tree-far": hslToHex(h, Math.min(s, 24), 13), "--tree-near": hslToHex(h, Math.min(s, 24), 15), "--sun": hslToHex(h, Math.min(s, 30), 22) }
      : { "--bg": hslToHex(h, s * 0.45, 96), "--tree-far": hslToHex(h, s * 0.5, 89), "--tree-near": hslToHex(h, s * 0.5, 85), "--sun": hslToHex(h, s * 0.8, 84) };
  }

  // ---------- Học tập: xếp lịch buổi học ----------
  const STUDY_DEFAULT = { days: [1, 3, 5], perDay: 1, time: "20:00", minutes: 50, toPlan: true, maxActive: 2 };
  const ymdOf = dt => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  const dateOf = ds => { const [y, m, d] = ds.split("-").map(Number); return new Date(y, m - 1, d); };
  const plusDays = (ds, n) => { const dt = dateOf(ds); dt.setDate(dt.getDate() + n); return ymdOf(dt); };
  const hmAdd = (hm, min) => { const [h, m] = hm.split(":").map(Number); const v = Math.min(h * 60 + m + min, 23 * 60 + 59); return `${pad2(Math.floor(v / 60))}:${pad2(v % 60)}`; };

  /** Thứ tự buổi học trong một môn: theo thứ tự nhiệm vụ, rồi thứ tự buổi */
  function courseSessions(course, quests, sessions) {
    const qOrder = new Map(quests.filter(q => q.courseId === course.id).map(q => [q.id, q.order || 0]));
    return sessions.filter(s => s.courseId === course.id)
      .sort((a, b) => (qOrder.get(a.questId) ?? -1) - (qOrder.get(b.questId) ?? -1) || (a.order || 0) - (b.order || 0));
  }

  /** Xếp ngày cho các buổi chưa xong, bắt đầu từ `today`.
   *  - Chỉ xếp vào các thứ trong study.days (0 = Chủ nhật … 6 = Thứ bảy), mỗi ngày tối đa study.perDay buổi
   *  - Môn ưu tiên cao (priority nhỏ) trước; tối đa study.maxActive môn học xen kẽ, môn xong thì môn chờ tiếp theo vào
   *  - Buổi đã xong và buổi tự dời tay (pin, từ hôm nay trở đi) giữ ngày và chiếm chỗ; buổi "hold" (chưa xếp lịch) và môn tạm dừng không xếp
   *  - Buổi có ngày cố định (fixed, lấy từ wind-interview) luôn giữ ngày đó, kể cả khi đã qua
   *  - Buổi lỡ (ngày đã qua, chưa xong) được xếp lại từ hôm nay, kéo các buổi sau lùi theo
   *  Trả về { dates: {id: ngày|null}, times: {id: "HH:MM"}, state: {courseId: "active"|"waiting"|"paused"|"done"|"empty"} } */
  function scheduleStudy({ courses = [], quests = [], sessions = [], study = {}, today, horizon = 366 }) {
    const st = Object.assign({}, STUDY_DEFAULT, study);
    const days = new Set((st.days || []).map(Number));
    const perDay = Math.max(0, Math.min(6, Number(st.perDay) || 0));
    const dates = {}, times = {}, state = {}, used = {};
    const slotTime = i => hmAdd(st.time || "20:00", i * ((Number(st.minutes) || 50) + 10));
    const take = d => { used[d] = (used[d] || 0) + 1; return used[d] - 1; };
    // Buổi đã xong / tự dời: giữ ngày, chiếm chỗ trong ngày đó
    for (const s of sessions) {
      if (s.done) { dates[s.id] = s.date || null; if (s.date && s.date >= today) take(s.date); }
      else if (s.fixed) { if (!s.hold) { dates[s.id] = s.fixed; take(s.fixed); times[s.id] = s.pinTime || s.fixedTime || slotTime(s.slot || 0); } }
      else if (s.pin && s.pin >= today && !s.hold) { dates[s.id] = s.pin; const i = take(s.pin); times[s.id] = s.pinTime || slotTime(i); }
    }
    const order = courses.slice().sort((a, b) => (a.priority || 2) - (b.priority || 2) || (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0));
    const queues = [];
    for (const c of order) {
      const list = courseSessions(c, quests, sessions);
      const queue = list.filter(s => !s.done && !s.hold && !s.fixed && !(s.pin && s.pin >= today));
      list.filter(s => !s.done && !(s.id in dates)).forEach(s => { dates[s.id] = null; });
      if (!list.length) state[c.id] = "empty";
      else if (list.every(s => s.done)) state[c.id] = "done";
      else if (c.paused) state[c.id] = "paused";
      else if (!queue.length) state[c.id] = "active"; // còn buổi nhưng đã được tự dời hoặc chưa xếp lịch
      else { state[c.id] = "waiting"; queues.push({ c, queue }); }
    }
    if (!days.size || !perDay) return { dates, times, state };
    const maxActive = Math.max(1, Number(st.maxActive) || 2);
    const active = queues.splice(0, maxActive);
    active.forEach(a => { state[a.c.id] = "active"; });
    let rot = 0;
    for (let i = 0, d = today; i < horizon && active.length; i++, d = plusDays(d, 1)) {
      if (!days.has(dateOf(d).getDay())) continue;
      while ((used[d] || 0) < perDay && active.length) {
        const k = rot % active.length, a = active[k];
        const s = a.queue.shift();
        dates[s.id] = d; times[s.id] = slotTime(take(d));
        rot++;
        if (!a.queue.length) {
          active.splice(k, 1); rot = active.length ? k % active.length : 0;
          const next = queues.shift();
          if (next) active.push(next); // trạng thái vẫn là "waiting": hôm nay môn này chưa học
        }
      }
    }
    return { dates, times, state };
  }

  // ---------- Đọc giờ gõ tay ----------
  // 9 · 09 · 930 · 0930 · 9:30 · 9.30 · 9h · 9h30 · 9 rưỡi · 3h chiều · 0 hoặc 24 (= 00:00) → "HH:MM"
  const DAY_PART = "sáng|trưa|chiều|tối|đêm|am|pm";
  const TIME_RE = new RegExp(`^(\\d{1,4})\\s*(?:(?:giờ|h|g|:|\\.)\\s*(\\d{1,2}|rưỡi)?(?:\\s*(?:phút|p|'))?|\\s(\\d{2}|rưỡi))?\\s*(${DAY_PART})?$`);
  /** Trả về "HH:MM", "" nếu để trống, null nếu không hiểu */
  function parseTime(input) {
    const t = String(input == null ? "" : input).toLowerCase().normalize("NFC").trim();
    if (!t) return "";
    const x = TIME_RE.exec(t);
    if (!x) return null;
    let h = x[1], m = x[2] || x[3] || "";
    if (h.length > 2) { if (m) return null; m = h.slice(-2); h = h.slice(0, -2); }
    h = Number(h); m = m === "rưỡi" ? 30 : m.length === 1 && Number(m) < 6 ? Number(m) * 10 : Number(m || 0);
    const part = x[4];
    if (part && h <= 12) {
      if (/sáng|am/.test(part)) h = h === 12 ? 0 : h;
      else if (part === "đêm") h = h === 12 ? 0 : h >= 6 ? h + 12 : h;
      else if (part === "trưa") h = h <= 3 ? h + 12 : h;
      else h = h === 12 ? 12 : h + 12;
    }
    if (h === 24 && m === 0) h = 0;
    return h < 24 && m < 60 ? `${pad2(h)}:${pad2(m)}` : null;
  }
  /** Giờ gõ ở đầu câu: "15h họp nhóm", "9:30-11h họp" → { time, endTime, title }; không có giờ thì trả nguyên câu.
   *  Phải có h, g hoặc dấu : để không nhầm với số trong tên ("3 quyển sách") */
  function splitTime(text) {
    const title = String(text || "").trim();
    const one = `\\d{1,2}\\s?(?:h|g|giờ|:)(?:\\d{1,2})?(?:\\s?(?:${DAY_PART})(?=\\s|-|–))?`;
    const x = new RegExp(`^(${one})(?:\\s*(?:-|–|đến)\\s*(${one}))?\\s+(\\S.*)$`, "i").exec(title.normalize("NFC"));
    const a = x && parseTime(x[1]), b = x && x[2] ? parseTime(x[2]) : "";
    return a && b !== null ? { time: a, endTime: b, title: x[3] } : { time: "", endTime: "", title };
  }

  // ---------- Lịch học chung với wind-interview ----------
  // wind-interview ghi lich-hoc.json, Wind ghi lich-hoc-planner.json, cùng một folder; mỗi bên chỉ ghi file của mình.
  const IV_COURSE = "iv-course";

  /** Đọc và kiểm tra lich-hoc.json. Trả về { title, topics } hoặc null nếu không đúng định dạng */
  function parseInterview(text) {
    let o; try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || o.app !== "wind-interview" || o.loai !== "lich-hoc" || o.v !== 1 || !Array.isArray(o.topics)) return null;
    const seen = new Set();
    const topics = o.topics.filter(t => t && /^[\w-]{1,40}$/.test(t.k) && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && typeof t.name === "string" && t.total > 0 && !seen.has(t.k) && seen.add(t.k))
      .map(t => ({ k: t.k, date: t.date, name: t.name.trim(), n: Number(t.n) || 0, total: Number(t.total), p: Number(t.p) || 0, done: Number(t.n) >= Number(t.total) }));
    return topics.length ? { title: String(o.ten || "Ôn phỏng vấn"), topics } : null;
  }

  /** Gộp lịch của wind-interview vào S (sửa trực tiếp): 1 môn, mỗi ngày 1 nhiệm vụ, mỗi chủ đề 1 buổi có ngày cố định.
   *  - s.ivDone: trạng thái hai bên đã thống nhất lần trước; s.done khác đi nghĩa là vừa tick ở Wind -> ghi lệnh (ivCmd, ivAt)
   *  - Chỉ nhận trạng thái từ wind-interview khi bên đó đã xử lý lệnh mới nhất của Wind (p >= ivAt)
   *  - Mục đã xoá ở Wind thì không tạo lại
   *  Trả về { changed, ticks } — ticks: nội dung cho lich-hoc-planner.json */
  function applyInterview(S, iv, now = Date.now()) {
    const gone = (kind, id) => ((S.removed || {})[kind] || []).some(t => t.id === id);
    let changed = false;
    const ticks = {};
    if (gone("courses", IV_COURSE)) return { changed, ticks };
    const set = (x, v) => { if (Object.keys(v).some(k => x[k] !== v[k])) { Object.assign(x, v); touch(x, now); changed = true; } };
    const add = (kind, x) => { S[kind].push(Object.assign(x, { createdAt: now, updatedAt: now })); changed = true; return x; };
    if (!S.courses.some(c => c.id === IV_COURSE)) add("courses", { id: IV_COURSE, title: iv.title, desc: "Lịch lấy từ wind-interview", priority: 1, paused: false, order: 0 });
    const perDay = {};
    for (const w of iv.topics) {
      const slot = perDay[w.date] = (perDay[w.date] ?? -1) + 1;
      const qid = "iv-q-" + w.date, sid = "iv-s-" + w.k;
      if (gone("sessions", sid) || gone("quests", qid)) continue;
      const day = "Ngày " + w.date.slice(8) + "/" + w.date.slice(5, 7);
      if (!S.quests.some(q => q.id === qid)) add("quests", { id: qid, courseId: IV_COURSE, title: day, evidence: "", order: Number(w.date.replace(/-/g, "")) });
      const plan = { questId: qid, what: w.name, order: slot, slot, fixed: w.date, fixedTime: /^Sáng/.test(w.name) ? "08:00" : /^Chiều/.test(w.name) ? "14:00" : "" };
      let s = S.sessions.find(x => x.id === sid);
      if (!s) {
        s = add("sessions", Object.assign({ id: sid, courseId: IV_COURSE, done: w.done, doneAt: w.done ? now : null, date: w.date, time: "", pin: null, pinTime: "", hold: false, taskId: null, link: null,
          ivDone: w.done, ivAt: 0, ivCmd: false, ivPrev: 0 }, plan));
        continue;
      }
      set(s, plan);
      if (!!s.done !== s.ivDone) set(s, { ivDone: !!s.done, ivCmd: !!s.done, ivPrev: s.done ? 0 : (s.ivCmd ? s.ivAt : 0), ivAt: Math.max(now, (s.ivAt || 0) + 1) });
      if (w.p >= (s.ivAt || 0) && w.done !== !!s.done) set(s, { done: w.done, ivDone: w.done, doneAt: w.done ? now : null, date: w.date, hold: w.done ? false : !!s.hold });
      if (s.ivAt) ticks[w.k] = { done: s.ivCmd, at: s.ivAt, prev: s.ivPrev || 0 };
    }
    // Lịch vừa được dời: bỏ các ngày cũ không còn buổi nào
    const used = new Set(S.sessions.map(s => s.questId));
    const left = S.quests.filter(q => !q.id.startsWith("iv-q-") || used.has(q.id));
    if (left.length !== S.quests.length) { S.quests = left; changed = true; }
    return { changed, ticks };
  }

  /** Dán danh sách để tạo nhanh. Dòng thường = nhiệm vụ; dòng bắt đầu bằng "-", "*", "+" hoặc thụt lề = buổi học của nhiệm vụ phía trên.
   *  Bỏ số thứ tự đầu dòng ("1.", "2)"). Nhiệm vụ không có buổi nào thì được 1 buổi cùng tên. */
  function parseOutline(text) {
    const quests = [];
    for (const raw of String(text || "").split(/\r?\n/)) {
      if (!raw.trim()) continue;
      const isSub = /^\s+/.test(raw) || /^\s*[-*+•]\s+/.test(raw);
      const title = raw.trim().replace(/^[-*+•]\s+/, "").replace(/^\d+[.)]\s+/, "").trim();
      if (!title) continue;
      if (isSub && quests.length) quests[quests.length - 1].sessions.push(title);
      else quests.push({ title, sessions: [] });
    }
    quests.forEach(q => { if (!q.sessions.length) q.sessions.push(q.title); });
    return quests;
  }

  // ---------- Đồng bộ qua Google Drive: gộp dữ liệu nhiều máy ----------
  // Chỉ ở máy này: tài khoản và token Google, cài đặt riêng của máy, lịch Google đã tải, việc đã nhắc
  const LOCAL_ONLY = ["google", "device", "notified", "gEvents", "gPostponed"];
  const TASK_LOCAL = ["gDirty"];
  // Liên kết với sự kiện Google: giữ lại kể cả khi bản kia thắng nhưng chưa có liên kết
  const TASK_GOOGLE = ["gEventId", "gEmail", "gCalId", "gUpdated", "gTaskId", "gTaskUpdated"];
  const MERGE_LISTS = KINDS;

  /** Bản đưa lên Drive: bỏ mọi thứ chỉ thuộc về máy này (G6) */
  function forDrive(S, now = Date.now()) {
    const d = clone(S);
    for (const k of LOCAL_ONLY) delete d[k];
    for (const t of d.tasks || []) for (const k of TASK_LOCAL) delete t[k];
    for (const x of d.sessions || []) { delete x.taskId; delete x.link; } // mỗi máy tự nối buổi học với việc
    if (d.settings) delete d.settings.aiKey;
    d.savedAt = now;
    return d;
  }

  const contentKey = (kind, x) => {
    const c = Object.assign({}, x);
    delete c.updatedAt;
    if (kind === "tasks") for (const k of TASK_GOOGLE.concat(TASK_LOCAL)) delete c[k];
    if (kind === "sessions") { delete c.date; delete c.time; delete c.taskId; delete c.link; } // tự tính lại ở mỗi máy
    return JSON.stringify(c, Object.keys(c).sort());
  };
  // Hai bản cùng giờ sửa: chọn theo nội dung để hai máy chọn giống nhau
  const pickRemote = (l, r) => (r.updatedAt || 0) !== (l.updatedAt || 0) ? (r.updatedAt || 0) > (l.updatedAt || 0) : hash(JSON.stringify(r)) > hash(JSON.stringify(l));

  /** Thói quen: tên và biểu tượng theo bản sửa sau; từng ngày đã tick theo giờ tick (logAt) muộn hơn */
  function mergeHabit(l, r) {
    const base = clone(pickRemote(l, r) ? r : l);
    const log = {}, logAt = {};
    const days = new Set([...Object.keys(l.log || {}), ...Object.keys(l.logAt || {}), ...Object.keys(r.log || {}), ...Object.keys(r.logAt || {})]);
    for (const d of days) {
      const la = (l.logAt || {})[d] || 0, ra = (r.logAt || {})[d] || 0;
      const src = ra > la ? r : ra < la ? l : ((r.log || {})[d] ? r : l); // cùng giờ: giữ bản đã tick
      const at = Math.max(la, ra);
      if (at) logAt[d] = at;
      if ((src.log || {})[d]) log[d] = src.log[d];
    }
    base.log = log; base.logAt = logAt;
    return base;
  }

  /** Gộp dữ liệu từ máy khác (`remote`, đã qua forDrive) vào dữ liệu máy này (`local`). Không sửa hai tham số.
   *  - Mỗi mục so theo id: bản có updatedAt muộn hơn thắng; thói quen gộp theo từng ngày
   *  - Dấu đã xoá gộp lại; mục bị xoá sau lần sửa cuối thì bỏ, mục được sửa sau khi xoá thì giữ
   *  - Bản thua có nội dung khác được trả về trong `lost` để app giữ lại (sao lưu); ghi chú bị sửa ở cả hai máy
   *    sau lần đồng bộ trước (`since`) thì thêm một bản sao "(bản bị ghi đè)"
   *  Trả về { data, changed, lost, conflicts, newer } */
  function mergeData(local, remote, { since = 0 } = {}) {
    const rv = Number(remote && remote.schemaVersion) || 1;
    if (rv > SCHEMA_VERSION) return { data: local, changed: false, lost: [], conflicts: 0, newer: true };
    const R = migrate(clone(remote)).data;
    const out = clone(local);
    const lost = [];
    let changed = false, conflicts = 0;

    // Dấu đã xoá: hợp lại, lấy giờ xoá muộn nhất
    out.removed = out.removed || {};
    for (const k of MERGE_LISTS) {
      const m = new Map((out.removed[k] || []).map(t => [t.id, t.deletedAt]));
      for (const t of (R.removed || {})[k] || []) {
        if (!m.has(t.id) || t.deletedAt > m.get(t.id)) m.set(t.id, t.deletedAt);
      }
      out.removed[k] = [...m].map(([id, deletedAt]) => ({ id, deletedAt }));
    }

    for (const k of MERGE_LISTS) {
      const list = (out[k] = Array.isArray(out[k]) ? out[k] : []);
      const at = new Map(list.map((x, i) => [x.id, i]));
      for (const r of R[k] || []) {
        if (!at.has(r.id)) { at.set(r.id, list.length); list.push(clone(r)); changed = true; continue; }
        const i = at.get(r.id), l = list[i];
        let win;
        if (k === "habits") win = mergeHabit(l, r);
        else {
          if (contentKey(k, l) === contentKey(k, r)) {
            // Cùng nội dung: chỉ nhận liên kết Google còn thiếu
            if (k === "tasks") for (const f of TASK_GOOGLE) if (!l[f] && r[f]) { l[f] = r[f]; changed = true; }
            continue;
          }
          const useR = pickRemote(l, r), w = useR ? r : l, lose = useR ? l : r;
          win = clone(w);
          if (k === "tasks") { for (const f of TASK_GOOGLE) if (!win[f] && lose[f]) win[f] = lose[f]; if (!useR) TASK_LOCAL.forEach(f => { if (l[f] != null) win[f] = l[f]; }); }
          if (k === "sessions") for (const f of ["date", "time", "taskId", "link"]) if (l[f] !== undefined) win[f] = l[f];
          lost.push({ kind: k, item: clone(lose) });
          if (k === "notes" && (l.updatedAt || 0) > since && (r.updatedAt || 0) > since) {
            const copy = Object.assign(clone(lose), { id: lose.id + "-c" + hash(JSON.stringify(lose)), title: (lose.title || "Ghi chú") + " (bản bị ghi đè)", pinned: false });
            if (!at.has(copy.id)) { at.set(copy.id, list.length); list.push(copy); conflicts++; }
          }
        }
        if (JSON.stringify(win) !== JSON.stringify(l)) { list[i] = win; changed = true; }
      }
      // Bỏ mục đã bị xoá sau lần sửa cuối; bỏ dấu xoá của mục được sửa sau khi xoá
      const tomb = new Map(out.removed[k].map(t => [t.id, t.deletedAt]));
      const keep = list.filter(x => !(tomb.has(x.id) && tomb.get(x.id) >= (x.updatedAt || 0)));
      if (keep.length !== list.length) changed = true;
      out[k] = keep;
      const alive = new Set(keep.map(x => x.id));
      out.removed[k] = out.removed[k].filter(t => !alive.has(t.id));
      const tk = l => JSON.stringify((l || []).map(t => t.id + ":" + t.deletedAt).sort());
      if (tk(out.removed[k]) !== tk((local.removed || {})[k])) changed = true;
    }

    // Phiên Pomodoro: chỉ thêm, không sửa
    out.focus = out.focus || { sessions: [] };
    const fs = new Set(out.focus.sessions.map(s => s.id));
    for (const s of ((R.focus || {}).sessions || [])) if (!fs.has(s.id)) { out.focus.sessions.push(clone(s)); fs.add(s.id); changed = true; }

    // Cài đặt chung: lấy bản đổi sau
    if ((R.settingsAt || 0) > (out.settingsAt || 0) && R.settings) {
      if (JSON.stringify(R.settings) !== JSON.stringify(out.settings)) changed = true;
      out.settings = clone(R.settings); out.settingsAt = R.settingsAt;
    }
    return { data: out, changed, lost, conflicts, newer: false };
  }

  /** ID sự kiện Google sinh từ ID việc (G7): Google chỉ nhận a-v và 0-9, dài 5–1024 → mã hoá hex */
  function gEventIdFor(taskId) {
    let hex = "";
    for (const b of new TextEncoder().encode("wind" + taskId)) hex += b.toString(16).padStart(2, "0");
    return hex.slice(0, 1024);
  }

  // ---------- Sự kiện Google thành việc ----------
  /** Chỉ chuyển sự kiện sửa được và gọn trong một ngày (việc chỉ có một ngày).
   *  Lịch chỉ xem, sự kiện nhiều ngày hoặc qua đêm, sinh nhật, sự kiện từ Gmail… vẫn là sự kiện.
   *  `e` là sự kiện đã qua mapEvent, `ev` là bản gốc của Google */
  function eventImportable(e, ev) {
    if (!e.canEdit) return false;
    if (ev.eventType && ev.eventType !== "default") return false;
    // Lần lặp của một việc lặp lại do Wind ở máy khác tạo: chờ việc gốc đồng bộ qua Drive
    if (ev.recurringEventId && ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.windTaskId) return false;
    return e.allDay ? e.endDate === plusDays(e.date, 1) : e.endDate === e.date;
  }
  /** Việc tạo từ sự kiện Google. Id cố định theo sự kiện để hai máy không tạo trùng;
   *  updatedAt theo giờ sửa trên Google để dấu đã xoá mới hơn vẫn thắng */
  function importedTask(e, ev, today) {
    const wid = ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.windTaskId;
    const at = Date.parse(ev.updated) || 0;
    return { kind: "event", id: wid || "gi-" + e.evId, title: e.title, note: e.note, date: e.date, time: e.time, endTime: e.allDay ? "" : e.endTime,
      repeat: "none", star: false, done: e.done, doneAt: e.done ? at : null, doneDates: [], skipDates: [], cat: isStudyTitle(e.title) ? "study" : "work", createdAt: at, updatedAt: at,
      gEventId: e.evId, gEmail: e.email, gCalId: e.calId, gUpdated: ev.updated, gImported: today, gDirty: false };
  }

  // ---------- Chỉ đồng bộ lịch học ----------
  const HOC = /📚|\[học|(?<!\p{L})(?:học(?!\s+(?:phí|sinh|bạ|bổng))|ôn\s+(?:tập|thi|luyện|bài|phỏng vấn|java)|tổng ôn|luyện thi|phỏng vấn thử)(?!\p{L})/iu;
  /** Tên cho thấy đây là buổi học: "📚 …", "[Học AI] …", "Học tiếng Anh", "Ôn phỏng vấn" */
  const isStudyTitle = s => HOC.test(String(s || "").normalize("NFC"));
  /** Việc học: buổi học của Wind, việc có loại Học tập, hoặc tên là buổi học */
  const isStudyTask = t => !!t.sessionId || t.cat === "study" || isStudyTitle(t.title);

  // ---------- Google Tasks ----------
  /** Việc đẩy lên Google Tasks: tạo ngoài Dòng thời gian, không lặp (Tasks API không có lặp), không phải buổi học */
  const wantsGTask = t => t.kind === "task" && (t.repeat || "none") === "none" && !t.sessionId && !t.gImported;
  /** Tasks API chỉ lưu ngày hạn; giờ vẫn giữ trong Wind */
  function gTaskBody(t) {
    return { title: t.title, notes: t.note || "", due: t.date + "T00:00:00.000Z", status: t.done ? "completed" : "needsAction", ...(t.done ? {} : { completed: null }) };
  }
  /** Cập nhật việc theo bản trên Google Tasks. Trả về true nếu nội dung đổi */
  function applyGTask(r, t) {
    const look = () => JSON.stringify([t.title, t.note || "", t.date, !!t.done]);
    const old = look();
    t.title = r.title || t.title; t.note = r.notes || "";
    if (r.due) t.date = r.due.slice(0, 10);
    t.done = r.status === "completed"; t.doneAt = t.done ? (t.doneAt || Date.parse(r.completed) || Date.now()) : null;
    t.gTaskUpdated = r.updated;
    return look() !== old;
  }

  // ---------- CSV thu chi ----------
  const CSV_HEADER = ["Ngày", "Loại", "Số tiền", "Nhóm", "Ghi chú"];
  const pad2 = n => String(n).padStart(2, "0");
  const vnDate = ymd => { const [y, m, d] = ymd.split("-"); return `${d}/${m}/${y}`; };

  function csvCell(v) {
    const s = String(v == null ? "" : v);
    return /[",;\t\r\n]/.test(s) || /^\s|\s$/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  /** Bảng → chữ CSV: UTF-8 có BOM (Excel đọc đúng dấu tiếng Việt), xuống dòng CRLF */
  function toCSV(rows, sep = ",") {
    return "\uFEFF" + rows.map(r => r.map(csvCell).join(sep)).join("\r\n") + "\r\n";
  }
  /** Chữ CSV → bảng. Tự nhận dấu phân cách , ; hoặc tab; hiểu ngoặc kép, "" và xuống dòng trong ô */
  function parseCSV(text) {
    text = String(text || "").replace(/^\uFEFF/, "");
    const firstLine = text.split(/\r?\n/).find(l => l.trim()) || "";
    const count = ch => { let n = 0, q = false; for (const c of firstLine) { if (c === '"') q = !q; else if (c === ch && !q) n++; } return n; };
    const sep = [",", ";", "\t"].map(ch => [ch, count(ch)]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"' && cell === "") q = true;
      else if (c === sep) { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return { sep, rows: rows.filter(r => r.some(c => c.trim() !== "")) };
  }

  /** 15/12/2026 · 15-12-2026 · 15.12.2026 · 2026-12-15 (có thể kèm giờ phía sau) → "2026-12-15" hoặc null */
  function parseDate(s) {
    s = String(s || "").trim().split(/\s+/)[0];
    let y, m, d, r;
    if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) [, y, m, d] = r;
    else if ((r = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s))) [, d, m, y] = r;
    else return null;
    const dt = new Date(+y, +m - 1, +d);
    if (dt.getFullYear() !== +y || dt.getMonth() !== +m - 1 || dt.getDate() !== +d) return null;
    return `${y}-${pad2(m)}-${pad2(d)}`;
  }

  const fold = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]/g, "");
  const COLS = {
    date: ["ngay", "date", "ngaythang", "thoigian"],
    type: ["loai", "type", "thuchi", "kieu"],
    amount: ["sotien", "tien", "amount", "sotienvnd", "sotiend", "giatri"],
    cat: ["nhom", "danhmuc", "category", "hangmuc"],
    note: ["ghichu", "note", "mota", "description", "noidung"],
  };
  function parseType(s) {
    const f = fold(s);
    if (["thu", "in", "income", "thunhap"].includes(f)) return "in";
    if (["chi", "out", "expense", "chitieu"].includes(f)) return "out";
    return null;
  }
  const noteKey = s => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  const dupKey = x => [x.date, x.type, x.amount, noteKey(x.note)].join("|");

  /** Xem trước khi nhập CSV. Trả về { rows: [{ line, item?, error?, dup }], newCats, header } — không sửa S */
  function previewMoneyCSV(S, text) {
    const { rows } = parseCSV(text);
    if (!rows.length) return { rows: [], newCats: [], header: false };
    // Có dòng tiêu đề thì tìm cột theo tên; không có thì dùng thứ tự Ngày, Loại, Số tiền, Nhóm, Ghi chú
    const head = rows[0].map(fold);
    const idx = {};
    for (const [k, names] of Object.entries(COLS)) idx[k] = head.findIndex(h => names.includes(h));
    const header = idx.date >= 0 || idx.amount >= 0;
    if (!header) Object.assign(idx, { date: 0, type: 1, amount: 2, cat: 3, note: 4 });
    const existing = new Set((S.money || []).map(dupKey));
    const newCats = new Map();
    const out = [];
    rows.slice(header ? 1 : 0).forEach((r, i) => {
      const line = i + (header ? 2 : 1);
      const get = k => idx[k] >= 0 ? String(r[idx[k]] == null ? "" : r[idx[k]]).trim() : "";
      if (header && (idx.date < 0 || idx.amount < 0)) return out.push({ line, error: "File thiếu cột Ngày hoặc Số tiền" });
      const date = parseDate(get("date"));
      if (!date) return out.push({ line, error: `Ngày không hợp lệ: "${get("date")}"` });
      let raw = get("amount"), sign = "";
      if (/^[-+−]/.test(raw)) { sign = raw[0] === "+" ? "+" : "-"; raw = raw.slice(1); }
      const amount = parseMoney(raw);
      if (!amount) return out.push({ line, error: `Số tiền không hợp lệ: "${get("amount")}"` });
      let type = get("type") ? parseType(get("type")) : sign === "+" ? "in" : "out";
      if (!type) return out.push({ line, error: `Loại phải là Thu hoặc Chi: "${get("type")}"` });
      const catName = get("cat") || FALLBACK_CAT[type];
      if (!moneyCat(S, type, catName, false)) newCats.set(type + "|" + catName.toLowerCase(), { type, name: catName });
      const item = { date, type, amount, catName, note: get("note") };
      out.push({ line, item, dup: existing.has(dupKey(item)) });
    });
    return { rows: out, newCats: [...newCats.values()], header };
  }

  /** Thêm các dòng đã chọn (chỉ thêm, không ghi đè). Mọi khoản mang importId để hoàn tác cả lần nhập */
  function applyMoneyImport(S, items, importId, now = Date.now(), uid) {
    S.money = S.money || [];
    const made = [];
    items.forEach((it, i) => {
      const cat = moneyCat(S, it.type, it.catName, true, now);
      const x = { id: uid ? uid() : `${importId}-${i}`, type: it.type, amount: it.amount, catId: cat.id, note: it.note || "", date: it.date, createdAt: now, updatedAt: now, importId };
      S.money.push(x); made.push(x);
    });
    return made;
  }
  /** Hoàn tác cả lần nhập: xoá (ghi dấu đã xoá) mọi khoản có importId này */
  function undoMoneyImport(S, importId, now = Date.now()) {
    const ids = (S.money || []).filter(x => x.importId === importId).map(x => x.id);
    ids.forEach(id => removeItem(S, "money", id, now));
    return ids.length;
  }

  /** Các dòng để xuất CSV (kèm tiêu đề), cũ trước mới sau */
  function moneyCSVRows(S, list) {
    const catName = id => ((S.moneyCats || []).find(c => c.id === id) || {}).name || "";
    return [CSV_HEADER, ...list.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0))
      .map(x => [vnDate(x.date), x.type === "in" ? "Thu" : "Chi", Math.round(x.amount), catName(x.catId), x.note || ""])];
  }
  const MONEY_CSV_SAMPLE = [CSV_HEADER, ["15/12/2026", "Chi", "45000", "Ăn uống", "Phở sáng"], ["15/12/2026", "Thu", "15.000.000", "Lương", "Lương tháng 12"]];

  // ---------- AI (Gemini): tạo việc từ một câu, chia nhỏ môn học ----------
  const AI_MODEL_DEFAULT = "gemini-2.5-flash";
  const AI_CATS = ["work", "study", "life"], AI_REPEAT = ["none", "daily", "weekly", "monthly"];
  // Schema rút gọn khớp với việc trong app (H1). Gemini nhận kiểu OpenAPI viết hoa.
  const AI_TASK_SCHEMA = {
    type: "OBJECT", required: ["tasks"],
    properties: {
      tasks: { type: "ARRAY", items: { type: "OBJECT", required: ["title"], properties: {
        title: { type: "STRING", description: "Tên việc ngắn gọn, không chứa ngày giờ" },
        date: { type: "STRING", description: "YYYY-MM-DD, rỗng nếu không nói ngày" },
        time: { type: "STRING", description: "HH:MM 24 giờ, rỗng nếu không nói giờ" },
        endTime: { type: "STRING", description: "HH:MM giờ kết thúc, rỗng nếu không nói" },
        cat: { type: "STRING", enum: AI_CATS },
        star: { type: "BOOLEAN", description: "true nếu người dùng nói quan trọng/gấp" },
        repeat: { type: "STRING", enum: AI_REPEAT },
        note: { type: "STRING" },
      } } },
    },
  };
  const AI_COURSE_SCHEMA = {
    type: "OBJECT", required: ["quests"],
    properties: { quests: { type: "ARRAY", items: { type: "OBJECT", required: ["title", "sessions"], properties: {
      title: { type: "STRING", description: "Nhiệm vụ: một phần kiến thức hoặc kết quả cụ thể" },
      sessions: { type: "ARRAY", items: { type: "STRING", description: "Việc làm trong một buổi học khoảng 45-60 phút" } },
    } } } },
  };
  const WD_VI = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

  /** Lời nhắc tạo việc (H2): kèm ngày giờ hiện tại, múi giờ và cách hiểu ngày tương đối */
  function aiTaskPrompt(text, now = new Date(), tz = "Asia/Ho_Chi_Minh") {
    const d = ymdOf(now), hm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    const week = [...Array(14)].map((_, i) => { const x = plusDays(d, i); return `${WD_VI[dateOf(x).getDay()]} ${x}`; }).join(", ");
    return [
      "Bạn chuyển câu tiếng Việt của người dùng thành danh sách việc cần làm cho app lập kế hoạch. Chỉ trả JSON đúng schema.",
      `Bây giờ: ${WD_VI[now.getDay()]} ${d} ${hm}, múi giờ ${tz}. 14 ngày tới: ${week}.`,
      "Quy tắc:",
      "- Một câu có thể có nhiều việc: tách thành nhiều phần tử.",
      "- \"mai\" = ngày mai, \"mốt\" = ngày kia, \"thứ 6\" = thứ sáu gần nhất từ hôm nay trở đi (nếu hôm nay là thứ sáu và giờ đã qua thì là tuần sau), \"thứ 6 tuần sau\" = thứ sáu của tuần sau.",
      "- \"sáng\" không nói giờ = 08:00, \"trưa\" = 12:00, \"chiều\" = 15:00, \"tối\" = 20:00. \"3h chiều\" = 15:00. Không nói giờ thì để rỗng.",
      "- \"mỗi ngày/hằng ngày\" = daily; \"mỗi thứ 2/hằng tuần\" = weekly với date là lần đầu tiên; \"hằng tháng/mỗi ngày 5\" = monthly. Việc lặp mà không nói ngày thì date là lần gần nhất từ hôm nay.",
      "- cat: work (công việc), study (học, ôn, đọc tài liệu, khoá học), life (gia đình, sức khoẻ, mua sắm, việc cá nhân).",
      "- title ngắn gọn, viết hoa chữ đầu, bỏ phần ngày giờ khỏi title. note chỉ chứa chi tiết thêm (địa điểm, người liên quan), không thì rỗng.",
      "Câu của người dùng:",
      String(text || "").slice(0, 2000),
    ].join("\n");
  }
  function aiCoursePrompt(title, detail) {
    return [
      "Bạn là người lập lộ trình học. Chia môn học sau thành các nhiệm vụ (mỗi nhiệm vụ là một phần kiến thức hoặc kết quả cụ thể), mỗi nhiệm vụ gồm các buổi học khoảng 45-60 phút.",
      "Mỗi buổi là một việc làm cụ thể bắt đầu bằng động từ (Đọc, Xem, Làm bài tập, Viết, Ôn…). Từ 3 đến 10 nhiệm vụ, mỗi nhiệm vụ 1 đến 6 buổi. Viết tiếng Việt. Chỉ trả JSON đúng schema.",
      `Môn học: ${String(title || "").slice(0, 200)}`,
      detail ? `Mục tiêu, trình độ, thời gian: ${String(detail).slice(0, 1000)}` : "",
    ].filter(Boolean).join("\n");
  }
  const validHM = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const normHM = s => { const m = /^(\d{1,2})[:hg](\d{2})?$/.exec(String(s || "").trim().toLowerCase()); if (!m) return ""; const v = `${pad2(m[1])}:${m[2] || "00"}`; return validHM(v) ? v : ""; };
  /** Kiểm tra và chuẩn hoá kết quả AI (H2). Trả về { tasks, dropped } — không bao giờ ném lỗi với dữ liệu lạ */
  function validateAiTasks(json, today) {
    let obj = json;
    if (typeof obj === "string") { try { obj = JSON.parse(obj.replace(/^```(?:json)?\s*|\s*```$/g, "")); } catch (e) { return { tasks: [], dropped: 0 }; } }
    const list = Array.isArray(obj) ? obj : obj && Array.isArray(obj.tasks) ? obj.tasks : [];
    const tasks = []; let dropped = 0;
    for (const x of list.slice(0, 20)) {
      const title = String((x && x.title) || "").trim().slice(0, 200);
      if (!title) { dropped++; continue; }
      let date = parseDate(x.date) || "";
      const time = normHM(x.time);
      let endTime = normHM(x.endTime);
      if (!time || endTime <= time) endTime = "";
      const repeat = AI_REPEAT.includes(x.repeat) ? x.repeat : "none";
      if (repeat !== "none" && !date) date = today;
      tasks.push({ title, date, time, endTime, cat: AI_CATS.includes(x.cat) ? x.cat : "work", star: x.star === true, repeat, note: String(x.note || "").trim().slice(0, 1000) });
    }
    return { tasks, dropped };
  }
  /** Kết quả chia nhỏ môn học → chữ dạng danh sách (dán vào ô "Nhiệm vụ và buổi học" để xem, sửa trước khi lưu) */
  function aiCourseToOutline(json) {
    let obj = json;
    if (typeof obj === "string") { try { obj = JSON.parse(obj); } catch (e) { return ""; } }
    const qs = obj && Array.isArray(obj.quests) ? obj.quests : [];
    return qs.slice(0, 30).map(q => {
      const t = String((q && q.title) || "").trim().replace(/^[-*+•]\s*/, "");
      if (!t) return "";
      const ss = (Array.isArray(q.sessions) ? q.sessions : []).map(s => String(s || "").trim().replace(/^[-*+•]\s*/, "")).filter(Boolean).slice(0, 12);
      return [t, ...ss.map(s => "- " + s)].join("\n");
    }).filter(Boolean).join("\n");
  }
  /** Lỗi từ máy chủ AI dùng chung (/api/parse-task) → câu báo dễ hiểu */
  function aiServerErrorText(status, code) {
    if (!status) return "Không kết nối được tới máy chủ AI. Kiểm tra mạng rồi thử lại.";
    if (status === 401) return "Phiên đăng nhập Google đã hết. Hãy đăng nhập lại ở trang Tài khoản.";
    if (code === "user_quota") return "Đã hết lượt AI miễn phí hôm nay. Mai dùng tiếp, hoặc thêm key Gemini riêng ở Cài đặt → AI.";
    if (code === "app_quota") return "Lượt AI chung của cả app hôm nay đã hết. Thử lại ngày mai, hoặc thêm key Gemini riêng ở Cài đặt → AI.";
    if (code === "rate" || status === 429) return "Gọi AI quá nhanh. Đợi ít giây rồi thử lại.";
    if (status === 503) return "Máy chủ AI chưa sẵn sàng. Hãy thêm key Gemini riêng ở Cài đặt → AI.";
    if (status === 400) return "Câu nhập không hợp lệ (trống hoặc quá dài).";
    return "Google Gemini đang bận. Thử lại sau ít phút.";
  }
  /** Lỗi gọi Gemini → câu báo dễ hiểu (H9) */
  function aiErrorText(status, message) {
    const m = String(message || "");
    if (!status) return "Không kết nối được tới Google Gemini. Kiểm tra mạng rồi thử lại.";
    if (status === 429) return /quota|exhaust/i.test(m) ? "Hết lượt dùng miễn phí của key này. Thử lại sau (lượt được cấp lại theo ngày hoặc theo phút)." : "Gọi AI quá nhanh. Đợi ít giây rồi thử lại.";
    if (status === 400 && /api key|API_KEY/i.test(m)) return "Key Gemini không đúng. Kiểm tra lại ở Cài đặt → AI.";
    if (status === 401 || status === 403) return "Key Gemini không dùng được (sai key hoặc chưa bật Gemini API).";
    if (status === 404) return "Không tìm thấy model AI. Kiểm tra tên model ở Cài đặt → AI.";
    if (status >= 500) return "Google Gemini đang bận. Thử lại sau ít phút.";
    return "AI báo lỗi: " + m.slice(0, 200);
  }

  return { isStudyTitle, isStudyTask, parseTime, splitTime, IV_COURSE, parseInterview, applyInterview, AI_MODEL_DEFAULT, AI_TASK_SCHEMA, AI_COURSE_SCHEMA, aiTaskPrompt, aiCoursePrompt, validateAiTasks, aiCourseToOutline, aiErrorText, aiServerErrorText, forDrive, mergeData, gEventIdFor, eventImportable, importedTask, wantsGTask, gTaskBody, applyGTask, LOCAL_ONLY, STUDY_DEFAULT, scheduleStudy, courseSessions, parseOutline, plusDays, BG_PRESETS, BG_DEFAULT, bgBase, bgVars, hexToHsl, hslToHex, DEFAULT_MONEY_CATS, FALLBACK_CAT, moneyCat, isFallbackCat, renameMoneyCat, removeMoneyCat,
    toCSV, parseCSV, parseDate, previewMoneyCSV, applyMoneyImport, undoMoneyImport, moneyCSVRows, MONEY_CSV_SAMPLE,
    parseMoney, SCHEMA_VERSION, KINDS, DEVICE_KEYS, KEEP_REMOVED_DAYS, migrate, splitDevice, touch, removeItem, restoreItem, pruneRemoved, forExport, forImport, hash };
});
