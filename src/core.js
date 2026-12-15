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
  const SCHEMA_VERSION = 2;
  // Các danh sách có id, updatedAt và dấu đã xoá
  const KINDS = ["tasks", "notes", "habits", "goals", "money"];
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

  return { parseMoney, SCHEMA_VERSION, KINDS, DEVICE_KEYS, KEEP_REMOVED_DAYS, migrate, splitDevice, touch, removeItem, restoreItem, pruneRemoved, forExport, forImport, hash };
});
