/* Wind Planner — kế hoạch, ghi chú, thói quen, học tập, tập trung, chi tiêu trong một app.
   Dữ liệu lưu trong localStorage (trong app Tauri: lưu trong thư mục dữ liệu của app). */
(() => {
  "use strict";

  // ---------- Tiện ích ----------
  const $ = (s, r = document) => r.querySelector(s);
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const vnDate = s => { const d = parse(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const WD = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const WD_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const REPEAT = { none: "Không lặp", daily: "Hằng ngày", weekly: "Hằng tuần", monthly: "Hằng tháng" };
  const CATS = { work: "Công việc", study: "Học tập", life: "Cuộc sống" };
  const money = n => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + " ₫";
  const isTauri = () => !!(window.__TAURI__ && window.__TAURI__.core);
  const invoke = (cmd, args) => window.__TAURI__.core.invoke(cmd, args);
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const TZ = (Intl.DateTimeFormat().resolvedOptions().timeZone) || "Asia/Ho_Chi_Minh";


  // Bộ icon SVG gọn nhẹ
  const svg = (d, fill = false) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    starOn: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', true),
    focus: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
    // Quả cà chua (Pomodoro) màu đỏ
    tomato: `<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="14" r="8" fill="#e5483b"/><ellipse cx="9" cy="11.5" rx="2" ry="1.2" fill="#fff" opacity=".35" transform="rotate(-30 9 11.5)"/><path d="M12 6.5l-1.6-2.3 1.6.9 1.6-.9zM12 6.5L8 5.6l2.6 2.2-3 1.4 4.4-.6 4.4.6-3-1.4L16 5.6z" fill="#3f9b4a"/><path d="M12 6.5V3.2" stroke="#3f9b4a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    later: svg('<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>'),
    trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', false),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    pin: svg('<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>'),
    task: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    loc: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    text: svg('<path d="M4 6h16M4 11h16M4 16h10"/>'),
    repeat: svg('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
    tag: svg('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
    bell: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
    ext: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  };

  // ---------- Lưu trữ ----------
  const Core = window.WindCore; // core.js: đọc tiền, chuyển đổi dữ liệu, xoá/hoàn tác, sao lưu
  const KEY = "wind-planner-v1";
  let S = { schemaVersion: Core.SCHEMA_VERSION, settings: { theme: "light", notify: true }, device: {}, tasks: [], notes: [], habits: [], goals: [], money: [], focus: { sessions: [] }, notified: {}, google: { accounts: [], deleted: [] }, gEvents: [], removed: {} };
  function sample() {
    const t = today(), now = Date.now();
    return Core.migrate({
      tasks: [],
      notes: [
        { id: uid(), title: "Chào mừng đến Wind 🌿", body: "Mọi thứ ở một nơi: kế hoạch, ghi chú, thói quen, học tập, tập trung và chi tiêu.\n\n• Ctrl+K hoặc N: thêm việc nhanh\n• Ô 'Ghi nhanh' ở góc trái: Ctrl+Enter để lưu thành ghi chú\n• Cài đặt → Sao lưu dữ liệu ra file JSON", pinned: true, updatedAt: now },
      ],
      habits: [
        { id: uid(), name: "Uống đủ nước", icon: "💧", log: {}, createdAt: now },
        { id: uid(), name: "Đánh cầu lông / vận động", icon: "🏸", log: {}, createdAt: now },
        { id: uid(), name: "Đọc sách 20 phút", icon: "📖", log: {}, createdAt: now },
      ],
      goals: [
        { id: uid(), title: "Lộ trình AI Engineer", desc: "Tự học theo module, mỗi tuần một buổi thực hành.", deadline: addDays(t, 60), createdAt: now,
          steps: [{ id: uid(), text: "Prompt engineering cơ bản", done: true }, { id: uid(), text: "Gọi API + tool use", done: false }, { id: uid(), text: "Dự án RAG nhỏ", done: false }] },
      ],
      money: [],
      focus: { sessions: [] },
      settings: { theme: "light", notify: true },
      notified: {},
    }).data;
  }
  // Tiêu đề các việc mẫu của bản đầu tiên — dọn một lần (kể cả bản đã đẩy lên Google)
  const OLD_SAMPLES = ["Dành 10 phút lên kế hoạch hôm nay", "Gửi báo cáo tuần trước giờ họp", "Đi bộ một vòng, để đầu óc nghỉ ngơi",
    "Đọc vài trang sách", "Chuẩn bị bản tóm tắt cho trưởng nhóm", "Ôn Java: Spring Transaction", "Phản hồi đề xuất workshop",
    "Lên ý tưởng video tuần này", "Dọn hộp thư, giữ lại điều quan trọng"];
  function cleanSamples() {
    if (S.settings.samplesCleaned) return 0;
    S.settings.samplesCleaned = true;
    const old = S.tasks.filter(t => OLD_SAMPLES.includes(t.title));
    old.forEach(t => { queueGoogleDelete(t); Core.removeItem(S, "tasks", t.id); });
    return old.length;
  }
  // Chuyển một lần mọi việc đang ở Lịch tháng thành sự kiện. Việc đang ở Google Tasks được đẩy lại thành sự kiện
  async function moveTasksToEvents() {
    if (S.device.tasksToEvents) return;
    const list = S.tasks.filter(t => t.date && t.kind !== "event");
    if (list.length) {
      try { await snapshot("pre-event", S); } catch (e) { console.error(e); return; } // chưa sao lưu được thì để lần sau
    }
    S.device.tasksToEvents = true;
    list.forEach(t => { t.kind = "event"; t.updatedAt = Date.now(); if (t.gTaskId) t.gDirty = true; });
    save();
  }
  function normalize() {
    S.notified ||= {}; S.focus ||= { sessions: [] }; S.money ||= []; S.goals ||= []; S.habits ||= []; S.notes ||= [];
    S.settings ||= { theme: "light", notify: true };
    Core.splitDevice(S);
    S.removed ||= {}; Core.KINDS.forEach(k => { S.removed[k] ||= []; });
    S.google ||= {};
    Object.assign(S.google, { clientId: "", clientSecret: "", accounts: [], deleted: [], push: true, studyOnly: true, pushAccount: "", lastSync: null, ...S.google });
    S.moneyCats ||= []; S.courses ||= []; S.quests ||= []; S.sessions ||= [];
    // Giao diện màu cỏ: lần đầu đưa màu nền về mặc định mới; sau đó vẫn đổi được trong Cài đặt
    if (S.settings.look !== "co") { S.settings.look = "co"; delete S.settings.bg; }
    S.settings.study = { ...Core.STUDY_DEFAULT, ...(S.settings.study || {}) };
    S.gEvents ||= []; S.gPostponed ||= {}; S.gStarred ||= {};
    // Sửa tại chỗ (không tạo object mới): syncDrive đang giữ tham chiếu tới S.google.drive
    S.google.drive ||= {};
    for (const [k, v] of Object.entries({ on: false, email: "", folderId: "", fileId: "", seen: {}, lastSync: 0, lastHash: "", since: 0 })) if (!(k in S.google.drive)) S.google.drive[k] = v;
  }
  function loadLocal() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* bỏ qua */ }
    return null;
  }
  // Chụp một bản sao lưu có tên: bản .exe ghi vào thư mục backups, bản web giữ một bản trong localStorage
  async function snapshot(name, data) {
    const json = typeof data === "string" ? data : JSON.stringify(data, NO_TOKEN);
    if (isTauri()) return invoke("backup_data", { name, data: json });
    localStorage.setItem(KEY + "." + name, json);
  }
  // Bản .exe: dữ liệu nằm trong file data.json (thư mục dữ liệu của app). Bản web: localStorage.
  async function load() {
    let data = null;
    if (isTauri()) {
      try { const raw = await invoke("load_data"); if (raw) data = JSON.parse(raw); } catch (e) { console.error(e); }
    }
    data ||= loadLocal(); // bản .exe lần đầu: chuyển dữ liệu cũ từ localStorage sang file
    if (!data) return sample();
    // Dữ liệu từ bản cũ: chụp một bản trước khi chuyển đổi
    const from = Number(data.schemaVersion) || 1;
    if (from < Core.SCHEMA_VERSION) {
      try { await snapshot(`pre-v${Core.SCHEMA_VERSION}`, data); }
      catch (e) { console.error(e); setTimeout(() => toast("Không tạo được bản sao trước khi nâng cấp dữ liệu", String(e)), 800); }
    }
    const r = Core.migrate(data);
    if (r.newer) setTimeout(() => toast("Dữ liệu được tạo bởi bản Wind Planner mới hơn", "Hãy cập nhật app để dùng đầy đủ"), 800);
    return r.data;
  }
  let saveTimer;
  function save() { reconcileStudy(); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 200); driveSoon(); ivSoon(); Gop.javaDoi(); }
  // Trả về true nếu đã lưu xong
  let settingsJSON = null;
  async function persist() {
    // Cài đặt chung vừa đổi: ghi giờ đổi để đồng bộ giữa các máy lấy bản đổi sau
    const sj = JSON.stringify(S.settings);
    if (settingsJSON !== null && sj !== settingsJSON) S.settingsAt = Date.now();
    settingsJSON = sj;
    const data = isTauri() && await storeSecrets() ? JSON.stringify(S, NO_TOKEN) : JSON.stringify(S);
    try { if (isTauri()) await invoke("save_data", { data, day: today() }); else localStorage.setItem(KEY, data); return true; }
    catch (e) { toast("Không lưu được dữ liệu", String(e)); return false; }
  }
  // Xoá một mục: ghi dấu đã xoá (deletedAt), vẽ lại, hiện nút Hoàn tác
  function removeWithUndo(kind, item, title, body, { onRemove, onRestore } = {}) {
    const r = item && Core.removeItem(S, kind, item.id);
    if (!r) return;
    if (onRemove) onRemove();
    save(); render();
    toast(title, body, () => {
      Core.restoreItem(S, kind, r.item, r.index);
      if (onRestore) onRestore();
      save(); render();
    });
  }

  // ---------- Trạng thái giao diện ----------
  const UI = {
    view: "home",
    month: (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(),
    noteId: null, noteQuery: "", moneyMonth: today().slice(0, 7),
    history: [], // ngăn xếp để quay lại đúng chỗ trước khi vào
    planAnchor: null, // ngày đang ở đầu khung Dòng thời gian: { id, off }
  };
  // Vị trí cuộn đã lưu cho từng màn hình
  const viewScroll = {};
  let renderedView = null;
  // Mở một màn hình con, ghi nhớ trạng thái hiện tại để quay lại
  function goTo(view) {
    ghiUrl(true);
    UI.history = [...UI.history, { view: UI.view, month: UI.month }];
    UI.view = view; ghiUrl(); render();
  }
  // Chuyển màn hình từ thanh bên / phím tắt: không có lịch sử quay lại
  function switchView(view) {
    const doi = UI.view !== view || (["news", "lab"].includes(view) && Gop.hashCon(view)); if (doi) ghiUrl(true);
    Gop.veDau(view); UI.history = []; UI.view = view; if (doi) ghiUrl();
    // Vào Kế hoạch từ thanh bên / phím tắt: luôn về tháng này và cuộn tới hôm nay
    if (view === "plan") { const d = new Date(); UI.month = new Date(d.getFullYear(), d.getMonth(), 1); UI.focusToday = true; }
    render();
  }
  function goBack() {
    if (UI.history.length) history.back(); // moUrl lo phần còn lại
  }

  // ---------- Mỗi mục một địa chỉ: /app/#/y-tuong/telegram/bot-nhac-viec ----------
  const DUONG = { home: ["hom-nay", "Hôm nay"], plan: ["planner", "Planner"], news: ["tin-tuc", "Tin tức"], ideas: ["y-tuong", "Ý tưởng"], hub: ["hoc-tap", "Học tập"], java: ["phong-van-java", "Phỏng vấn Java"], sd: ["system-design", "System Design"], road: ["lo-trinh-aie", "Lộ trình AIE"], lab: ["lab", "Lab thực hành"],
    study: ["mon-hoc", "Môn học"], notes: ["ghi-chu", "Ghi chú"], habits: ["thoi-quen", "Thói quen"], focus: ["tap-trung", "Tập trung"], money: ["chi-tieu", "Chi tiêu"], accounts: ["tai-khoan", "Tài khoản"], archive: ["luu-tru", "Lưu trữ"], settings: ["cai-dat", "Cài đặt"] };
  // Thêm một bước vào lịch sử trình duyệt; sua = true thì chỉ sửa bước đang đứng
  function ghiUrl(sua) {
    const con = Gop.hashCon(UI.view).slice(1), url = "#/" + DUONG[UI.view][0] + (con ? "/" + con : "");
    try { history[sua ? "replaceState" : "pushState"]({ month: +UI.month, sau: UI.history.map(h => ({ view: h.view, month: +h.month })) }, "", url); } catch (e) { /* bỏ qua */ }
    if (!Focus.running) document.title = DUONG[UI.view][1] + " · Wind"; // đang đếm giờ thì tiêu đề là đồng hồ
  }
  // Đọc địa chỉ. Trả về false nếu địa chỉ không chỉ tới mục nào
  function docUrl() {
    const m = location.hash.match(/^#\/([a-z-]+)(?:\/(.*))?$/), v = m && Object.keys(DUONG).find(k => DUONG[k][0] === m[1]);
    if (!v) return false;
    UI.view = v; Gop.moTai(v, m[2] ? "#" + m[2] : "");
    return true;
  }
  // Bấm Quay lại / Tiến tới của trình duyệt, hoặc tự sửa địa chỉ
  function moUrl() {
    if (!S) return;
    const st = history.state;
    if (!docUrl()) return ghiUrl(true);
    if (st && st.month) UI.month = new Date(st.month);
    UI.history = ((st && st.sau) || []).map(h => ({ view: h.view, month: new Date(h.month) }));
    if ($("#modalRoot").children.length) closeModal();
    closeUserMenu(); render(); ghiUrl(true);
  }
  window.addEventListener("popstate", moUrl);
  const backBtn = () => UI.history.length ? `<button class="icon-btn back-btn" data-act="back" title="Quay lại (Alt+←)">${I.back}</button>` : "";

  // ---------- Logic công việc ----------
  function occursOn(t, ds) {
    if (!t.date || ds < t.date) return false;
    if ((t.skipDates || []).includes(ds)) return false;
    switch (t.repeat) {
      case "daily": return true;
      case "weekly": return parse(ds).getDay() === parse(t.date).getDay();
      case "monthly": return parse(ds).getDate() === parse(t.date).getDate();
      default: return ds === t.date;
    }
  }
  const isDone = (t, ds) => t.repeat && t.repeat !== "none" ? (t.doneDates || []).includes(ds) : !!t.done;
  // Quá hạn: ngày đã qua, hoặc hôm nay mà đã qua giờ kết thúc (không có giờ → hết ngày mới tính)
  function isLate(ds, allDay, time, endTime) {
    const td = today();
    if (!ds || ds > td) return false;
    if (ds < td) return true;
    const end = allDay ? "" : (endTime || (time && endOf(time)));
    if (!end) return false;
    return nowHM() >= end;
  }
  const nowHM = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };
  // Giờ kết thúc mặc định = bắt đầu + 30 phút
  const endOf = time => { const [h, m] = time.split(":").map(Number); const v = Math.min(h * 60 + m + 30, 23 * 60 + 59); return `${pad(Math.floor(v / 60))}:${pad(v % 60)}`; };
  // Đang trong giờ làm: hôm nay, có giờ, bắt đầu <= bây giờ < kết thúc
  function isNow(ds, allDay, time, endTime) {
    if (allDay || !time || ds !== today()) return false;
    const n = nowHM();
    return n >= time && n < (endTime || endOf(time));
  }
  // Lớp trạng thái: done = đã xong (xanh), todo = quá hạn chưa xong (đỏ nhạt), còn lại nền trắng
  const taskState = (t, ds) => isDone(t, ds) ? "done" : isNow(ds, false, t.time, t.endTime) ? "now" : isLate(ds, false, t.time, t.endTime) ? "todo" : "";
  const evState = (e, ds) => e.done ? "done" : isNow(ds, e.allDay, e.time, e.endTime) ? "now" : isLate(ds, e.allDay, e.time, e.endTime) ? "todo" : "";
  const isEvent = t => t.kind === "event";
  // Ngày lễ và các sự kiện ở lịch chỉ xem: hiện cả trong Lịch tháng
  const holidaysOn = ds => eventsOn(ds).filter(e => e.canEdit === false);
  const tasksOn = ds => S.tasks.filter(t => occursOn(t, ds)).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  // Việc vừa được sửa: ghi giờ sửa và đánh dấu cần đẩy lên Google Calendar
  function dirty(t) { if (t) { t.updatedAt = Date.now(); t.gDirty = true; syncSoon(); } return t; }
  function toggleDone(t, ds) {
    dirty(t);
    if (t.repeat && t.repeat !== "none") {
      t.doneDates ||= [];
      const i = t.doneDates.indexOf(ds);
      i >= 0 ? t.doneDates.splice(i, 1) : t.doneDates.push(ds);
    } else { t.done = !t.done; t.doneAt = t.done ? Date.now() : null; }
    save(); render();
  }
  function postpone(t, ds, to) {
    if (to && to === t.date) return;
    dirty(t);
    if (t.repeat && t.repeat !== "none") { (t.skipDates ||= []).push(ds); toast("Đã bỏ qua lần này", t.title); }
    else { const base = t.date && t.date >= today() ? t.date : today(); t.date = to || addDays(base, 1); toast("Đã dời sang " + vnDate(t.date), t.title); }
    t.postponed = (t.postponed || 0) + 1;
    save(); render();
  }
  // Xoá việc trên Google ở lần đồng bộ tới
  function queueGoogleDelete(t) {
    if (t.gEventId) S.google.deleted.push({ email: t.gEmail, calId: t.gCalId || "primary", eventId: t.gEventId, taskId: t.id });
    if (t.gTaskId) S.google.deleted.push({ email: t.gEmail, gTaskId: t.gTaskId, taskId: t.id });
  }
  function removeTask(t) {
    removeWithUndo("tasks", t, "Đã xoá", t.title, {
      onRemove: () => { if (t.gEventId || t.gTaskId) { queueGoogleDelete(t); syncSoon(); } },
      onRestore: () => { if (t.gTaskId && !S.google.deleted.some(d => d.taskId === t.id)) t.gTaskId = null; // đã xoá trên Google: tạo lại
S.google.deleted = S.google.deleted.filter(d => d.taskId !== t.id); dirty(t); },
    });
  }
  function dayLabel(ds) {
    const t = today();
    if (ds === t) return "Hôm nay";
    if (ds === addDays(t, 1)) return "Ngày mai";
    if (ds === addDays(t, 2)) return "Ngày mốt";
    if (ds === addDays(t, -1)) return "Hôm qua";
    return WD[parse(ds).getDay()];
  }
  const metaLine = (t, ds) => [ds ? vnDate(ds) : "Chưa lên lịch", t.repeat !== "none" ? REPEAT[t.repeat] : "", t.time ? (t.endTime ? `${t.time} – ${t.endTime}` : t.time) : ""].filter(Boolean).join(" · ");

  // ---------- Tooltip (nút icon: hover hiện chú thích) ----------
  const tipEl = document.createElement("div"); tipEl.className = "tip"; document.body.appendChild(tipEl);
  const hideTip = () => tipEl.classList.remove("show");
  function showTip(el) {
    const txt = el && el.isConnected && el.dataset.tip;
    if (!txt) return hideTip();
    tipEl.textContent = txt; tipEl.classList.add("show");
    const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let y = r.top - h - 8; if (y < 6) y = r.bottom + 8;
    tipEl.style.left = Math.max(6, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 6)) + "px";
    tipEl.style.top = y + "px";
  }
  document.addEventListener("mouseover", e => {
    const el = e.target.closest && e.target.closest(".icon-btn[title], [data-tip]");
    if (!el) return hideTip();
    if (el.title) { el.dataset.tip = el.title; el.removeAttribute("title"); } // bỏ tooltip mặc định của trình duyệt
    showTip(el);
  });
  ["mousedown", "scroll", "keydown"].forEach(ev => document.addEventListener(ev, hideTip, true));

  // ---------- Render chung ----------
  const main = $("#main");
  // Màu nền (Cài đặt → Chung → Nền): ghi đè biến CSS --bg và màu rừng cây; nền Thổ dùng màu gốc trong styles.css
  const BG_KEYS = ["--bg", "--tree-far", "--tree-near", "--sun"];
  function applyBg(bg = S.settings.bg) {
    const vars = Core.bgVars(bg, S.settings.theme === "dark");
    const st = document.documentElement.style;
    BG_KEYS.forEach(k => vars ? st.setProperty(k, vars[k]) : st.removeProperty(k));
  }
  // Thẻ người dùng dưới Ghi nhanh: tên hiển thị (Tài khoản → Tên hiển thị), không có thì lấy tên Google
  const googleName = () => { const a = S.google.accounts[0]; return a ? (a.name || a.email.split("@")[0]) : ""; };
  function updateUserChip() {
    const name = S.settings.displayName || googleName() || "Bạn";
    const a = S.google.accounts.find(x => x.picture);
    $("#userName").textContent = name;
    $("#userAvatar").innerHTML = a && !S.settings.displayName ? `<img src="${esc(a.picture)}" alt="" referrerpolicy="no-referrer"/>` : esc(name[0].toUpperCase());
    $("#userChip").classList.toggle("active", ["accounts", "archive", "settings"].includes(UI.view));
  }
  function render() {
    document.documentElement.dataset.theme = S.settings.theme;
    applyBg();
    document.querySelectorAll(".nav button, #duoi button").forEach(b => b.classList.toggle("active", b.dataset.view === UI.view || (b.dataset.view === "hub" && !["home", "plan", "news", "ideas"].includes(UI.view))));
    Gop.doiMau();
    if (Gop.hien(UI.view)) { renderedView = UI.view; saveUIState(); return; }
    updateUserChip();
    let keep = {};
    main.querySelectorAll("[data-keep-scroll]").forEach(el => keep[el.dataset.keepScroll] = el.scrollTop);
    if (renderedView !== UI.view) {
      if (renderedView) viewScroll[renderedView] = keep;
      keep = viewScroll[UI.view] || {};
    }
    const firstPlan = UI.view === "plan" && (UI.focusToday || (!viewScroll.plan && renderedView !== "plan"));
    UI.focusToday = false;
    // Vẽ lại Dòng thời gian (đồng bộ, mỗi phút…): giữ đúng ngày đang xem ở đầu khung
    const anchor = !firstPlan && UI.view === "plan" ? UI.planAnchor : null;
    renderedView = UI.view;
    main.classList.remove("fm-work", "fm-break");
    ({ home: Gop.home, news: Gop.news, hub: Gop.hub, lab: Gop.lab, plan: renderPlan, notes: renderNotes, habits: renderHabits, study: renderStudy, focus: renderFocus, money: renderMoney, archive: renderArchive, settings: renderSettings, accounts: renderAccounts })[UI.view]();
    updateSyncUI();
    main.querySelectorAll("[data-keep-scroll]").forEach(el => { if (keep[el.dataset.keepScroll] != null) el.scrollTop = keep[el.dataset.keepScroll]; });
    // Lần đầu mở Kế hoạch: tự chọn và cuộn tới hôm nay
    if (firstPlan) scrollToToday(false);
    else if (anchor) {
      const sc = $("#planScroll"), sec = sc && document.getElementById(anchor.id);
      if (sec && sc.contains(sec)) sc.scrollTop += sec.getBoundingClientRect().top - sc.getBoundingClientRect().top - anchor.off;
    }
    if (UI.view === "plan") trackPlanScroll();
    saveUIState();
    // Popup ngày đang mở → cập nhật theo dữ liệu mới
    const dp = $("#dayPop"); if (dp) dp.innerHTML = dp.dataset.ds ? dayPopBody(dp.dataset.ds) : undatedBody();
  }
  // Ghi lại ngày đang ở đầu khung Dòng thời gian mỗi khi người dùng cuộn
  function readAnchor(sc) {
    const top = sc.getBoundingClientRect().top;
    const sec = [...sc.querySelectorAll(".day[id]")].find(x => x.getBoundingClientRect().bottom > top + 1);
    return sec ? { id: sec.id, off: sec.getBoundingClientRect().top - top } : null;
  }
  function trackPlanScroll() {
    const sc = $("#planScroll"); if (!sc) return;
    UI.planAnchor = readAnchor(sc) || UI.planAnchor;
    let raf = 0;
    sc.addEventListener("scroll", () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; if (sc.isConnected) { UI.planAnchor = readAnchor(sc) || UI.planAnchor; saveUIState(); } });
    }, { passive: true });
  }
  // Giữ màn hình đang xem qua lần tải lại trang (reload); mở app mới thì vẫn về hôm nay
  const UIKEY = "wind-ui";
  function saveUIState() {
    try { sessionStorage.setItem(UIKEY, JSON.stringify({ view: UI.view, month: +UI.month, planAnchor: UI.planAnchor })); } catch (e) { /* bỏ qua */ }
  }
  function restoreUIState() {
    try {
      const u = JSON.parse(sessionStorage.getItem(UIKEY) || "null"); if (!u) return;
      Object.assign(UI, { view: u.view || "home", month: new Date(u.month || UI.month), planAnchor: u.planAnchor || null });
      if (u.view === "plan" && u.planAnchor) viewScroll.plan = {}; // không tự nhảy về hôm nay
    } catch (e) { /* bỏ qua */ }
  }
  function scrollToToday(smooth) {
    const sc = $("#planScroll"), sec = document.getElementById("day-" + today());
    if (sc && sec) sc.scrollTo({ top: sc.scrollTop + sec.getBoundingClientRect().top - sc.getBoundingClientRect().top, behavior: smooth ? "smooth" : "auto" });
  }
  // Event delegation: mọi nút có data-act
  const actions = {};
  // ---------- Web gộp: Hôm nay, Tin tức và khung các trang con (gop.js) ----------
  const banGo = () => $("#modalRoot").children.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const Gop = window.WindGop({
    main, esc, today, vnDate, switchView, save, render, toast, isTauri, state: () => S, view: () => UI.view, suaUrl: () => ghiUrl(true), themUrl: () => ghiUrl(), moNgoai: u => openExternal(u), veLai: () => { if (S && !banGo()) render(); },
    icon: v => (document.querySelector(`.sidebar [data-view="${v}"] svg`) || { outerHTML: "" }).outerHTML,
    ivDir: () => ivDir(), get prog() { return IV.prog; },
    // Việc hôm nay theo giờ: buổi học và việc trong Planner (buổi học đã nối với việc thì chỉ hiện một lần)
    viecHomNay: () => {
      const td = today(), t = tasksOn(td), co = new Set(t.map(x => x.id));
      const mo = s => s && s.courseId === Core.IV_COURSE ? "java|#lich" : s ? "study" : "plan";
      const buoi = S.sessions.filter(s => s.date === td && !(s.taskId && co.has(s.taskId)));
      return [...buoi.map(s => ({ id: "s:" + s.id, ten: s.what, phu: [(S.courses.find(c => c.id === s.courseId) || {}).title, ivProg(s), s.time].filter(Boolean).join(" · "), xong: !!s.done, mo: mo(s), gio: s.time })),
        ...t.map(x => { const s = x.sessionId && sessionOf(x.sessionId); return { id: "t:" + x.id, ten: x.title, phu: [x.time, s && ivProg(s)].filter(Boolean).join(" · ") || "Trong Planner", xong: isDone(x, td), mo: mo(s), gio: x.time }; })]
        .sort((a, b) => (a.gio || "99").localeCompare(b.gio || "99"));
    },
    tickViec: id => {
      const k = id.slice(2);
      if (id[0] === "t") { const t = findTask(k); if (t) toggleDone(t, today()); }
      else { const s = sessionOf(k); if (s) { s.done = !s.done; s.doneAt = s.done ? Date.now() : null; Core.touch(s); save(); render(); } }
      Gop.javaDoi();
    },
  });
  Object.assign(actions, Gop.act, { addTask: () => taskModal(null, today()) });
  main.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || !main.contains(el)) return;
    e.stopPropagation();
    const fn = actions[el.dataset.act];
    if (fn) fn(el, e);
  });
  const findTask = id => S.tasks.find(t => t.id === id);

  // Chuột phải vào nút Dời → chọn ngày dời sang (vẫn chỉ tính 1 lần dời)
  let ppMenu = null;
  const closePP = () => { if (ppMenu) { ppMenu.remove(); ppMenu = null; } };
  document.addEventListener("mousedown", e => { if (ppMenu && !ppMenu.contains(e.target)) closePP(); }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePP(); }, true);
  window.addEventListener("resize", closePP);
  main.addEventListener("scroll", closePP, true);
  main.addEventListener("contextmenu", e => {
    const el = e.target.closest('[data-act="postpone"], [data-act="gLater"]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation(); closePP();
    const isG = el.dataset.act === "gLater";
    const item = isG ? gFind(el.dataset.id) : findTask(el.dataset.id);
    if (!item) return;
    if (!isG && item.repeat && item.repeat !== "none") return toast("Việc lặp lại chỉ bỏ qua được lần này", "Mở việc để đổi ngày bắt đầu");
    const td = today(), cur = item.date || td;
    const base = cur >= td ? cur : td;
    // Thứ Hai tuần sau
    const nextMon = addDays(td, ((8 - parse(td).getDay()) % 7) || 7);
    const opts = [["Ngày mai", addDays(td, 1)], ["Ngày kia", addDays(td, 2)], ["Thứ Hai tuần sau", nextMon], ["1 tuần sau", addDays(base, 7)]]
      .filter(([, d]) => d !== cur);
    ppMenu = document.createElement("div");
    ppMenu.className = "pp-menu";
    ppMenu.innerHTML = `<div class="pp-h">Dời sang…</div>
      ${opts.map(([l, d]) => `<button type="button" data-d="${d}"><span>${l}</span><small>${WD[parse(d).getDay()]}, ${vnDate(d)}</small></button>`).join("")}
      <form class="pp-pick"><input class="in" type="date" name="d" value="${addDays(base, 1)}" min="${td}" required/><button class="btn primary tiny">Dời</button></form>`;
    document.body.appendChild(ppMenu);
    const r = el.getBoundingClientRect(), w = ppMenu.offsetWidth, h = ppMenu.offsetHeight;
    ppMenu.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
    ppMenu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + "px";
    const go = d => { closePP(); if (d) actions[el.dataset.act](el, null, d); };
    ppMenu.querySelectorAll("button[data-d]").forEach(b => b.onclick = () => go(b.dataset.d));
    ppMenu.querySelector("form").onsubmit = ev => { ev.preventDefault(); go(ev.target.d.value); };
  });

  // ---------- KẾ HOẠCH ----------
  function miniItem(t, ds) {
    const done = isDone(t, ds);
    return `<div class="mini ${done ? "is-done" : ""} ${t.star ? "is-star" : ""} ${ds && taskState(t, ds) === "now" ? "is-now" : ""}" data-act="edit" data-id="${t.id}">
      <button class="check sm ${done ? "done" : ""}" data-act="done" data-id="${t.id}" data-ds="${ds || ""}" title="Hoàn thành">✓</button>
      <div class="t"><b>${esc(t.title)}</b><small>${esc(metaLine(t, ds))}</small></div>
      <button class="icon-btn star ${t.star ? "on" : ""}" data-act="star" data-id="${t.id}" data-tip="${t.star ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}">${t.star ? I.starOn : I.star}</button>
    </div>`;
  }
  // Việc chưa có ngày: không nằm trên Dòng thời gian hay Lịch tháng, nên có nút riêng (chỉ hiện khi có việc)
  const undated = () => S.tasks.filter(t => !t.date && !t.done);
  const undatedBody = () => `<div class="ev-head"><div class="dp-title"><b>Việc chưa có ngày</b><span>Bấm vào việc để chọn ngày</span></div>
      <button type="button" class="icon-btn" data-act="dpClose" title="Đóng (Esc)">${I.x}</button></div>
    <div class="dp-list">${undated().map(t => miniItem(t, null)).join("") || `<div class="empty" style="padding:24px 0">Không còn việc nào.</div>`}</div>`;
  // Một dòng trên Dòng thời gian: giờ (cả ngày thì bỏ trống) và tên; ghi chú xem khi rê chuột
  const lineBody = (title, time, note) => `<div class="body" title="${esc(title + (note ? "\n" + note : ""))}">${time ? `<span class="tm">${esc(time)}</span>` : ""}<h3>${esc(title)}</h3></div>`;
  function card(t, ds) {
    const done = isDone(t, ds);
    return `<div class="card ${done ? "is-done" : ""} ${t.star ? "is-star" : ""} ${taskState(t, ds) === "todo" ? "is-late" : ""} ${taskState(t, ds) === "now" ? "is-now" : ""}" data-act="edit" data-id="${t.id}">
      <button class="check ${done ? "done" : ""}" data-act="done" data-id="${t.id}" data-ds="${ds}" title="Hoàn thành">✓</button>
      ${lineBody(t.title, t.time ? (t.endTime ? `${t.time} – ${t.endTime}` : t.time) : "", t.note)}
      <div class="actions">
        <button class="icon-btn star ${t.star ? "on" : ""}" data-act="star" data-id="${t.id}" data-tip="${t.star ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}">${t.star ? I.starOn : I.star}</button>
        <button class="icon-btn" data-act="focusTask" data-id="${t.id}" title="Bắt đầu tập trung">${I.tomato}</button>
        ${laterBtn("postpone", t.id, t.repeat !== "none" ? "Bỏ qua lần này" : "Dời sang ngày mai · chuột phải để chọn ngày", t.postponed, `data-ds="${ds}"`)}
        <button class="icon-btn del" data-act="del" data-id="${t.id}" title="Xoá">${I.trash}</button>
      </div>
    </div>`;
  }
  function renderTimeline() {
    const m = UI.month, y = m.getFullYear(), mo = m.getMonth();
    const days = new Date(y, mo + 1, 0).getDate();
    const td = today();
    let html = "";
    for (let d = 1; d <= days; d++) {
      const ds = ymd(new Date(y, mo, d));
      const list = tasksOn(ds).filter(isEvent); // Dòng thời gian chỉ hiện sự kiện
      const evs = eventsOn(ds);
      if (!list.length && !evs.length && ds !== td) continue;
      const items = [...evs.map(e => [e.allDay ? "" : e.time, gCard(e, ds)]), ...list.map(t => [t.time || "99", card(t, ds)])]
        .sort((a, b) => a[0].localeCompare(b[0]));
      const total = list.length + evs.length, doneN = list.filter(t => isDone(t, ds)).length + evs.filter(e => e.done).length;
      html += `<section class="day ${ds === td ? "is-today" : ""}" id="day-${ds}">
        <div class="day-head ${ds === td ? "is-today" : ""}">
          <b class="lbl">${dayLabel(ds)}</b><span class="dt">${pad(d)}/${pad(mo + 1)}</span>
          ${total ? `<span class="dn" title="${doneN}/${total} đã xong">${doneN}/${total}</span>` : ""}
          <button class="dh-add" data-act="addOn" data-kind="event" data-ds="${ds}" title="Thêm sự kiện vào ngày này">+ Thêm</button>
        </div>
        <div class="cards">${items.map(x => x[1]).join("") || `<div class="muted none">Chưa có sự kiện nào cho hôm nay.</div>`}</div>
      </section>`;
    }
    return html || `<div class="empty">Tháng này chưa có sự kiện nào.</div>`;
  }
  function renderMonthGrid() {
    const m = UI.month, y = m.getFullYear(), mo = m.getMonth();
    const first = new Date(y, mo, 1);
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const td = today();
    let html = WD_SHORT.map(w => `<div class="wd">${w}</div>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const ds = ymd(d);
      // Ô lịch tháng hiện ngày lễ (lịch chỉ xem) và việc; sự kiện khác nằm ở Dòng thời gian
      const chips = [...holidaysOn(ds).map(e => `<div class="chip g ${gStarred(e) ? "is-star" : ""}" style="--gc:${esc(e.color)}" data-act="gOpen" data-id="${esc(e.id)}">${e.allDay ? "" : e.time + " "}${esc(e.title)}</div>`),
        ...tasksOn(ds).filter(t => !isEvent(t)).map(t => `<div class="chip ${t.star ? "is-star" : ""} ${taskState(t, ds)}" data-act="edit" data-id="${t.id}">${t.time ? t.time + " " : ""}${esc(t.title)}</div>`)];
      html += `<div class="cell ${d.getMonth() !== mo ? "out" : ""} ${ds === td ? "today" : ""}" data-act="dayPop" data-ds="${ds}">
        <div class="d">${d.getDate()}</div>
        ${chips.slice(0, 3).join("")}
        ${chips.length > 3 ? `<div class="chip more">+${chips.length - 3} mục</div>` : ""}
      </div>`;
      if (i === 34) { const nx = new Date(d); nx.setDate(d.getDate() + 1); if (nx.getMonth() !== mo) break; }
    }
    return `<div class="month">${html}</div>`;
  }
  // Popup danh sách việc của một ngày (bấm vào ô trong Lịch tháng)
  function dayPopBody(ds) {
    const items = tasksOn(ds).filter(t => !isEvent(t)).map(t => { const done = isDone(t, ds); return [t.time || "99", done, `
      <div class="dp-item ${t.star ? "is-star" : ""} ${taskState(t, ds)}" data-act="edit" data-id="${t.id}">
        <button class="check sm ${done ? "done" : ""}" data-act="done" data-id="${t.id}" data-ds="${ds}" title="${done ? "Bỏ hoàn thành" : "Hoàn thành"}">✓</button>
        <div class="t"><b>${esc(t.title)}</b><small>${esc([t.time ? (t.endTime ? `${t.time} – ${t.endTime}` : t.time) : "Không giờ", t.repeat !== "none" ? REPEAT[t.repeat] : "", CATS[t.cat] || ""].filter(Boolean).join(" · "))}</small></div>
        <button class="icon-btn star ${t.star ? "on" : ""}" data-act="star" data-id="${t.id}" data-tip="${t.star ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}">${t.star ? I.starOn : I.star}</button>
      </div>`]; }).sort((a, b) => a[0].localeCompare(b[0]));
    const nDone = items.filter(x => x[1]).length;
    return `<div class="ev-head"><div class="dp-title"><b>${dayLabel(ds)}</b><span>${vnDate(ds)}</span></div>
        <button type="button" class="icon-btn" data-act="dpClose" title="Đóng (Esc)">${I.x}</button></div>
      ${items.length ? `<div class="dp-sum">Đã xong <b>${nDone}</b>/${items.length}</div>` : ""}
      <div class="dp-list">${holidaysOn(ds).map(e => `<div class="dp-item" data-act="gOpen" data-id="${esc(e.id)}" style="--gc:${esc(e.color)}">
        <span class="check sm ro" title="Lịch chỉ xem"></span><div class="t"><b>${esc(e.title)}</b><small>${evTime(e)} · ${esc(e.calName)}</small></div></div>`).join("") + items.map(x => x[2]).join("") || `<div class="empty" style="padding:24px 0">Chưa có việc nào trong ngày này.</div>`}</div>
      <div class="ev-foot"><div class="spacer"></div><button class="btn primary" data-act="addOn" data-kind="task" data-ds="${ds}">+ Thêm việc</button></div>`;
  }
  function popModal(html) {
    openModal(html, m => {
      m.addEventListener("click", e => {
        const el = e.target.closest("[data-act]");
        if (!el) return;
        e.stopPropagation();
        if (el.dataset.act === "dpClose") return closeModal();
        const fn = actions[el.dataset.act];
        if (fn) fn(el, e);
      });
    });
  }
  const dayModal = ds => popModal(`<div class="daypop" id="dayPop" data-ds="${ds}">${dayPopBody(ds)}</div>`);
  // Planner chia đôi: Dòng thời gian (sự kiện) bên trái, Lịch tháng (việc, ngày lễ) bên phải, dùng chung một tháng
  function renderPlan() {
    const m = UI.month, nu = undated().length;
    main.innerHTML = `
      <div class="page-head plan-head"><h1>Planner</h1>
        <div class="mnav"><button class="icon-btn" data-act="month" data-v="-1" title="Tháng trước">‹</button>
          <h2>Tháng ${m.getMonth() + 1}, ${m.getFullYear()}</h2>
          <button class="icon-btn" data-act="month" data-v="1" title="Tháng sau">›</button></div>
        <button class="btn" data-act="goToday">Hôm nay</button>
        <div class="spacer"></div>
        ${nu ? `<button class="btn" data-act="undated" title="Việc chưa chọn ngày">${nu} việc chưa có ngày</button>` : ""}
        ${S.google.accounts.length ? `<button class="btn" data-act="gSync" data-short="1" title="Đồng bộ Google Calendar">${syncBtnLabel()}</button>` : ""}
        <button class="btn" data-act="aiOpen" title="Gõ một câu, AI tách thành các việc (Ctrl+J)">✨ AI</button></div>
      <div class="plan">
        <section class="panel pane">
          <div class="pane-head"><h3>Dòng thời gian</h3><div class="spacer"></div><button class="btn primary" data-act="addOn" data-kind="event" data-ds="${today()}">+ Thêm sự kiện <span style="opacity:.7;font-weight:500">(N)</span></button></div>
          <form class="quickadd" id="quickAdd">
            <input class="input" name="title" placeholder="Thêm nhanh, ví dụ: 15h họp nhóm" autocomplete="off"/>
            <input class="input" type="date" name="date" value="${today()}"/>
            ${timeInput("input", `name="time"`, "", "Giờ")}
            <span class="qa-dash">–</span>
            ${timeInput("input", `name="endTime"`, "", "Đến")}
            <button class="btn primary" type="submit" title="Thêm">+</button>
          </form>
          <div class="scroll" data-keep-scroll="right" id="planScroll">${renderTimeline()}</div>
        </section>
        <section class="panel pane">
          <div class="pane-head"><h3>Lịch tháng</h3><div class="spacer"></div><button class="btn" data-act="addOn" data-kind="task" data-ds="${today()}">+ Thêm việc</button></div>
          <div class="scroll" data-keep-scroll="month">${renderMonthGrid()}</div>
        </section>
      </div>`;
    const qa = $("#quickAdd");
    wireEndTime(qa, 30);
    qa.addEventListener("submit", e => {
      e.preventDefault();
      if (!qa.title.value.trim()) { qa.title.focus(); return; }
      const typed = qa.time.value ? null : Core.splitTime(qa.title.value); // giờ gõ ở đầu tên
      if (typed && typed.time) { qa.title.value = typed.title; qa.time.value = typed.time; qa.endTime.value = typed.endTime; }
      if (!checkEndTime(qa)) return;
      const time = qa.time.value || "";
      const endTime = time ? (qa.endTime.value || addMin(time, 30)) : "";
      S.tasks.push(dirty(newTask({ kind: "event", title: qa.title.value.trim(), date: qa.date.value || null, time, endTime })));
      save(); render(); $("#quickAdd input[name=title]").focus();
    });
  }
  // Mặc định trong Planner là sự kiện (Dòng thời gian); tạo từ Lịch tháng (data-kind="task") và nơi khác là việc (lên Google Tasks)
  const newKind = () => UI.view === "plan" ? "event" : "task";
  const newTask = o => ({ kind: newKind(), id: uid(), title: "", note: "", date: today(), time: "", repeat: "none", star: false, done: false, doneDates: [], skipDates: [], cat: "work", createdAt: Date.now(), updatedAt: Date.now(), ...o });

  Object.assign(actions, {
    undated: () => popModal(`<div class="daypop" id="dayPop">${undatedBody()}</div>`),
    month: el => { UI.month = new Date(UI.month.getFullYear(), UI.month.getMonth() + Number(el.dataset.v), 1); render(); },
    goToday: () => {
      const d = new Date(); UI.month = new Date(d.getFullYear(), d.getMonth(), 1); render();
      scrollToToday(true);
    },
    done: el => { const t = findTask(el.dataset.id); if (t) toggleDone(t, el.dataset.ds || t.date || today()); },
    star: el => { const t = findTask(el.dataset.id); if (t) { t.star = !t.star; Core.touch(t); save(); render(); } },
    postpone: (el, ev, to) => { const t = findTask(el.dataset.id); if (t) postpone(t, el.dataset.ds, to); },
    del: el => { const t = findTask(el.dataset.id); if (t) removeTask(t); },
    edit: el => { const t = findTask(el.dataset.id); if (t) taskModal(t); },
    addOn: el => taskModal(null, el.dataset.ds, el.dataset.kind),
    dayPop: el => dayModal(el.dataset.ds),
    focusTask: el => { Focus.taskId = el.dataset.id; goTo("focus"); },
    back: () => goBack(),
  });

  // ---------- Modal ----------
  let afterClose = null; // chạy một lần khi hộp thoại đang mở được đóng (Esc, bấm ra ngoài, nút Đóng)
  function openModal(html, onMount) {
    afterClose = null;
    const root = $("#modalRoot");
    root.innerHTML = `<div class="overlay"><div class="modal" role="dialog">${html}</div></div>`;
    const ov = root.firstElementChild;
    ov.addEventListener("mousedown", e => { if (e.target === ov) closeModal(); });
    onMount && onMount(ov.firstElementChild);
    const first = ov.querySelector("input,textarea"); first && first.focus();
  }
  const closeModal = () => {
    $("#modalRoot").innerHTML = "";
    if (afterClose) { const f = afterClose; afterClose = null; f(); }
  };
  // Khung hộp sự kiện kiểu Google Calendar: tiêu đề lớn, các dòng có biểu tượng, nút X ở góc
  const evRow = (icon, inner, cls = "") => `<div class="ev-row ${cls}"><span class="ev-ic">${icon}</span><div class="ev-c">${inner}</div></div>`;
  function evShell({ id, title, readOnly, canDelete, headExtra = "", rows, footLeft = "", saveLabel = "Lưu" }) {
    const ro = readOnly ? "disabled" : "";
    return `<form class="ev" id="${id}" autocomplete="off">
      <div class="ev-head">${headExtra}
        ${canDelete ? `<button type="button" class="icon-btn" data-ev="del" title="Xoá">${I.trash}</button>` : ""}
        <button type="button" class="icon-btn" data-ev="close" title="Đóng (Esc)">${I.x}</button></div>
      <input class="ev-title" name="title" placeholder="Thêm tiêu đề" value="${esc(title)}" ${ro} required/>
      <div class="ev-rows">${rows}</div>
      <div class="ev-foot">${footLeft}<div class="spacer"></div>${readOnly ? "" : `<button class="btn primary">${saveLabel}</button>`}</div>
    </form>`;
  }
  const calLabel = (color, name, email) => `<span class="gdot" style="background:${esc(color)}"></span><span>${esc(name)}</span>${email && S.google.accounts.length > 1 && email !== name ? `<span class="muted"> · ${esc(email)}</span>` : ""}`;
  function timeRow(date, allDay, t1, t2, ro, allowEmptyDate) {
    return evRow(I.clock, `<div class="ev-time">
      <input class="in" type="date" name="date" value="${date || ""}" ${ro} ${allowEmptyDate ? "" : "required"}/>
      <span class="tpart">${timeInput("in", `name="time" ${ro}`, t1, "Giờ")}<span class="muted">–</span>${timeInput("in", `name="endTime" ${ro}`, t2, "Đến")}</span>
      <label class="chk"><input type="checkbox" name="allDay" ${allDay ? "checked" : ""} ${ro}/> Cả ngày</label></div>
      ${allowEmptyDate ? `<div class="muted ev-hint">Bỏ trống ngày → mở lại từ nút “việc chưa có ngày” ở đầu Planner</div>` : ""}`);
  }
  // ---- Ô nhập giờ: gõ số rồi Tab hoặc Enter, tự thành HH:MM (Core.parseTime) ----
  function timeInput(cls, attrs, value, ph) {
    return `<input class="${cls} tin" type="text" inputmode="numeric" autocomplete="off" data-time ${attrs} value="${esc(value || "")}" placeholder="${ph}" aria-label="${ph === "Đến" ? "Giờ kết thúc" : "Giờ"}" title="Gõ số: 9 = 09:00, 930 = 09:30, 0 = 00:00. Phím ↑ ↓ chỉnh 15 phút"/>`;
  }
  const isTimeInput = el => !!(el && el.matches && el.matches("input[data-time]"));
  // Chạy ở pha capture của document nên các xử lý "change" riêng của từng hộp luôn nhận giờ đã chuẩn
  function fixTime(el) {
    const v = Core.parseTime(el.value);
    el.setCustomValidity(v === null ? "Chưa hiểu giờ này. Ví dụ: 9, 930, 15h30, 0 (= 00:00)" : "");
    el.classList.toggle("invalid", v === null);
    if (v !== null) el.value = v;
    return v !== null;
  }
  document.addEventListener("change", e => { if (isTimeInput(e.target) && !fixTime(e.target)) e.stopPropagation(); }, true);
  document.addEventListener("input", e => { if (isTimeInput(e.target)) { e.target.setCustomValidity(""); e.target.classList.remove("invalid"); } }, true);
  document.addEventListener("focusin", e => { if (isTimeInput(e.target)) e.target.select(); });
  document.addEventListener("keydown", e => {
    const el = e.target; if (!isTimeInput(el)) return;
    if (e.key === "Enter") { if (Core.parseTime(el.value) !== el.value) el.dispatchEvent(new Event("change", { bubbles: true })); return; }
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const cur = Core.parseTime(el.value), step = e.key === "ArrowUp" ? 15 : -15;
    const v = cur ? toMin(cur) + step : Math.round(toMin(nowHM()) / 15) * 15; // ô trống: bắt đầu từ giờ hiện tại
    const n = (v + 1440) % 1440;
    el.value = `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
    el.dispatchEvent(new Event("change", { bubbles: true })); el.select();
  }, true);
  // ---- Giờ bắt đầu / kết thúc ----
  const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const addMin = (s, n) => { const v = Math.max(0, Math.min(toMin(s) + n, 23 * 60 + 59)); return `${pad(Math.floor(v / 60))}:${pad(v % 60)}`; };
  // Đổi giờ bắt đầu → giờ kết thúc dịch theo, giữ nguyên thời lượng (mặc định defMin phút)
  function wireEndTime(f, defMin) {
    let prev = f.time.value;
    const clear = () => { f.endTime.setCustomValidity(""); f.endTime.classList.remove("invalid"); };
    f.time.addEventListener("change", () => {
      clear();
      if (!f.time.value) { f.endTime.value = ""; prev = ""; return; }
      const dur = prev && f.endTime.value && toMin(f.endTime.value) > toMin(prev) ? toMin(f.endTime.value) - toMin(prev) : defMin;
      f.endTime.value = addMin(f.time.value, dur); prev = f.time.value;
    });
    f.endTime.addEventListener("change", () => { clear(); if (f.endTime.value === "00:00" && f.time.value) f.endTime.value = "23:59"; if (f.endTime.value && !f.time.value) { f.time.value = addMin(f.endTime.value, -defMin); prev = f.time.value; } });
  }
  // Giờ kết thúc phải sau giờ bắt đầu
  function checkEndTime(f) {
    if (f.endTime.value === "00:00" && f.time.value) f.endTime.value = "23:59"; // đến nửa đêm
    const a = f.time.value, b = f.endTime.value;
    let msg = "";
    if (b && !a) msg = "Chọn giờ bắt đầu trước";
    else if (a && b && toMin(b) <= toMin(a)) msg = "Giờ kết thúc phải sau giờ bắt đầu";
    const el = msg === "Chọn giờ bắt đầu trước" ? f.time : f.endTime;
    el.setCustomValidity(msg); el.classList.toggle("invalid", !!msg);
    if (msg) { el.reportValidity(); el.focus(); return false; }
    return true;
  }
  function wireShell(m, { onDelete, defMin = 60 }) {
    const f = m.querySelector("form.ev");
    m.querySelector('[data-ev="close"]').onclick = closeModal;
    const d = m.querySelector('[data-ev="del"]'); if (d && onDelete) d.onclick = onDelete;
    if (f.time && f.endTime) wireEndTime(f, defMin);
    if (f.allDay) {
      // Ô giờ luôn hiện: có giờ thì không phải cả ngày, để trống là cả ngày
      const last = [f.time.value, f.endTime.value];
      f.allDay.addEventListener("change", () => {
        if (f.allDay.checked) { last[0] = f.time.value; last[1] = f.endTime.value; f.time.value = f.endTime.value = ""; }
        else { f.time.value = last[0]; f.endTime.value = last[1]; f.time.focus(); }
      });
      [f.time, f.endTime].forEach(x => x.addEventListener("change", () => { f.allDay.checked = !f.time.value; }));
    }
    setTimeout(() => { if (!f.title.value) f.title.focus(); }, 0);
    return f;
  }
  function taskModal(t, presetDate, kind) {
    const isNew = !t;
    t = t || newTask({ date: presetDate || today(), ...(kind ? { kind } : {}) });
    const acc = t.gEmail ? accByEmail(t.gEmail) : (S.google.push ? pushAcc() : null);
    const pc = acc && (acc.calendars || []).find(c => c.primary);
    const cal = acc ? calLabel(pc ? pc.color : "var(--accent)", pc ? pc.summary : acc.email, acc.email) : calLabel("var(--accent)", "Wind (trên máy này)");
    const allDay = !t.time;
    const dest = acc && Core.wantsGTask(t) ? calLabel("var(--accent)", "Google Tasks", acc.email) : cal;
    openModal(evShell({
      id: "taskForm", title: t.title, canDelete: !isNew, saveLabel: isNew ? "Lưu" : "Lưu",
      headExtra: `<button type="button" class="icon-btn star ${t.star ? "on" : ""}" data-ev="star" data-tip="${t.star ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}">${t.star ? I.starOn : I.star}</button>`,
      rows:
        timeRow(t.date, allDay, t.time, t.endTime, "", true) +
        evRow(I.repeat, `<select class="in" name="repeat">${Object.entries(REPEAT).map(([k, v]) => `<option value="${k}" ${t.repeat === k ? "selected" : ""}>${v}</option>`).join("")}</select>`) +
        evRow(I.bell, `<select class="in" name="alert">${Object.entries(ALERTS).map(([k, v]) => `<option value="${k}" ${alertOf(t) === k ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="muted ev-hint" data-alert-hint></div>`, "ev-alert") +
        evRow(I.text, `<textarea class="in" name="note" placeholder="Thêm mô tả">${esc(t.note)}</textarea>`) +
        evRow(I.tag, `<select class="in" name="cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${t.cat === k ? "selected" : ""}>${v}</option>`).join("")}</select>`) +
        evRow(I.cal, dest, "ev-cal"),
    }), m => {
      let star = !!t.star;
      const f = wireShell(m, { onDelete: () => { closeModal(); removeTask(t); }, defMin: 30 });
      const sb = m.querySelector('[data-ev="star"]');
      sb.onclick = () => { star = !star; sb.classList.toggle("on", star); sb.innerHTML = star ? I.starOn : I.star; sb.dataset.tip = star ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"; showTip(sb); };
      if (!t.endTime && f.time.value) f.endTime.value = addMin(f.time.value, 30);
      // Gợi ý cho ô Thông báo: chỉ áp dụng khi việc có giờ cụ thể
      const hint = m.querySelector("[data-alert-hint]");
      const syncAlert = () => {
        const timed = !f.allDay.checked && f.time.value;
        f.alert.disabled = !timed;
        hint.textContent = !timed ? "Gõ giờ để được báo khi đến giờ"
          : f.alert.value === "repeat" ? `Phát nhạc + thông báo, nhắc lại mỗi ${repeatEvery()} phút đến khi bấm Tắt hoặc Xong`
          : f.alert.value === "once" ? "Phát nhạc + thông báo một lần khi đến giờ" : "";
      };
      ["change", "input"].forEach(ev => [f.allDay, f.time, f.alert].forEach(x => x.addEventListener(ev, syncAlert)));
      syncAlert();
      f.addEventListener("submit", e => {
        e.preventDefault();
        if (!f.allDay.checked && !checkEndTime(f)) return;
        const timed = !f.allDay.checked && f.time.value;
        if (timed && !f.endTime.value) f.endTime.value = addMin(f.time.value, 30);
        const oldWhen = t.date + " " + t.time;
        Object.assign(t, {
          title: f.title.value.trim(), note: f.note.value.trim(), date: f.date.value || null,
          time: timed ? f.time.value : "", endTime: timed ? f.endTime.value : "",
          repeat: f.repeat.value, cat: f.cat.value, star, alert: f.alert.value,
        });
        // đổi ngày/giờ → cho phép báo lại theo giờ mới
        if (!isNew && oldWhen !== t.date + " " + t.time) { delete S.notified[t.id + "|" + today()]; dismissAlarm(t.id + "|" + today()); }
        if (!t.date) t.repeat = "none";
        if (isNew) S.tasks.push(t);
        dirty(t);
        save(); closeModal(); render();
      });
    });
  }

  // ---------- GHI CHÚ ----------
  function renderNotes() {
    const q = UI.noteQuery.toLowerCase();
    const notes = S.notes.filter(n => !q || (n.title + " " + n.body).toLowerCase().includes(q))
      .sort((a, b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt));
    if (!UI.noteId || !S.notes.find(n => n.id === UI.noteId)) UI.noteId = notes[0] && notes[0].id;
    const cur = S.notes.find(n => n.id === UI.noteId);
    main.innerHTML = `
      <div class="page-head"><h1>Ghi chú</h1><div class="sub">${S.notes.length} ghi chú</div><div class="spacer"></div><button class="btn primary" data-act="newNote">+ Ghi chú mới</button></div>
      <div class="notes">
        <div class="panel note-list">
          <input class="input" id="noteSearch" placeholder="Tìm ghi chú…" value="${esc(UI.noteQuery)}" style="margin-bottom:10px"/>
          <div class="scroll" style="flex:1">${notes.map(n => `
            <div class="note-item ${n.id === UI.noteId ? "on" : ""}" data-act="openNote" data-id="${n.id}">
              <b>${n.pinned ? "📌 " : ""}${esc(n.title || "Không tiêu đề")}</b>
              <small>${esc((n.body || "").split("\n")[0] || "…")}</small>
              <small>${new Date(n.updatedAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</small>
            </div>`).join("") || `<div class="empty">Không tìm thấy</div>`}</div>
        </div>
        <div class="panel editor">${cur ? `
          <div class="row" style="margin-bottom:6px">
            <input class="title" id="noteTitle" value="${esc(cur.title)}" placeholder="Tiêu đề" style="flex:1"/>
            <button class="icon-btn" data-act="pinNote" title="${cur.pinned ? "Bỏ ghim" : "Ghim"}" style="${cur.pinned ? "color:var(--accent)" : ""}">${I.pin}</button>
            <button class="icon-btn" data-act="noteToTask" title="Tạo việc từ ghi chú">${I.task}</button>
            <button class="icon-btn del" data-act="delNote" title="Xoá">${I.trash}</button>
          </div>
          <textarea id="noteBody" placeholder="Viết gì đó…">${esc(cur.body)}</textarea>` : `<div class="empty">Chọn hoặc tạo một ghi chú</div>`}
        </div>
      </div>`;
    const s = $("#noteSearch");
    s.addEventListener("input", () => { UI.noteQuery = s.value; const pos = s.selectionStart; render(); const s2 = $("#noteSearch"); s2.focus(); s2.setSelectionRange(pos, pos); });
    if (cur) {
      const upd = () => { cur.title = $("#noteTitle").value; cur.body = $("#noteBody").value; cur.updatedAt = Date.now(); save(); };
      $("#noteTitle").addEventListener("input", upd);
      $("#noteBody").addEventListener("input", upd);
      $("#noteTitle").addEventListener("blur", () => render());
    }
  }
  function addNote(title = "", body = "") {
    const n = { id: uid(), title, body, pinned: false, updatedAt: Date.now() };
    S.notes.push(n); UI.noteId = n.id; save(); return n;
  }
  Object.assign(actions, {
    newNote: () => { addNote(); UI.noteQuery = ""; render(); $("#noteTitle").focus(); },
    openNote: el => { UI.noteId = el.dataset.id; render(); },
    pinNote: () => { const n = S.notes.find(x => x.id === UI.noteId); n.pinned = !n.pinned; Core.touch(n); save(); render(); },
    delNote: () => {
      const n = S.notes.find(x => x.id === UI.noteId); UI.noteId = null;
      removeWithUndo("notes", n, "Đã xoá ghi chú", n && n.title);
    },
    noteToTask: () => { const n = S.notes.find(x => x.id === UI.noteId); taskModal(null, today()); $("#taskForm [name=title]").value = n.title; $("#taskForm [name=note]").value = n.body.slice(0, 300); },
  });

  // ---------- THÓI QUEN ----------
  // Tuần bắt đầu từ thứ Hai
  const weekStart = ds => { const d = parse(ds); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
  const weekOf = mon => [...Array(7)].map((_, i) => addDays(mon, i));
  const monthDays = ym => { const [y, m] = ym.split("-").map(Number); return [...Array(new Date(y, m, 0).getDate())].map((_, i) => `${ym}-${pad(i + 1)}`); };
  const hFreq = h => h.freq === "weekly" ? "weekly" : "daily";
  const hGroups = () => [["daily", "Hằng ngày"], ["weekly", "Theo tuần"]].map(([k, name]) => [name, S.habits.filter(h => hFreq(h) === k)]).filter(g => g[1].length);
  function streak(h) {
    let n = 0, ds = today();
    if (!h.log[ds]) ds = addDays(ds, -1);
    while (h.log[ds]) { n++; ds = addDays(ds, -1); }
    return n;
  }
  // Tỷ lệ đạt trong tháng, chỉ tính tới hôm nay: thói quen hằng ngày tính theo ngày, theo tuần thì tuần nào có ít nhất 1 lần là đạt
  function hMonthStat(h, ym) {
    const td = today();
    // Bắt đầu tính từ ngày tạo thói quen, hoặc ngày tick sớm nhất nếu có tick trước đó
    const born = [h.createdAt ? ymd(new Date(h.createdAt)) : "", ...Object.keys(h.log)].filter(Boolean).sort()[0] || "";
    const days = monthDays(ym).filter(d => d <= td && (!born || d >= born));
    if (hFreq(h) === "daily") return { done: days.filter(d => h.log[d]).length, total: days.length };
    const weeks = [...new Set(days.map(weekStart))];
    return { done: weeks.filter(w => weekOf(w).some(d => h.log[d])).length, total: weeks.length };
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  function renderHabits() {
    const td = today();
    UI.hTab ||= "week"; UI.hWeek ||= weekStart(td); UI.hMonth ||= td.slice(0, 7);
    const isWeek = UI.hTab === "week";
    const days = isWeek ? weekOf(UI.hWeek) : monthDays(UI.hMonth);
    const ym = isWeek ? UI.hWeek.slice(0, 7) : UI.hMonth;
    const [yy, mm] = ym.split("-").map(Number);
    const doneToday = S.habits.filter(h => h.log[td]).length;
    const short = ds => { const d = parse(ds); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`; };
    const range = isWeek ? `${short(days[0])} — ${short(days[6])}` : `Tháng ${mm} · ${yy}`;
    const cell = (h, d) => `<button class="hc ${h.log[d] ? "on" : ""} ${d === td ? "today" : ""}" data-act="hTick" data-id="${h.id}" data-ds="${d}" ${d > td ? "disabled" : ""} title="${vnDate(d)}"></button>`;
    const reach = h => {
      if (!isWeek) { const s = hMonthStat(h, UI.hMonth); return `${pct(s.done, s.total)}%`; }
      const k = days.filter(d => h.log[d]).length;
      return hFreq(h) === "daily" ? `${k}/7` : `${Math.min(k, 1)}/1`;
    };
    const table = !S.habits.length ? `<div class="empty">Chưa có thói quen nào. Bắt đầu với một thói quen thật nhỏ.</div>` : `
      <div class="htable-wrap"><table class="htable ${isWeek ? "wk" : "mo"}">
        <thead><tr><th class="nm">Thói quen</th>${days.map(d => { const x = parse(d); return `<th class="${d === td ? "today" : ""}">${isWeek ? WD_SHORT[(x.getDay() + 6) % 7] + "<br>" : ""}${x.getDate()}</th>`; }).join("")}<th class="reach">Đạt</th></tr></thead>
        <tbody>${hGroups().map(([name, list]) => `
          <tr class="grp"><td colspan="${days.length + 2}"><span>${name}</span></td></tr>
          ${list.map(h => `<tr>
            <td class="nm"><button class="hname" data-act="editHabit" data-id="${h.id}" title="Sửa hoặc xoá"><span class="emo">${esc(h.icon || "🌱")}</span><span class="t">${esc(h.name)}</span>${streak(h) > 1 ? `<span class="fire" title="Chuỗi ngày liên tục">🔥${streak(h)}</span>` : ""}</button></td>
            ${days.map(d => `<td>${cell(h, d)}</td>`).join("")}
            <td class="reach">${reach(h)}</td></tr>`).join("")}`).join("")}
        </tbody></table></div>
      <div class="hint">Bấm vào tên thói quen để sửa hoặc xoá.</div>`;
    // Thống kê tháng
    const stats = S.habits.map(h => [h, hMonthStat(h, ym)]);
    const sumD = stats.reduce((a, [, s]) => a + s.done, 0), sumT = stats.reduce((a, [, s]) => a + s.total, 0);
    const mDays = monthDays(ym), maxN = Math.max(1, S.habits.length);
    main.innerHTML = `
      <div class="page-head"><h1>Thói quen</h1><div class="sub">${dayLabel(td)}, ${short(td)} · hôm nay ${doneToday}/${S.habits.length} xong · mỗi ngày tiến một chút là đủ rồi</div><div class="spacer"></div><button class="btn primary" data-act="newHabit">+ Thói quen mới</button></div>
      <div class="scroll hpage" style="flex:1">
        <div class="panel hmain">
          <div class="hbar">
            <div class="seg"><button class="${isWeek ? "on" : ""}" data-act="hTab" data-v="week">Theo tuần</button><button class="${isWeek ? "" : "on"}" data-act="hTab" data-v="month">Theo tháng</button></div>
            <div class="hnav"><button class="icon-btn" data-act="hNav" data-v="-1" title="Trước">‹</button><span>${range}</span><button class="icon-btn" data-act="hNav" data-v="1" title="Sau">›</button>
              ${(isWeek ? UI.hWeek !== weekStart(td) : UI.hMonth !== td.slice(0, 7)) ? `<button class="btn tiny" data-act="hNav" data-v="0">Hôm nay</button>` : ""}</div>
          </div>
          ${table}
        </div>
        ${S.habits.length ? `<div class="hstats">
          <div class="panel hpanel"><h3>⭐ Tháng ${mm}: ${pct(sumD, sumT)}%</h3>
            ${stats.map(([h, s]) => `<div class="hrate"><span class="t">${esc(h.icon || "🌱")} ${esc(h.name)}</span><div class="bar"><i style="width:${pct(s.done, s.total)}%"></i></div><b>${pct(s.done, s.total)}%</b></div>`).join("")}
          </div>
          <div class="panel hpanel"><h3>🌱 Số thói quen xong mỗi ngày</h3>
            <div class="hchart">${mDays.map(d => { const n = S.habits.filter(h => h.log[d]).length; return `<div class="col ${d === td ? "today" : ""} ${d > td ? "future" : ""}" title="${vnDate(d)}: ${n}/${S.habits.length}"><i style="height:${n / maxN * 100}%"></i><small>${parse(d).getDate() % 5 === 0 || d.endsWith("-01") ? parse(d).getDate() : ""}</small></div>`; }).join("")}</div>
          </div>
        </div>` : ""}
      </div>`;
  }
  function habitModal(h) {
    const isNew = !h;
    openModal(`<h2>${isNew ? "Thói quen mới" : "Sửa thói quen"}</h2><form class="stack" id="hf">
        <div class="row"><div class="field" style="width:90px"><label>Biểu tượng</label><input class="input" name="icon" value="${esc(h ? h.icon || "🌱" : "🌱")}" maxlength="4"/></div>
        <div class="field" style="flex:1"><label>Tên thói quen</label><input class="input" name="name" placeholder="VD: Thiền 5 phút" value="${h ? esc(h.name) : ""}" required/></div></div>
        <div class="field"><label>Tần suất</label><select class="input" name="freq"><option value="daily" ${!h || hFreq(h) === "daily" ? "selected" : ""}>Hằng ngày</option><option value="weekly" ${h && hFreq(h) === "weekly" ? "selected" : ""}>Theo tuần (ít nhất 1 lần/tuần)</option></select></div>
        <div class="foot">${isNew ? "" : `<button type="button" class="btn danger" id="hd" style="margin-right:auto">Xoá</button>`}<button type="button" class="btn" id="hc">Huỷ</button><button class="btn primary">${isNew ? "Thêm" : "Lưu"}</button></div></form>`, m => {
      $("#hc", m).onclick = closeModal;
      const del = $("#hd", m);
      if (del) del.onclick = () => { closeModal(); removeWithUndo("habits", h, "Đã xoá thói quen", h.name); };
      $("#hf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        const o = { name: f.get("name").trim(), icon: f.get("icon") || "🌱", freq: f.get("freq") };
        if (isNew) S.habits.push({ id: uid(), ...o, log: {}, logAt: {}, createdAt: Date.now(), updatedAt: Date.now() });
        else { Object.assign(h, o); Core.touch(h); }
        save(); closeModal(); render();
      });
      setTimeout(() => $("[name=name]", m).focus());
    });
  }
  Object.assign(actions, {
    // Ghi cả giờ tick / bỏ tick của từng ngày (logAt) để sau này gộp dữ liệu giữa các máy theo từng ngày.
    // Không đổi updatedAt của thói quen: updatedAt chỉ dành cho tên, biểu tượng và tần suất.
    hTick: el => {
      const h = S.habits.find(x => x.id === el.dataset.id); const d = el.dataset.ds;
      if (!h || d > today()) return;
      h.log[d] ? delete h.log[d] : (h.log[d] = true);
      (h.logAt ||= {})[d] = Date.now();
      save(); render();
    },
    hTab: el => { UI.hTab = el.dataset.v; render(); },
    hNav: el => {
      const n = +el.dataset.v, td = today();
      if (UI.hTab === "week") UI.hWeek = n ? addDays(UI.hWeek, 7 * n) : weekStart(td);
      else if (!n) UI.hMonth = td.slice(0, 7);
      else { const [y, m] = UI.hMonth.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); UI.hMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }
      render();
    },
    editHabit: el => habitModal(S.habits.find(x => x.id === el.dataset.id)),
    newHabit: () => habitModal(null),
  });

  // ---------- HỌC TẬP: môn học → nhiệm vụ → buổi học ----------
  const STUDY_WINDOW = 14; // số ngày tới có buổi học được đưa sang Kế hoạch
  const PRIO = { 1: "Cao", 2: "Vừa", 3: "Thấp" };
  const STATE_LABEL = { active: "Đang học", waiting: "Đang chờ", paused: "Tạm dừng", done: "Đã xong", empty: "Chưa có buổi" };
  const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
  let studyState = {};
  Object.assign(UI, { studyTab: "today", studyOpen: {} });
  const studyCfg = () => S.settings.study;
  const courseOf = id => S.courses.find(c => c.id === id);
  const questOf = id => S.quests.find(q => q.id === id);
  const sessionOf = id => S.sessions.find(s => s.id === id);
  const byCourseOrder = (a, b) => (a.priority || 2) - (b.priority || 2) || (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0);
  const questsOf = c => S.quests.filter(q => q.courseId === c.id).sort((a, b) => (a.order || 0) - (b.order || 0));
  const sessionsOfQuest = q => S.sessions.filter(s => s.questId === q.id).sort((a, b) => (a.order || 0) - (b.order || 0));
  const sessWhat = s => s.what || (questOf(s.questId) || {}).title || "Buổi học";
  const sessTitle = s => `📚 ${(courseOf(s.courseId) || {}).title || "Học"}: ${sessWhat(s)}`;
  const bySlot = (a, b) => (a.date || "").localeCompare(b.date || "") || (a.time || "99").localeCompare(b.time || "99");
  // Dấu của việc liên kết ở lần đồng bộ trước: khác đi nghĩa là người dùng vừa sửa việc (ở Kế hoạch hoặc trên Google)
  const linkKey = t => [t.date || "", t.time || "", !!t.done].join("|");
  const newSession = (q, what, order) => ({ id: uid(), courseId: q.courseId, questId: q.id, what, order, done: false, doneAt: null, date: null, time: "",
    pin: null, pinTime: "", hold: false, taskId: null, link: null, createdAt: Date.now(), updatedAt: Date.now() });

  // Bỏ việc liên kết của một buổi học: việc chưa xong thì xoá (cả trên Google), việc đã xong giữ lại làm lịch sử
  function unlinkSession(s) {
    const t = s.taskId && findTask(s.taskId);
    s.taskId = null; s.link = null;
    if (!t) return;
    if (t.done) { delete t.sessionId; return; }
    queueGoogleDelete(t); Core.removeItem(S, "tasks", t.id);
  }
  // Xếp lịch buổi học và nối với Kế hoạch. Chạy mỗi lần lưu, khi mở app và khi qua ngày.
  function reconcileStudy() {
    if (!S.sessions || !S.settings.study) return;
    const td = today(), cfg = studyCfg();
    // 1) Việc liên kết vừa được sửa ở Kế hoạch hoặc trên Google -> cập nhật buổi học
    for (const t of S.tasks.slice()) {
      if (!t.sessionId) continue;
      const s = sessionOf(t.sessionId);
      if (!s) { if (t.done) delete t.sessionId; else { queueGoogleDelete(t); Core.removeItem(S, "tasks", t.id); } continue; }
      if (s.taskId !== t.id) { // hoàn tác xoá việc, hoặc việc vừa đến từ máy khác: nối lại, không coi là dời tay
        s.taskId = t.id;
        if (t.done && !s.done) { s.done = true; s.doneAt = t.doneAt || Date.now(); s.date = t.date || s.date; }
        if (s.hold && t.date && !t.done) { s.hold = false; s.pin = null; }
        s.link = linkKey(t); continue;
      }
      if (s.link === linkKey(t)) continue;
      const [d0, t0, done0] = (s.link || "||false").split("|");
      if (!!t.done !== (done0 === "true")) { s.done = !!t.done; s.doneAt = t.done ? (t.doneAt || Date.now()) : null; }
      if (!t.date) { if (!s.done) { s.hold = true; s.pin = null; } }
      else if (t.date !== d0 || (t.time || "") !== t0) {
        if (s.fixed) { // lịch của wind-interview: chỉ đổi được giờ
          if (!s.done) s.pinTime = t.time || "";
          if (t.date !== d0) setTimeout(() => toast("Buổi ôn giữ ngày gốc", "Ngày học theo lịch của wind-interview"), 400);
        }
        else if (s.done) { s.date = t.date; s.time = t.time || ""; }
        else { s.pin = t.date; s.pinTime = t.time || ""; s.hold = false; } // dời tay: giữ ngày này
      }
      s.link = linkKey(t); Core.touch(s);
    }
    // 2) Việc liên kết đã bị xoá (ở Kế hoạch hoặc trên Google) -> buổi học về "chưa xếp lịch"
    for (const s of S.sessions) if (s.taskId && !findTask(s.taskId)) {
      s.taskId = null; s.link = null;
      if (!s.done) { s.hold = true; s.pin = null; }
      Core.touch(s);
    }
    // 3) Xếp ngày cho các buổi chưa xong
    const r = Core.scheduleStudy({ courses: S.courses, quests: S.quests, sessions: S.sessions, study: cfg, today: td });
    studyState = r.state;
    for (const s of S.sessions) if (!s.done) { s.date = r.dates[s.id] || null; s.time = s.date ? (r.times[s.id] || "") : ""; }
    // 4) Đưa buổi học 14 ngày tới sang Kế hoạch (rồi lên Google Calendar nếu đang bật đẩy lên)
    const end = addDays(td, STUDY_WINDOW - 1);
    for (const s of S.sessions) {
      let t = s.taskId && findTask(s.taskId);
      const want = cfg.toPlan && !s.done && !s.hold && s.date && (s.date >= td || s.fixed) && s.date <= end;
      if (!want && !t) continue;
      if (!want && !s.done) { if (!s.hold) unlinkSession(s); continue; }
      if (!t) {
        const id = "st-" + s.id;
        t = findTask(id);
        if (t) t.sessionId = s.id;
        else { t = newTask({ id, cat: "study", sessionId: s.id, kind: "event" }); S.tasks.push(t); S.removed.tasks = (S.removed.tasks || []).filter(x => x.id !== id); }
        s.taskId = t.id;
      }
      const v = { title: sessTitle(s), date: s.date || t.date, time: s.time || "", endTime: s.time ? addMin(s.time, Number(cfg.minutes) || 50) : "", done: !!s.done };
      if (Object.keys(v).some(k => (t[k] || "") !== (v[k] || ""))) {
        Object.assign(t, v); t.doneAt = v.done ? (t.doneAt || s.doneAt || Date.now()) : null; dirty(t);
      }
      s.link = linkKey(t);
    }
  }

  // ---------- HỌC TẬP: giao diện ----------
  function sessWhen(s) {
    const c = courseOf(s.courseId);
    if (s.done) return s.date ? "Xong " + vnDate(s.date) : "Đã xong";
    if (s.hold) return "Chưa xếp lịch";
    if (c && c.paused) return "Tạm dừng";
    if (!s.date) return "Chờ xếp lịch";
    return `${dayLabel(s.date)} ${vnDate(s.date).slice(0, 5)}${s.time ? " · " + s.time : ""}${s.pin ? " · đã dời" : ""}`;
  }
  function sessRow(s, { start } = {}) {
    const c = courseOf(s.courseId) || {}, q = questOf(s.questId) || {};
    const sub = [c.title, s.what && q.title !== s.what ? q.title : "", s.time, ivProg(s), s.pin && !s.done ? "đã dời" : ""].filter(Boolean).join(" · ");
    return `<div class="sess ${s.done ? "done" : ""} p${c.priority || 2}">
      <button class="check ${s.done ? "done" : ""}" data-act="sessDone" data-id="${s.id}" title="${s.done ? "Bỏ đánh dấu xong" : "Xong buổi này"}">✓</button>
      <div class="t"><b>${esc(sessWhat(s))}</b><small>${esc(sub)}</small></div>
      ${start && !s.done ? `<button class="btn primary tiny" data-act="sessStart" data-id="${s.id}">${I.focus} Bắt đầu</button>` : ""}
      <button class="icon-btn" data-act="sessEdit" data-id="${s.id}" title="Sửa buổi học">${I.edit}</button>
    </div>`;
  }
  function studyToday(td) {
    if (!S.courses.length) return `<div class="empty study-empty"><h3>Chưa có môn học nào</h3>
      <p>Tạo một môn, chia thành các nhiệm vụ và buổi học. Wind tự xếp buổi học vào các ngày bạn chọn và đưa sang Kế hoạch.</p>
      <div class="row" style="justify-content:center"><button class="btn primary" data-act="newCourse">+ Môn học đầu tiên</button>${S.goals.length ? `<button class="btn" data-act="studyTab" data-v="goals">Chuyển từ mục tiêu cũ</button>` : ""}</div></div>`;
    const todays = S.sessions.filter(s => s.date === td).sort(bySlot);
    const late = S.sessions.filter(s => !s.done && !s.fixed && s.date && s.date < td);
    const behind = S.sessions.filter(s => !s.done && s.fixed && s.date && s.date < td).sort(bySlot);
    const next = S.sessions.filter(s => !s.done && s.date && s.date > td && s.date <= addDays(td, STUDY_WINDOW - 1)).sort(bySlot);
    const held = S.sessions.filter(s => !s.done && s.hold && courseOf(s.courseId));
    const days = [...new Set(next.map(s => s.date))];
    const cfg = studyCfg();
    const courses = S.courses.slice().sort(byCourseOrder).filter(c => ["active", "waiting", "paused"].includes(studyState[c.id]));
    return `<div class="study-today">
      <div class="panel st-col">
        <h3>Hôm nay <span class="muted">${WD[parse(td).getDay()]}, ${vnDate(td)}</span></h3>
        ${todays.map(s => sessRow(s, { start: true })).join("") || `<div class="muted st-none">${cfg.days.includes(parse(td).getDay()) ? "Không còn buổi nào hôm nay 🎉" : "Hôm nay không phải ngày học."}</div>`}
        ${behind.length ? `<h4>Quá ngày, cần học bù <span class="muted">${behind.length}</span></h4>${behind.map(s => sessRow(s, { start: true })).join("")}` : ""}
        ${late.length ? `<div class="muted">${late.length} buổi lỡ sẽ được dời sang ngày học tới.</div>` : ""}
        ${held.length ? `<h4>Chưa xếp lịch <span class="muted">${held.length}</span></h4>
          ${held.map(s => `<div class="sess hold"><div class="t"><b>${esc(sessWhat(s))}</b><small>${esc((courseOf(s.courseId) || {}).title || "")}</small></div>
            <button class="btn tiny" data-act="sessUnhold" data-id="${s.id}">Xếp lịch lại</button></div>`).join("")}` : ""}
      </div>
      <div class="panel st-col">
        <h3>Sắp tới <span class="muted">${next.length} buổi · ${STUDY_WINDOW} ngày</span></h3>
        ${days.map(d => `<h4>${dayLabel(d)} <span class="muted">${vnDate(d)}</span></h4>${next.filter(s => s.date === d).map(s => sessRow(s)).join("")}`).join("")
          || `<div class="muted st-none">${cfg.days.length ? "Chưa có buổi nào trong 14 ngày tới." : "Chưa chọn ngày học. Bấm Lịch học để chọn."}</div>`}
      </div>
      <div class="panel st-col st-courses">
        <h3>Môn đang theo</h3>
        ${courses.map(c => { const ss = S.sessions.filter(s => s.courseId === c.id), d = ss.filter(s => s.done).length, pct = ss.length ? Math.round(d / ss.length * 100) : 0;
          return `<div class="st-course" data-act="openCourse" data-id="${c.id}"><div class="row"><b style="flex:1">${esc(c.title)}</b><span class="badge st st-${studyState[c.id]}">${STATE_LABEL[studyState[c.id]]}</span></div>
            <div class="row"><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><small class="muted">${d}/${ss.length}</small></div></div>`; }).join("") || `<div class="muted st-none">Các môn đã học xong.</div>`}
        <div class="muted st-rule">${cfg.days.length ? `Học ${WEEK_ORDER.filter(d => cfg.days.includes(d)).map(d => WD_SHORT[(d + 6) % 7]).join(", ")} · ${cfg.perDay} buổi/ngày · từ ${cfg.time} · ${cfg.minutes} phút` : "Chưa chọn ngày học"} · tối đa ${cfg.maxActive} môn cùng lúc</div>
      </div>
    </div>`;
  }
  function courseCard(c) {
    const qs = questsOf(c), ss = S.sessions.filter(s => s.courseId === c.id);
    const done = ss.filter(s => s.done).length, pct = ss.length ? Math.round(done / ss.length * 100) : 0;
    const next = ss.filter(s => !s.done && s.date).sort(bySlot)[0];
    const st = studyState[c.id] || "empty", open = UI.studyOpen[c.id];
    return `<div class="panel course p${c.priority || 2}" id="course-${c.id}">
      <div class="row"><h3 style="flex:1">${esc(c.title)}</h3>
        <button class="icon-btn" data-act="courseOutline" data-id="${c.id}" title="Dán danh sách nhiệm vụ">${I.text}</button>
        <button class="icon-btn" data-act="editCourse" data-id="${c.id}" title="Sửa môn">${I.edit}</button>
        <button class="icon-btn del" data-act="delCourse" data-id="${c.id}" title="Xoá môn">${I.trash}</button></div>
      <div class="meta"><span class="badge st st-${st}">${STATE_LABEL[st]}</span><span class="badge cat">Ưu tiên ${PRIO[c.priority || 2].toLowerCase()}</span>
        ${st !== "done" && st !== "empty" ? `<button class="btn tiny" data-act="pauseCourse" data-id="${c.id}">${c.paused ? "Học tiếp" : "Tạm dừng"}</button>` : ""}</div>
      ${c.desc ? `<div class="muted">${esc(c.desc)}</div>` : ""}
      <div class="row"><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>
      <div class="meta">${done}/${ss.length} buổi · ${qs.length} nhiệm vụ${next ? ` · buổi tới: ${esc(sessWhen(next))}` : ""}${courseEta(c) && st !== "done" ? ` · ${esc(courseEta(c))}` : ""}</div>
      ${courseMap(c)}
      <button class="btn tiny st-toggle" data-act="courseOpen" data-id="${c.id}">${open ? "▴ Thu gọn" : "▾ Xem nhiệm vụ và buổi học"}</button>
      ${open ? `<div class="quests">${qs.map(q => {
        const qss = sessionsOfQuest(q), qd = qss.filter(s => s.done).length;
        return `<div class="quest ${qss.length && qd === qss.length ? "done" : ""}">
          <div class="q-head"><b>${esc(q.title)}</b><small class="muted">${qd}/${qss.length}</small>
            <button class="icon-btn" data-act="questEdit" data-id="${q.id}" title="Sửa nhiệm vụ">${I.edit}</button>
            <button class="icon-btn del" data-act="questDel" data-id="${q.id}" title="Xoá nhiệm vụ">${I.trash}</button></div>
          ${q.evidence ? `<div class="q-ev">📎 ${esc(q.evidence)}</div>` : ""}
          ${qss.map(s => `<div class="step ${s.done ? "done" : ""}">
            <button class="check sm ${s.done ? "done" : ""}" data-act="sessDone" data-id="${s.id}">✓</button>
            <span>${esc(sessWhat(s))}</span><small class="muted">${esc(sessWhen(s))}</small>
            <button class="icon-btn" data-act="sessEdit" data-id="${s.id}" title="Sửa buổi học">${I.edit}</button>
            <button class="icon-btn del" data-act="sessDel" data-id="${s.id}" title="Xoá buổi học">${I.x}</button></div>`).join("")}
          <input class="input step-input sess-input" data-q="${q.id}" placeholder="+ Thêm buổi học rồi Enter"/>
        </div>`; }).join("")}
        <input class="input step-input quest-input" data-c="${c.id}" placeholder="+ Thêm nhiệm vụ rồi Enter"/></div>` : ""}
    </div>`;
  }
  function studyGoals() {
    return `<div class="goals">
      ${S.goals.map(g => {
        const done = g.steps.filter(s => s.done).length, pct = g.steps.length ? Math.round(done / g.steps.length * 100) : 0;
        const left = g.deadline ? Math.ceil((parse(g.deadline) - parse(today())) / 864e5) : null;
        return `<div class="panel goal">
          <div class="row"><h3 style="flex:1">${esc(g.title)}</h3><button class="icon-btn" data-act="goalToCourse" data-id="${g.id}" title="Chuyển thành môn học">${I.repeat}</button><button class="icon-btn" data-act="editGoal" data-id="${g.id}" title="Sửa">${I.edit}</button><button class="icon-btn del" data-act="delGoal" data-id="${g.id}" title="Xoá">${I.trash}</button></div>
          ${g.desc ? `<div class="muted">${esc(g.desc)}</div>` : ""}
          <div class="row"><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>
          <div class="meta">${done}/${g.steps.length} bước${left != null ? ` · ${left >= 0 ? `còn ${left} ngày (hạn ${vnDate(g.deadline)})` : `<span style="color:var(--warn)">trễ ${-left} ngày</span>`}` : ""}</div>
          <div>${g.steps.map(s => `<div class="step ${s.done ? "done" : ""}">
            <button class="check sm ${s.done ? "done" : ""}" data-act="stepTick" data-g="${g.id}" data-s="${s.id}">✓</button>
            <span>${esc(s.text)}</span>
            <button class="icon-btn" data-act="stepToTask" data-g="${g.id}" data-s="${s.id}" title="Đưa vào kế hoạch hôm nay">${I.cal}</button>
            <button class="icon-btn del" data-act="stepDel" data-g="${g.id}" data-s="${s.id}" title="Xoá bước">${I.x}</button></div>`).join("")}</div>
          <input class="input step-input goal-input" data-g="${g.id}" placeholder="+ Thêm bước rồi Enter"/>
          <button class="btn tiny" data-act="goalToCourse" data-id="${g.id}">Chuyển thành môn học</button>
        </div>`;
      }).join("") || `<div class="empty">Mục tiêu kiểu cũ: một danh sách bước. Nên dùng Môn học để Wind tự xếp lịch học.</div>`}
    </div>`;
  }
  function renderStudy() {
    const td = today(), tab = UI.studyTab;
    const active = Object.values(studyState).filter(v => v === "active").length;
    const left = S.sessions.filter(s => s.date === td && !s.done).length;
    const sub = tab === "goals" ? `${S.goals.length} mục tiêu` : `${S.courses.length} môn · ${active} đang học · ${left ? `${left} buổi hôm nay` : "hôm nay xong rồi"}`;
    const tabs = [["today", "Hôm nay"], ["courses", "Môn học"], ["goals", "Mục tiêu"]];
    main.innerHTML = `
      <div class="page-head"><h1>Môn học</h1><div class="sub">${sub}</div><div class="spacer"></div>
        <div class="seg">${tabs.map(([k, v]) => `<button class="${tab === k ? "on" : ""}" data-act="studyTab" data-v="${k}">${v}</button>`).join("")}</div>
        ${tab === "goals" ? `<button class="btn primary" data-act="newGoal">+ Mục tiêu</button>` : `<div class="row" style="gap:10px"><button class="btn" data-act="studyCfg">Lịch học</button><button class="btn primary" data-act="newCourse">+ Môn học</button></div>`}</div>
      <div class="scroll" style="flex:1" data-keep-scroll="study-${tab}">
        ${tab === "today" ? studyToday(td) : tab === "goals" ? studyGoals() : `${roadmap()}<div class="courses">${S.courses.slice().sort(byCourseOrder).map(courseCard).join("")
          || `<div class="empty">Chưa có môn học. Bấm <b>+ Môn học</b>, có thể dán sẵn danh sách nhiệm vụ.</div>`}</div>`}
      </div>`;
    const onEnter = (sel, fn) => main.querySelectorAll(sel).forEach(inp => inp.addEventListener("keydown", e => {
      if (e.key !== "Enter" || !inp.value.trim()) return;
      const again = fn(inp, inp.value.trim()); save(); render();
      const el = again && main.querySelector(again); el && el.focus();
    }));
    wireRoadmap();
    onEnter(".goal-input", (inp, text) => { const g = S.goals.find(x => x.id === inp.dataset.g); g.steps.push({ id: uid(), text, done: false }); Core.touch(g); return `.goal-input[data-g="${g.id}"]`; });
    onEnter(".quest-input", (inp, text) => {
      const c = courseOf(inp.dataset.c), now = Date.now();
      const q = { id: uid(), courseId: c.id, title: text, evidence: "", order: questsOf(c).reduce((m, x) => Math.max(m, (x.order || 0) + 1), 0), createdAt: now, updatedAt: now };
      S.quests.push(q); S.sessions.push(newSession(q, "", 0)); Core.touch(c);
      return `.quest-input[data-c="${c.id}"]`;
    });
    onEnter(".sess-input", (inp, text) => {
      const q = questOf(inp.dataset.q), list = sessionsOfQuest(q);
      S.sessions.push(newSession(q, text, list.reduce((m, x) => Math.max(m, (x.order || 0) + 1), 0)));
      return `.sess-input[data-q="${q.id}"]`;
    });
  }

  // Thêm nhiệm vụ và buổi học từ danh sách dán vào
  function addOutline(c, text) {
    const items = Core.parseOutline(text), now = Date.now();
    let order = questsOf(c).reduce((m, x) => Math.max(m, (x.order || 0) + 1), 0);
    for (const it of items) {
      const q = { id: uid(), courseId: c.id, title: it.title, evidence: "", order: order++, createdAt: now, updatedAt: now };
      S.quests.push(q);
      it.sessions.forEach((w, i) => S.sessions.push(newSession(q, w === it.title ? "" : w, i)));
    }
    return items;
  }
  const OUTLINE_HINT = "Ngữ pháp cơ bản&#10;- Thì hiện tại đơn&#10;- Thì quá khứ đơn&#10;Luyện nghe&#10;- Nghe podcast 20 phút&#10;Thi thử";
  const outlineHelp = `<small class="muted">Mỗi dòng là một nhiệm vụ. Dòng bắt đầu bằng dấu "-" (hoặc thụt lề) là một buổi học của nhiệm vụ phía trên. Nhiệm vụ không có buổi nào thì được 1 buổi.</small>`;
  function courseModal(c) {
    const isNew = !c;
    c = c || { id: uid(), title: "", desc: "", priority: 2, paused: false, order: S.courses.length, createdAt: Date.now() };
    openModal(`<h2>${isNew ? "Môn học mới" : "Sửa môn học"}</h2><form class="stack" id="cf">
      <div class="field"><label>Tên môn</label><input class="input" name="title" value="${esc(c.title)}" required placeholder="VD: Tiếng Anh giao tiếp"/></div>
      <div class="field"><label>Mô tả</label><textarea class="input" name="desc" placeholder="Mục tiêu, tài liệu…">${esc(c.desc)}</textarea></div>
      <div class="row" style="align-items:flex-end"><div class="field" style="flex:1"><label>Ưu tiên</label><select class="input" name="priority">${[1, 2, 3].map(p => `<option value="${p}" ${(c.priority || 2) === p ? "selected" : ""}>${PRIO[p]}${p === 1 ? " (học trước)" : ""}</option>`).join("")}</select></div>
        <label class="chk" style="padding-bottom:12px"><input type="checkbox" name="paused" ${c.paused ? "checked" : ""}/> Tạm dừng môn này</label></div>
      ${isNew ? `<div class="field"><label class="row" style="justify-content:space-between">Nhiệm vụ và buổi học (có thể bỏ trống)<button type="button" class="btn tiny" data-ai-outline>✨ AI gợi ý</button></label><textarea class="input" name="outline" rows="7" placeholder="${OUTLINE_HINT}"></textarea>${outlineHelp}</div>` : ""}
      <div class="foot"><button type="button" class="btn" id="cc">Huỷ</button><button class="btn primary">${isNew ? "Tạo môn" : "Lưu"}</button></div></form>`, m => {
      $("#cc", m).onclick = closeModal;
      wireAiOutline(m, () => $("input[name=title]", m).value.trim(), () => $("textarea[name=desc]", m).value.trim());
      $("#cf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        Object.assign(c, { title: f.get("title").trim(), desc: f.get("desc").trim(), priority: Number(f.get("priority")) || 2, paused: !!f.get("paused") }); Core.touch(c);
        if (isNew) { S.courses.push(c); addOutline(c, f.get("outline")); UI.studyOpen[c.id] = true; }
        save(); closeModal(); render();
      });
    });
  }
  function outlineModal(c) {
    openModal(`<h2>Dán danh sách · ${esc(c.title)}</h2><form class="stack" id="of">
      <div class="field"><label class="row" style="justify-content:space-between">Nhiệm vụ và buổi học<button type="button" class="btn tiny" data-ai-outline>✨ AI gợi ý</button></label><textarea class="input" name="outline" rows="10" required placeholder="${OUTLINE_HINT}"></textarea>${outlineHelp}</div>
      <div class="muted" id="ofPrev"></div>
      <div class="foot"><button type="button" class="btn" id="oc">Huỷ</button><button class="btn primary">Thêm vào môn</button></div></form>`, m => {
      $("#oc", m).onclick = closeModal;
      wireAiOutline(m, () => c.title, () => c.desc || "");
      const ta = $("textarea", m), prev = $("#ofPrev", m);
      ta.addEventListener("input", () => { const it = Core.parseOutline(ta.value); prev.textContent = it.length ? `Sẽ thêm ${it.length} nhiệm vụ, ${it.reduce((a, q) => a + q.sessions.length, 0)} buổi học.` : ""; });
      $("#of", m).addEventListener("submit", e => {
        e.preventDefault(); const it = addOutline(c, ta.value); Core.touch(c); UI.studyOpen[c.id] = true;
        save(); closeModal(); render(); toast("Đã thêm vào " + c.title, `${it.length} nhiệm vụ`);
      });
    });
  }
  function questModal(q) {
    openModal(`<h2>Sửa nhiệm vụ</h2><form class="stack" id="qf">
      <div class="field"><label>Nhiệm vụ</label><input class="input" name="title" value="${esc(q.title)}" required/></div>
      <div class="field"><label>Bằng chứng hoàn thành</label><textarea class="input" name="evidence" placeholder="Link bài làm, chứng chỉ, ghi chú kết quả…">${esc(q.evidence || "")}</textarea></div>
      <div class="foot"><button type="button" class="btn" id="qc">Huỷ</button><button class="btn primary">Lưu</button></div></form>`, m => {
      $("#qc", m).onclick = closeModal;
      $("#qf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        Object.assign(q, { title: f.get("title").trim(), evidence: f.get("evidence").trim() }); Core.touch(q);
        save(); closeModal(); render();
      });
    });
  }
  function sessionModal(s) {
    const q = questOf(s.questId) || {}, c = courseOf(s.courseId) || {};
    openModal(`<h2>Buổi học</h2><div class="muted" style="margin:-10px 0 14px">${esc(c.title || "")} · ${esc(q.title || "")}</div><form class="stack" id="sf">
      <div class="field"><label>Làm gì trong buổi này</label><input class="input" name="what" value="${esc(s.what || "")}" placeholder="${esc(q.title || "VD: Làm bài tập chương 2")}"/></div>
      <div class="row"><div class="field" style="flex:1"><label>${s.fixed ? "Ngày học (theo wind-interview)" : "Ngày học (bỏ trống để tự xếp)"}</label><input class="input" type="date" name="pin" value="${s.fixed || s.pin || ""}" ${s.fixed ? "disabled" : ""}/></div>
        <div class="field" style="width:130px"><label>Giờ</label>${timeInput("input", `name="pinTime"`, s.pinTime, "Giờ")}</div></div>
      <div class="muted">${s.done ? "Đã xong" : s.date ? "Đang xếp: " + esc(sessWhen(s)) : "Chưa có ngày"}</div>
      <label class="chk"><input type="checkbox" name="hold" ${s.hold ? "checked" : ""}/> Chưa xếp lịch (để dành, không tự xếp)</label>
      <div class="foot"><button type="button" class="btn danger left-btns" id="sd">Xoá buổi</button><button type="button" class="btn" id="sc">Huỷ</button><button class="btn primary">Lưu</button></div></form>`, m => {
      $("#sc", m).onclick = closeModal;
      $("#sd", m).onclick = () => { closeModal(); delSession(s); };
      $("#sf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        s.what = f.get("what").trim(); s.hold = !!f.get("hold");
        s.pin = s.hold ? null : (f.get("pin") || null); s.pinTime = s.pin || s.fixed ? (f.get("pinTime") || "") : "";
        Core.touch(s); save(); closeModal(); render();
      });
    });
  }
  function studyCfgModal() {
    const cfg = studyCfg();
    openModal(`<h2>Lịch học</h2><form class="stack" id="lf">
      <div class="field"><label>Ngày học trong tuần</label><div class="row wd-pick">${WEEK_ORDER.map(d => `<label class="chk"><input type="checkbox" name="d${d}" ${cfg.days.includes(d) ? "checked" : ""}/> ${WD_SHORT[(d + 6) % 7]}</label>`).join("")}</div></div>
      <div class="row">
        <div class="field" style="flex:1"><label>Số buổi mỗi ngày</label><input class="input" type="number" name="perDay" min="1" max="6" value="${cfg.perDay}"/></div>
        <div class="field" style="flex:1"><label>Bắt đầu lúc</label>${timeInput("input", `name="time" required`, cfg.time, "Giờ")}</div>
        <div class="field" style="flex:1"><label>Mỗi buổi (phút)</label><input class="input" type="number" name="minutes" min="10" max="240" step="5" value="${cfg.minutes}"/></div></div>
      <div class="field"><label>Số môn học xen kẽ cùng lúc</label><input class="input" type="number" name="maxActive" min="1" max="5" value="${cfg.maxActive}"/>
        <small class="muted">Môn ưu tiên cao được học trước. Học xong một môn thì môn đang chờ tiếp theo vào thay.</small></div>
      <label class="chk"><input type="checkbox" name="toPlan" ${cfg.toPlan ? "checked" : ""}/> Đưa buổi học ${STUDY_WINDOW} ngày tới sang Kế hoạch (và Google Calendar nếu đang bật đẩy lên)</label>
      <div class="foot"><button type="button" class="btn" id="lc">Huỷ</button><button class="btn primary">Lưu</button></div></form>`, m => {
      $("#lc", m).onclick = closeModal;
      $("#lf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        const num = (k, lo, hi, def) => Math.max(lo, Math.min(hi, Math.round(Number(f.get(k)) || def)));
        S.settings.study = { days: WEEK_ORDER.filter(d => f.get("d" + d)), perDay: num("perDay", 1, 6, 1), time: f.get("time") || "20:00",
          minutes: num("minutes", 10, 240, 50), maxActive: num("maxActive", 1, 5, 2), toPlan: !!f.get("toPlan") };
        save(); closeModal(); render();
      });
    });
  }
  function toggleSession(s) {
    const td = today();
    s.done = !s.done; s.doneAt = s.done ? Date.now() : null;
    if (s.done) { s.hold = false; if (s.fixed) s.date = s.fixed; else if (!s.date || s.date > td) s.date = td; }
    else s.pin = null;
    Core.touch(s); save(); render();
    if (s.done && studyState[s.courseId] === "done") toast("Học xong môn 🎉", (courseOf(s.courseId) || {}).title);
  }
  // Xoá một buổi / nhiệm vụ / môn kèm các mục con và việc liên kết; hoàn tác thì đưa về đủ
  function removeStudy(kind, item, title, children) {
    let undo = [];
    removeWithUndo(kind, item, title, item.title || sessWhat(item), {
      onRemove: () => {
        const ss = kind === "sessions" ? [item] : children.filter(([k]) => k === "sessions").map(([, x]) => x);
        ss.forEach(unlinkSession);
        undo = children.map(([k, x]) => [k, Core.removeItem(S, k, x.id)]);
      },
      onRestore: () => { undo.reverse().forEach(([k, r]) => r && Core.restoreItem(S, k, r.item, r.index)); },
    });
  }
  const delSession = s => removeStudy("sessions", s, "Đã xoá buổi học", []);
  function goalToCourse(g) {
    const now = Date.now(), made = [];
    const c = { id: uid(), title: g.title, desc: [g.desc, g.deadline ? "Hạn chót: " + vnDate(g.deadline) : ""].filter(Boolean).join("\n"), priority: 2, paused: false, order: S.courses.length, createdAt: now, updatedAt: now };
    removeWithUndo("goals", g, "Đã chuyển thành môn học", g.title, {
      onRemove: () => {
        S.courses.push(c);
        g.steps.forEach((st, i) => {
          const q = { id: uid(), courseId: c.id, title: st.text, evidence: "", order: i, createdAt: now, updatedAt: now }, s = newSession(q, "", 0);
          if (st.done) { s.done = true; s.doneAt = now; }
          S.quests.push(q); S.sessions.push(s); made.push(q, s);
        });
        UI.studyTab = "courses"; UI.studyOpen[c.id] = true;
      },
      onRestore: () => {
        made.filter(x => x.questId).forEach(unlinkSession);
        S.courses = S.courses.filter(x => x !== c); S.quests = S.quests.filter(x => !made.includes(x)); S.sessions = S.sessions.filter(x => !made.includes(x));
        UI.studyTab = "goals";
      },
    });
  }
  function goalModal(g) {
    const isNew = !g; g = g || { id: uid(), title: "", desc: "", deadline: "", steps: [], createdAt: Date.now() };
    openModal(`<h2>${isNew ? "Mục tiêu mới" : "Sửa mục tiêu"}</h2><form class="stack" id="gf">
      <div class="field"><label>Tên mục tiêu</label><input class="input" name="title" value="${esc(g.title)}" required placeholder="VD: Thi chứng chỉ Claude"/></div>
      <div class="field"><label>Mô tả</label><textarea class="input" name="desc">${esc(g.desc)}</textarea></div>
      <div class="field"><label>Hạn chót</label><input class="input" type="date" name="deadline" value="${g.deadline || ""}"/></div>
      ${isNew ? `<div class="field"><label>Các bước (mỗi dòng một bước)</label><textarea class="input" name="steps" placeholder="Học module 1&#10;Làm bài tập&#10;Thi thử"></textarea></div>` : ""}
      <div class="foot"><button type="button" class="btn" id="gc">Huỷ</button><button class="btn primary">${isNew ? "Tạo" : "Lưu"}</button></div></form>`, m => {
      $("#gc", m).onclick = closeModal;
      $("#gf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        Object.assign(g, { title: f.get("title").trim(), desc: f.get("desc").trim(), deadline: f.get("deadline") || "" }); Core.touch(g);
        if (isNew) { g.steps = String(f.get("steps") || "").split("\n").map(s => s.trim()).filter(Boolean).map(text => ({ id: uid(), text, done: false })); S.goals.push(g); }
        save(); closeModal(); render();
      });
    });
  }
  const step = el => { const g = S.goals.find(x => x.id === el.dataset.g); return [g, g.steps.find(s => s.id === el.dataset.s)]; };
  const byId = (list, el) => list.find(x => x.id === el.dataset.id);
  Object.assign(actions, {
    studyTab: el => { UI.studyTab = el.dataset.v; render(); },
    studyCfg: () => studyCfgModal(),
    newCourse: () => courseModal(null),
    editCourse: el => courseModal(byId(S.courses, el)),
    courseOutline: el => outlineModal(byId(S.courses, el)),
    courseOpen: el => { UI.studyOpen[el.dataset.id] = !UI.studyOpen[el.dataset.id]; render(); },
    openCourse: el => { UI.studyTab = "courses"; UI.studyOpen[el.dataset.id] = true; render(); const n = $("#course-" + el.dataset.id); n && n.scrollIntoView({ block: "nearest" }); },
    pauseCourse: el => { const c = byId(S.courses, el); c.paused = !c.paused; Core.touch(c); save(); render(); toast(c.paused ? "Đã tạm dừng môn" : "Học tiếp môn", c.title); },
    delCourse: el => { const c = byId(S.courses, el); removeStudy("courses", c, "Đã xoá môn học", [...S.sessions.filter(s => s.courseId === c.id).map(s => ["sessions", s]), ...S.quests.filter(q => q.courseId === c.id).map(q => ["quests", q])]); },
    questEdit: el => questModal(byId(S.quests, el)),
    questDel: el => { const q = byId(S.quests, el); removeStudy("quests", q, "Đã xoá nhiệm vụ", S.sessions.filter(s => s.questId === q.id).map(s => ["sessions", s])); },
    sessDone: el => toggleSession(byId(S.sessions, el)),
    sessEdit: el => sessionModal(byId(S.sessions, el)),
    sessDel: el => delSession(byId(S.sessions, el)),
    sessUnhold: el => { const s = byId(S.sessions, el); s.hold = false; s.pin = null; Core.touch(s); save(); render(); },
    sessStart: el => { const s = byId(S.sessions, el), t = s.taskId && findTask(s.taskId); Focus.taskId = t ? t.id : "s:" + s.id; goTo("focus"); },
    goalToCourse: el => goalToCourse(byId(S.goals, el)),
    newGoal: () => goalModal(null),
    editGoal: el => goalModal(S.goals.find(x => x.id === el.dataset.id)),
    delGoal: el => { const g = S.goals.find(x => x.id === el.dataset.id); removeWithUndo("goals", g, "Đã xoá mục tiêu", g && g.title); },
    stepTick: el => { const [g, s] = step(el); s.done = !s.done; Core.touch(g); save(); render(); },
    stepDel: el => { const [g, s] = step(el); g.steps = g.steps.filter(x => x !== s); Core.touch(g); save(); render(); },
    stepToTask: el => { const [g, s] = step(el); S.tasks.push(dirty(newTask({ title: s.text, note: "Mục tiêu: " + g.title, cat: "study" }))); save(); toast("Đã thêm vào kế hoạch hôm nay", s.text); },
  });

  // ---------- Lịch học chung với wind-interview (chỉ bản .exe) ----------
  // Đọc lich-hoc.json, ghi lich-hoc-planner.json trong folder mà wind-interview đang tự lưu vào. Phần gộp: Core.applyInterview.
  const IV = { busy: false, again: false, timer: null, state: "", prog: {}, written: null };
  const ivDir = () => isTauri() ? (S.device || {}).interviewDir || "" : "";
  const ivProg = s => { const p = s.fixed && !s.done && IV.prog[s.id]; return p && p.n ? `${p.n}/${p.total} câu` : ""; };
  function ivSoon(ms = 800) { if (!ivDir()) return; clearTimeout(IV.timer); IV.timer = setTimeout(syncInterview, ms); }
  function ivSay(t) { IV.state = t; const el = $("#ivStatus"); if (el) el.textContent = t; }
  async function syncInterview() {
    const dir = ivDir(); if (!dir) return;
    if (IV.busy) { IV.again = true; return; }
    IV.busy = true;
    try {
      const raw = await invoke("interview_read", { dir });
      if (raw == null) return ivSay("Chưa thấy lich-hoc.json trong folder. Hãy mở wind-interview và bấm “Lưu vào folder ngay”.");
      const iv = Core.parseInterview(raw);
      if (!iv) return ivSay("Không đọc được lich-hoc.json, sẽ thử lại.");
      if (dir !== ivDir()) return;
      const before = JSON.stringify(IV.prog);
      iv.topics.forEach(t => { IV.prog["iv-s-" + t.k] = { n: t.n, total: t.total }; });
      const r = Core.applyInterview(S, iv);
      if (r.changed) save();
      if ((r.changed || JSON.stringify(IV.prog) !== before) && !$("#modalRoot").children.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) render();
      const out = JSON.stringify({ app: "wind-planner", v: 1, ticks: r.ticks });
      if (out !== IV.written) { await invoke("interview_write", { dir, data: out }); IV.written = out; }
      ivSay(S.courses.some(c => c.id === Core.IV_COURSE) ? `Đã đồng bộ lúc ${nowHM()}` : "Môn này đã bị xoá trong Wind. Bấm Kết nối để lấy lại.");
    } catch (e) { ivSay("Chưa đồng bộ được: " + String(e.message || e)); }
    finally { IV.busy = false; if (IV.again) { IV.again = false; ivSoon(); } }
  }
  function interviewPanel() {
    if (!isTauri()) return row("Lịch học từ wind-interview", "Chỉ có trong bản app .exe");
    return `<div class="panel setting"><div class="t"><b>Lịch học từ wind-interview</b><small id="ivStatus">${esc(IV.state || (ivDir() ? "Đang chờ đồng bộ" : "Dán đường dẫn folder mà wind-interview đang tự lưu vào"))}</small>
      <input class="in" id="ivDir" placeholder="VD: G:\\My Drive\\wind-interview" value="${esc(ivDir())}" style="width:100%;margin-top:8px"/></div>
      <button class="btn primary" data-act="ivConnect">${ivDir() ? "Đồng bộ ngay" : "Kết nối"}</button>${ivDir() ? `<button class="btn" data-act="ivOff">Ngắt</button>` : ""}</div>`;
  }
  Object.assign(actions, {
    ivConnect: async () => {
      const dir = $("#ivDir").value.trim().replace(/^"|"$/g, "");
      if (!dir) return toast("Chưa nhập đường dẫn folder");
      // Kết nối lại sau khi xoá môn: bỏ dấu đã xoá của môn, nhiệm vụ và buổi học
      if (S.removed.courses.some(t => t.id === Core.IV_COURSE)) ["courses", "quests", "sessions"].forEach(k => { S.removed[k] = S.removed[k].filter(t => !t.id.startsWith("iv-")); });
      S.device.interviewDir = dir; IV.written = null; IV.state = ""; save(); await syncInterview(); render();
    },
    ivOff: () => { clearTimeout(IV.timer); delete S.device.interviewDir; IV.state = ""; save(); render(); toast("Đã ngắt đồng bộ với wind-interview", "Các buổi học vẫn giữ trong Wind"); },
  });
  window.addEventListener("focus", () => { if (S) ivSoon(200); });

  // ---------- Bản đồ môn học (I1) và lộ trình giữa các môn (I2) ----------
  // Nhiệm vụ: đã xong / đang học / đang khoá — xong nhiệm vụ trước mới mở nhiệm vụ sau (đúng thứ tự bộ xếp lịch dùng)
  function courseMap(c) {
    const qs = questsOf(c);
    if (!qs.length) return "";
    const info = qs.map(q => { const ss = sessionsOfQuest(q); return { q, n: ss.length, d: ss.filter(s => s.done).length }; });
    const cur = info.findIndex(x => !x.n || x.d < x.n);
    return `<div class="cmap">${info.map((x, i) => {
      const st = cur < 0 || i < cur ? "done" : i === cur ? "now" : "lock";
      return `${i ? `<b class="cm-line ${st === "lock" ? "" : "on"}"></b>` : ""}<div class="cm-node ${st}" data-tip="${esc(x.q.title)} · ${x.d}/${x.n} buổi${st === "lock" ? " · mở khi xong nhiệm vụ trước" : ""}">
        <i>${st === "done" ? "✓" : st === "lock" ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>` : i + 1}</i><span>${esc(x.q.title)}</span></div>`;
    }).join("")}</div>`;
  }
  // Ngày dự kiến học xong: ngày của buổi cuối cùng đã được xếp
  function courseEta(c) {
    const ss = S.sessions.filter(s => s.courseId === c.id), left = ss.filter(s => !s.done);
    if (!ss.length) return "";
    if (!left.length) return "Đã học xong";
    if (c.paused) return "Đang tạm dừng";
    if (left.some(s => !s.date)) return "Dự kiến xong: chưa đủ lịch";
    return "Dự kiến xong " + vnDate(left.map(s => s.date).sort().pop());
  }
  function roadmap() {
    const list = S.courses.slice().sort(byCourseOrder);
    if (list.length < 2) return "";
    return `<div class="panel roadmap"><div class="row"><b>Lộ trình</b><small class="muted" style="flex:1">Kéo thả (hoặc bấm ‹ ›) để đổi thứ tự. Môn bên trái được xếp lịch trước; tối đa ${studyCfg().maxActive} môn học xen kẽ.</small></div>
      <div class="rm-list" id="rmList">${list.map((c, i) => `${i ? `<span class="rm-arrow">→</span>` : ""}<div class="rm-item p${c.priority || 2}" draggable="true" data-id="${c.id}">
        <button class="icon-btn rm-mv" data-act="rmMove" data-id="${c.id}" data-d="-1" title="Lên trước" ${i ? "" : "disabled"}>‹</button>
        <div class="rm-t"><b>${esc(c.title)}</b><small><span class="badge st st-${studyState[c.id] || "empty"}">${STATE_LABEL[studyState[c.id] || "empty"]}</span> ${esc(courseEta(c))}</small></div>
        <button class="icon-btn rm-mv" data-act="rmMove" data-id="${c.id}" data-d="1" title="Ra sau" ${i < list.length - 1 ? "" : "disabled"}>›</button></div>`).join("")}</div></div>`;
  }
  // Đưa môn tới vị trí mới: nhận mức ưu tiên của môn đứng trước (hoặc sau) để thứ tự sắp xếp giữ đúng
  function moveCourse(id, to) {
    const list = S.courses.slice().sort(byCourseOrder);
    const from = list.findIndex(c => c.id === id);
    if (from < 0) return;
    const [c] = list.splice(from, 1);
    to = Math.max(0, Math.min(list.length, to));
    list.splice(to, 0, c);
    const near = list[to - 1] || list[to + 1];
    if (near) c.priority = near.priority || 2;
    list.forEach((x, i) => { if (x.order !== i || x === c) { x.order = i; Core.touch(x); } });
    save(); render();
  }
  function wireRoadmap() {
    const rl = $("#rmList");
    if (!rl) return;
    let dragId = null;
    const clear = () => rl.querySelectorAll(".drop-before,.drop-after,.dragging").forEach(x => x.classList.remove("drop-before", "drop-after", "dragging"));
    const after = (it, e) => { const r = it.getBoundingClientRect(); return e.clientX > r.left + r.width / 2; };
    rl.addEventListener("dragstart", e => { const it = e.target.closest(".rm-item"); if (!it) return; dragId = it.dataset.id; it.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId); });
    rl.addEventListener("dragend", () => { dragId = null; clear(); });
    rl.addEventListener("dragover", e => {
      const it = e.target.closest(".rm-item"); if (!it || !dragId) return;
      e.preventDefault(); rl.querySelectorAll(".drop-before,.drop-after").forEach(x => x.classList.remove("drop-before", "drop-after"));
      if (it.dataset.id !== dragId) it.classList.add(after(it, e) ? "drop-after" : "drop-before");
    });
    rl.addEventListener("drop", e => {
      const it = e.target.closest(".rm-item"); if (!it || !dragId || it.dataset.id === dragId) return;
      e.preventDefault();
      const ids = [...rl.querySelectorAll(".rm-item")].map(x => x.dataset.id).filter(x => x !== dragId);
      moveCourse(dragId, ids.indexOf(it.dataset.id) + (after(it, e) ? 1 : 0));
    });
  }
  Object.assign(actions, {
    rmMove: el => { const list = S.courses.slice().sort(byCourseOrder); moveCourse(el.dataset.id, list.findIndex(c => c.id === el.dataset.id) + Number(el.dataset.d)); },
  });

  // ---------- Ảnh nền từ máy (I3, I4; chỉ bản .exe) ----------
  // Đường dẫn ảnh là của riêng máy này nên nằm trong S.device (không đồng bộ). Không mở được ảnh thì dùng màu nền, giữ đường dẫn để thử lại.
  const BgImg = { url: null, error: "" };
  const bgImgCfg = () => (S.device.bgImage ||= { path: "", veil: 45, blur: 0 });
  async function loadBgImage(quiet) {
    const cfg = bgImgCfg();
    BgImg.url = null; BgImg.error = "";
    if (isTauri() && cfg.path) {
      try { BgImg.url = await invoke("load_bg_image", { path: cfg.path }); }
      catch (e) { BgImg.error = String(e.message || e); if (!quiet) toast("Không mở được ảnh nền", BgImg.error + ". Đang dùng màu nền."); }
    }
    applyBgImage();
  }
  function applyBgImage() {
    const cfg = bgImgCfg(), root = document.documentElement;
    let img = $(".bg-img");
    if (!img) {
      const bg = $(".bg"), veil = document.createElement("div");
      img = document.createElement("div"); img.className = "bg-img"; veil.className = "bg-veil";
      bg.prepend(veil); bg.prepend(img);
    }
    root.classList.toggle("has-img", !!BgImg.url);
    img.style.backgroundImage = BgImg.url ? `url("${BgImg.url}")` : "";
    root.style.setProperty("--img-veil", String((cfg.veil ?? 45) / 100));
    root.style.setProperty("--img-blur", (cfg.blur || 0) + "px");
  }
  function imgPanel() {
    if (!isTauri()) return ""; // bản web không đọc được file trên máy
    const cfg = bgImgCfg();
    const hint = !cfg.path ? "Ảnh JPG, PNG hoặc WebP trên máy, tối đa 20 MB. Có ảnh thì ẩn hình rừng cây."
      : BgImg.error ? `<span style="color:var(--warn)">${esc(BgImg.error)}. Đang dùng màu nền.</span>` : "Đang dùng: " + esc(cfg.path);
    return `<div class="panel setting img-set"><div class="t"><b>Ảnh nền</b><small id="imgHint">${hint}</small></div>
      <div class="row img-row"><button class="btn" data-act="imgPick">Chọn ảnh…</button><input type="file" id="imgFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" hidden/>
        <input class="in" id="imgPath" placeholder="Hoặc dán đường dẫn, VD: D:\\Ảnh nền\\rừng thông.jpg" value="${esc(cfg.path || "")}"/>
        <button class="btn" data-act="imgUsePath">Dùng</button>
        ${cfg.path ? `${BgImg.error ? `<button class="btn" data-act="imgRetry">Thử lại</button>` : ""}<button class="btn danger" data-act="imgClear" title="Chỉ bỏ ảnh khỏi app, không xoá file ảnh">Bỏ ảnh</button>` : ""}</div>
      ${cfg.path && !BgImg.error ? `<div class="row img-sl">
        <label>Độ phủ màu nền <input type="range" id="imgVeil" min="0" max="90" step="5" value="${cfg.veil ?? 45}"/></label>
        <label>Độ nhoè <input type="range" id="imgBlur" min="0" max="20" step="1" value="${cfg.blur || 0}"/></label></div>` : ""}
    </div>`;
  }
  function wireImgPanel(on) {
    on("#imgFile", "change", async e => {
      const file = e.target.files[0]; e.target.value = "";
      if (!file) return;
      if (file.size > 20 * 1024 * 1024) return toast("Ảnh quá lớn", "Tối đa 20 MB");
      try {
        const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(file); });
        bgImgCfg().path = await invoke("save_bg_image", { name: file.name, data });
        await loadBgImage(); save(); render();
        if (BgImg.url) toast("Đã đặt ảnh nền", file.name);
      } catch (err) { toast("Không dùng được ảnh này", String(err.message || err)); }
    });
    on("#imgPath", "keydown", e => { if (e.key === "Enter") actions.imgUsePath(); });
    const slide = (sel, key) => { on(sel, "input", e => { bgImgCfg()[key] = Number(e.target.value); applyBgImage(); }); on(sel, "change", () => save()); };
    slide("#imgVeil", "veil"); slide("#imgBlur", "blur");
  }
  Object.assign(actions, {
    imgPick: () => $("#imgFile").click(),
    imgUsePath: async () => {
      const p = ($("#imgPath").value || "").trim().replace(/^"|"$/g, "");
      if (!p) return toast("Chưa nhập đường dẫn ảnh");
      bgImgCfg().path = p; await loadBgImage(); save(); render();
      if (BgImg.url) toast("Đã đặt ảnh nền", p);
    },
    imgRetry: async () => { await loadBgImage(); render(); if (BgImg.url) toast("Đã mở lại ảnh nền"); },
    imgClear: async () => { bgImgCfg().path = ""; await loadBgImage(true); save(); render(); toast("Đã bỏ ảnh nền", "File ảnh vẫn còn nguyên trên máy"); },
  });

  // ---------- TẬP TRUNG (Pomodoro) ----------
  const Focus = { mode: "work", len: { work: 25, break: 5, long: 15 }, every: 4, cycle: 0, endAt: null, remain: 25 * 60, running: false, taskId: null, tick: null };
  const fTaskLabel = t => `${t.time ? t.time + " · " : ""}${t.title}`;
  // Việc đang tập trung: một việc trong Kế hoạch, hoặc một buổi học chưa có việc liên kết ("s:<id>")
  function focusItem(id) {
    if (!id) return null;
    if (id.startsWith("s:")) { const s = sessionOf(id.slice(2)); return s ? { id, title: sessTitle(s), time: s.time || "", done: !!s.done, repeat: "none", session: s } : null; }
    // Sự kiện đồng bộ từ Google Calendar ("g:<email|eventId>")
    if (id.startsWith("g:")) { const e = gFind(id.slice(2)); return e ? { id, title: e.title, time: e.allDay ? "" : e.time || "", done: !!e.done, repeat: "none", gEvent: e } : null; }
    return findTask(id);
  }
  function focusFmt(s) { s = Math.max(0, Math.round(s)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; }
  function renderFocus() {
    const total = Focus.len[Focus.mode] * 60;
    const remain = Focus.running ? (Focus.endAt - Date.now()) / 1000 : Focus.remain;
    const C = 2 * Math.PI * 135, frac = 1 - remain / total;
    const td = today();
    const todays = S.focus.sessions.filter(s => s.date === td);
    const mins = todays.reduce((a, s) => a + s.minutes, 0);
    const open = S.tasks.filter(t => (t.date === td || (t.date && occursOn(t, td))) && !isDone(t, td))
      .sort((a, b) => (a.time || "99") < (b.time || "99") ? -1 : (a.time || "99") > (b.time || "99") ? 1 : (b.star - a.star));
    const openEv = eventsOn(td).filter(e => !e.done).map(e => focusItem("g:" + e.id));
    open.push(...openEv); open.sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
    const cur = focusItem(Focus.taskId);
    const curMins = cur ? S.focus.sessions.filter(s => s.taskId === cur.id).reduce((a, s) => a + s.minutes, 0) : 0;
    main.classList.add(Focus.mode === "work" ? "fm-work" : "fm-break");
    main.innerHTML = `
      <div class="page-head">${backBtn()}<h1>Tập trung</h1><div class="sub">Pomodoro ${Focus.len.work}/${Focus.len.break} phút · nghỉ dài ${Focus.len.long} phút sau ${Focus.every} phiên</div></div>
      <div class="focus">
        <div class="panel timer">
          ${cur ? `<div class="focus-task ${isDone(cur, td) ? "done" : ""} ${Focus.running && Focus.mode === "work" ? "live" : ""}">
            <div class="ft-top">
              <span class="ft-label"><i class="ft-dot"></i>${Focus.mode === "work" ? (Focus.running ? "Đang focus" : "Focus") : "Vừa làm"}</span>
              ${cur.time ? `<span class="ft-time">${I.clock || ""}${cur.time}</span>` : ""}
              <button class="icon-btn ft-x" data-act="fClear" title="Bỏ chọn">✕</button>
            </div>
            <div class="ft-title">${esc(cur.title)}</div>
            <div class="ft-foot">
              <button class="ft-done ${isDone(cur, td) ? "on" : ""}" data-act="fDone">✓ ${isDone(cur, td) ? "Đã xong" : "Đánh dấu xong"}</button>
              ${curMins ? `<span class="ft-meta">Đã dồn ${curMins} phút</span>` : ""}
            </div>
          </div>` : ""}
          <div class="timer-body">
          <div class="seg"><button class="${Focus.mode === "work" ? "on" : ""}" data-act="fMode" data-v="work">Tập trung</button><button class="${Focus.mode === "break" ? "on" : ""}" data-act="fMode" data-v="break">Nghỉ</button><button class="${Focus.mode === "long" ? "on" : ""}" data-act="fMode" data-v="long">Nghỉ dài</button></div>
          <div class="ring"><svg width="300" height="300"><circle cx="150" cy="150" r="135" fill="none" stroke="var(--line)" stroke-width="12"/>
            <circle id="ringArc" cx="150" cy="150" r="135" fill="none" stroke="var(--fm, var(--accent))" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg>
            <div class="txt"><div><b id="fTime">${focusFmt(remain)}</b><small>${Focus.mode === "work" ? "Thời gian tập trung" : Focus.mode === "long" ? "Nghỉ dài, thư giãn hẳn" : "Nghỉ ngơi một chút"}</small>
              <div class="cycle" title="Phiên trong chu kỳ, đủ ${Focus.every} phiên thì nghỉ dài">${[...Array(Focus.every)].map((_, i) => `<i class="${i < Focus.cycle ? "on" : ""}"></i>`).join("")}</div></div></div></div>
          <select class="input" id="fTask" style="max-width:380px"><option value="">— Chọn việc đang làm (không bắt buộc) —</option>
            ${open.concat(cur && !open.some(t => t.id === cur.id) ? [cur] : []).map(t => `<option value="${esc(t.id)}" ${t.id === Focus.taskId ? "selected" : ""}>${esc(fTaskLabel(t))}</option>`).join("")}</select>
          <div class="row">
            <button class="btn primary" data-act="fToggle" style="padding:12px 34px;font-size:16px">${Focus.running ? "Tạm dừng" : "Bắt đầu"}</button>
            <button class="btn" data-act="fReset">Đặt lại</button>
          </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;min-height:0">
          <div class="panel stat"><div class="muted">Hôm nay đã tập trung</div><div class="big">${mins} phút</div><div class="muted">${todays.length} phiên</div></div>
          <div class="panel stat"><div class="muted">7 ngày qua</div><div class="big">${[...Array(7)].reduce((a, _, i) => a + S.focus.sessions.filter(s => s.date === addDays(td, -i)).reduce((x, s) => x + s.minutes, 0), 0)} phút</div></div>
          <div class="panel stat scroll" style="flex:1"><b>Phiên hôm nay</b>
            ${todays.slice().reverse().map(s => `<div class="meta" style="padding:8px 0;border-bottom:1px solid var(--line)">${s.minutes} phút · ${s.time}${focusItem(s.taskId) ? " · " + esc(focusItem(s.taskId).title) : ""}</div>`).join("") || `<div class="muted" style="padding-top:8px">Chưa có phiên nào.</div>`}
          </div>
        </div>
      </div>`;
    $("#fTask").addEventListener("change", e => { Focus.taskId = e.target.value || null; render(); });
  }
  function focusLoop() {
    const remain = (Focus.endAt - Date.now()) / 1000;
    if (remain <= 0) {
      // Hết phiên: tự chuyển sang chế độ kế tiếp và chạy luôn
      if (Focus.mode === "work") {
        const now = new Date();
        S.focus.sessions.push({ id: uid(), date: today(), time: `${pad(now.getHours())}:${pad(now.getMinutes())}`, minutes: Focus.len.work, taskId: Focus.taskId });
        save();
        Focus.cycle++;
        Focus.mode = Focus.cycle >= Focus.every ? "long" : "break";
        notify("Hết giờ tập trung 🎉", Focus.mode === "long" ? `Xong ${Focus.every} phiên, nghỉ dài ${Focus.len.long} phút nhé.` : `Nghỉ ${Focus.len.break} phút nhé.`);
      } else {
        if (Focus.mode === "long") Focus.cycle = 0;
        notify("Hết giờ nghỉ", "Quay lại tập trung thôi!"); Focus.mode = "work";
      }
      Focus.remain = Focus.len[Focus.mode] * 60;
      Focus.endAt = Date.now() + Focus.remain * 1000;
      if (UI.view === "focus") render();
      return;
    }
    if (UI.view === "focus") {
      const el = $("#fTime"); if (el) el.textContent = focusFmt(remain);
      const arc = $("#ringArc"); if (arc) { const C = 2 * Math.PI * 135; arc.setAttribute("stroke-dashoffset", C * (remain / (Focus.len[Focus.mode] * 60))); }
    }
    document.title = `${focusFmt(remain)} · Wind Planner`;
  }
  Object.assign(actions, {
    fMode: el => { if (Focus.running) return; Focus.mode = el.dataset.v; Focus.remain = Focus.len[Focus.mode] * 60; render(); },
    fToggle: () => {
      if (Focus.running) { Focus.remain = (Focus.endAt - Date.now()) / 1000; Focus.running = false; clearInterval(Focus.tick); document.title = "Wind Planner"; }
      else { Focus.endAt = Date.now() + Focus.remain * 1000; Focus.running = true; Focus.tick = setInterval(focusLoop, 500); }
      render();
    },
    fDone: () => { const t = focusItem(Focus.taskId); if (!t) return; if (t.session) toggleSession(t.session); else if (t.gEvent) { if (t.gEvent.canEdit === false) toast("Lịch này chỉ cho xem", t.gEvent.calName); else actions.gDone({ dataset: { id: t.gEvent.id } }); } else toggleDone(t, today()); },
    fClear: () => { Focus.taskId = null; render(); },
    fReset: () => { Focus.running = false; clearInterval(Focus.tick); Focus.remain = Focus.len[Focus.mode] * 60; document.title = "Wind Planner"; render(); },
  });

  // ---------- CHI TIÊU (sổ thu chi) ----------
  const TYPES = { out: "Chi", in: "Thu" };
  Object.assign(UI, { moneyQ: "", moneyType: "all", moneyCat: "", moneyBreak: "out", lastImport: null });
  const catsOf = type => S.moneyCats.filter(c => c.type === type).sort((a, b) => Core.isFallbackCat(a) - Core.isFallbackCat(b) || a.name.localeCompare(b.name, "vi"));
  const catName = id => (S.moneyCats.find(c => c.id === id) || {}).name || "Khác";
  const catOptions = (type, sel) => catsOf(type).map(c => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)}</option>`).join("");
  const plainMoney = n => new Intl.NumberFormat("vi-VN").format(Math.round(n));
  // Tải một file văn bản về máy (bản web và bản .exe)
  function downloadText(name, text, mime) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function renderMoney() {
    const mo = UI.moneyMonth;
    const month = S.money.filter(x => x.date.startsWith(mo));
    const inc = month.filter(x => x.type === "in").reduce((a, x) => a + x.amount, 0);
    const out = month.filter(x => x.type === "out").reduce((a, x) => a + x.amount, 0);
    // Lọc danh sách: loại, nhóm, tìm theo ghi chú
    const q = UI.moneyQ.trim().toLowerCase();
    if (UI.moneyCat && !S.moneyCats.some(c => c.id === UI.moneyCat && (UI.moneyType === "all" || c.type === UI.moneyType))) UI.moneyCat = "";
    const list = month.filter(x => (UI.moneyType === "all" || x.type === UI.moneyType) && (!UI.moneyCat || x.catId === UI.moneyCat)
      && (!q || (x.note || "").toLowerCase().includes(q) || catName(x.catId).toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
    const days = [];
    list.forEach(x => { const last = days[days.length - 1]; if (last && last.ds === x.date) last.items.push(x); else days.push({ ds: x.date, items: [x] }); });
    // Phân tích theo nhóm (Chi hoặc Thu)
    const bt = UI.moneyBreak, btTotal = bt === "in" ? inc : out;
    const byCat = {}; month.filter(x => x.type === bt).forEach(x => byCat[x.catId] = (byCat[x.catId] || 0) + x.amount);
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const [y, m] = mo.split("-").map(Number);
    const filterCats = UI.moneyType === "all" ? ["out", "in"].flatMap(t => catsOf(t).map(c => [c, `${TYPES[t]} · ${c.name}`])) : catsOf(UI.moneyType).map(c => [c, c.name]);
    main.innerHTML = `
      <div class="page-head"><h1>Chi tiêu</h1><div class="sub">Tháng ${m}/${y}</div><div class="spacer"></div>
        <button class="btn" data-act="mCats">Nhóm</button><button class="btn" data-act="mCsv">Nhập / xuất CSV</button>
        <div class="mnav"><button class="icon-btn" data-act="mMonth" data-v="-1" title="Tháng trước">‹</button><input class="input" type="month" id="mMonth" value="${mo}" style="width:auto"/><button class="icon-btn" data-act="mMonth" data-v="1" title="Tháng sau">›</button></div></div>
      <div class="money">
        <div style="display:flex;flex-direction:column;min-height:0">
          <div class="kpis">
            <div class="panel kpi"><small>Thu</small><div class="v" style="color:var(--accent)">${money(inc)}</div></div>
            <div class="panel kpi"><small>Chi</small><div class="v" style="color:var(--warn)">${money(out)}</div></div>
            <div class="panel kpi"><small>Còn lại</small><div class="v">${money(inc - out)}</div></div>
          </div>
          <div class="tx-filter">
            <input class="input" id="mQ" placeholder="Tìm theo ghi chú hoặc nhóm…" value="${esc(UI.moneyQ)}"/>
            <div class="seg">${[["all", "Tất cả"], ["out", "Chi"], ["in", "Thu"]].map(([k, v]) => `<button class="${UI.moneyType === k ? "on" : ""}" data-act="mType" data-v="${k}">${v}</button>`).join("")}</div>
            <select class="input" id="mCatF"><option value="">Mọi nhóm</option>${filterCats.map(([c, label]) => `<option value="${c.id}" ${c.id === UI.moneyCat ? "selected" : ""}>${esc(label)}</option>`).join("")}</select>
          </div>
          <div class="panel scroll tx-list" style="flex:1" data-keep-scroll="money">
            ${days.map(d => {
              const dIn = d.items.filter(x => x.type === "in").reduce((a, x) => a + x.amount, 0), dOut = d.items.filter(x => x.type === "out").reduce((a, x) => a + x.amount, 0);
              return `<div class="tx-day"><b>${dayLabel(d.ds)}</b><span>${vnDate(d.ds)}</span><span class="spacer"></span>
                ${dIn ? `<span class="amt amt-in">+${money(dIn)}</span>` : ""}${dOut ? `<span class="amt amt-out">−${money(dOut)}</span>` : ""}</div>
              ${d.items.map(x => `<div class="tx" data-act="editTx" data-id="${x.id}"><div style="flex:1;min-width:0"><b>${esc(x.note || catName(x.catId))}</b><div class="meta">${TYPES[x.type]} · ${esc(catName(x.catId))}</div></div>
                <div class="amt amt-${x.type}">${x.type === "in" ? "+" : "−"}${money(x.amount)}</div>
                <button class="icon-btn del" data-act="delTx" data-id="${x.id}" title="Xoá">${I.trash}</button></div>`).join("")}`;
            }).join("") || `<div class="empty">${month.length ? "Không có khoản nào khớp bộ lọc." : "Chưa có giao dịch trong tháng này."}</div>`}
          </div>
        </div>
        <div class="scroll" style="display:flex;flex-direction:column;gap:14px">
          <form class="panel stat stack" id="txForm" style="display:flex;flex-direction:column;gap:10px">
            <b>Ghi khoản mới</b>
            <div class="seg" style="width:100%"><button type="button" class="on" data-type="out" style="flex:1">Chi</button><button type="button" data-type="in" style="flex:1">Thu</button></div>
            <input class="input" name="amount" autocomplete="off" placeholder="Số tiền (VD: 45000, 45k, 1tr5)" required/>
            <select class="input" name="cat">${catOptions("out")}</select>
            <input class="input" name="note" placeholder="Ghi chú (VD: phở sáng)"/>
            <input class="input" type="date" name="date" value="${today()}"/>
            <button class="btn primary">Thêm</button>
          </form>
          <div class="panel stat"><div class="row" style="justify-content:space-between"><b>${bt === "in" ? "Thu" : "Chi"} theo nhóm</b>
            <div class="seg small">${[["out", "Chi"], ["in", "Thu"]].map(([k, v]) => `<button class="${bt === k ? "on" : ""}" data-act="mBreak" data-v="${k}">${v}</button>`).join("")}</div></div>
            <div style="margin-top:12px">
            ${cats.map(([c, v]) => `<div class="catbar"><div class="row"><span>${esc(catName(c))}</span><b>${money(v)}</b></div><div class="bar"><i style="width:${Math.round(v / btTotal * 100)}%;background:${bt === "in" ? "var(--accent)" : "var(--warn)"}"></i></div></div>`).join("") || `<div class="muted">Chưa có khoản ${bt === "in" ? "thu" : "chi"}.</div>`}
          </div></div>
        </div>
      </div>`;
    let type = "out";
    const form = $("#txForm");
    form.querySelectorAll("[data-type]").forEach(b => b.onclick = () => { type = b.dataset.type; form.querySelectorAll("[data-type]").forEach(x => x.classList.toggle("on", x === b)); form.cat.innerHTML = catOptions(type); });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const amount = Core.parseMoney(form.amount.value);
      if (!amount) return toast("Số tiền không hợp lệ", form.amount.value);
      const now = Date.now();
      S.money.push({ id: uid(), type, amount, catId: form.cat.value, note: form.note.value.trim(), date: form.date.value || today(), createdAt: now, updatedAt: now });
      UI.moneyMonth = (form.date.value || today()).slice(0, 7); save(); render();
      const again = $("#txForm [name=amount]"); if (again) again.focus();
    });
    $("#mMonth").addEventListener("change", e => { if (e.target.value) { UI.moneyMonth = e.target.value; render(); } });
    $("#mCatF").addEventListener("change", e => { UI.moneyCat = e.target.value; render(); });
    const sq = $("#mQ");
    sq.addEventListener("input", () => { UI.moneyQ = sq.value; const pos = sq.selectionStart; render(); const s2 = $("#mQ"); s2.focus(); s2.setSelectionRange(pos, pos); });
  }

  // Sửa một khoản
  function txModal(x) {
    let type = x.type;
    openModal(`<h2>Sửa khoản ${TYPES[x.type].toLowerCase()}</h2><form class="stack" id="txEdit">
      <div class="seg" style="width:100%"><button type="button" data-type="out" class="${type === "out" ? "on" : ""}" style="flex:1">Chi</button><button type="button" data-type="in" class="${type === "in" ? "on" : ""}" style="flex:1">Thu</button></div>
      <div class="field"><label>Số tiền</label><input class="input" name="amount" autocomplete="off" value="${plainMoney(x.amount)}" required/></div>
      <div class="field"><label>Nhóm</label><select class="input" name="cat">${catOptions(type, x.catId)}</select></div>
      <div class="field"><label>Ghi chú</label><input class="input" name="note" value="${esc(x.note || "")}"/></div>
      <div class="field"><label>Ngày</label><input class="input" type="date" name="date" value="${x.date}" required/></div>
      <div class="foot"><button type="button" class="btn danger" id="txDel" style="margin-right:auto">Xoá</button><button type="button" class="btn" id="txCancel">Huỷ</button><button class="btn primary">Lưu</button></div></form>`, m => {
      const f = $("#txEdit", m);
      f.querySelectorAll("[data-type]").forEach(b => b.onclick = () => { type = b.dataset.type; f.querySelectorAll("[data-type]").forEach(y => y.classList.toggle("on", y === b)); f.cat.innerHTML = catOptions(type, type === x.type ? x.catId : ""); });
      $("#txCancel", m).onclick = closeModal;
      $("#txDel", m).onclick = () => { closeModal(); removeWithUndo("money", x, "Đã xoá giao dịch", money(x.amount)); };
      f.addEventListener("submit", e => {
        e.preventDefault();
        const amount = Core.parseMoney(f.amount.value);
        if (!amount) { f.amount.setCustomValidity("Số tiền không hợp lệ"); f.amount.reportValidity(); f.amount.oninput = () => f.amount.setCustomValidity(""); return; }
        Object.assign(x, { type, amount, catId: f.cat.value, note: f.note.value.trim(), date: f.date.value });
        Core.touch(x); save(); closeModal(); render(); toast("Đã lưu", `${TYPES[type]} ${money(amount)}`);
      });
    });
  }

  // Quản lý nhóm: thêm, đổi tên, xoá (khoản của nhóm bị xoá chuyển sang nhóm dự phòng)
  function catModal() {
    const used = id => S.money.filter(x => x.catId === id).length;
    const col = type => `<div class="cat-col"><h3>${type === "out" ? "Nhóm chi" : "Nhóm thu"}</h3>
      ${catsOf(type).map(c => `<div class="cat-row"><input class="input" data-cat="${c.id}" value="${esc(c.name)}" ${Core.isFallbackCat(c) ? "disabled title='Nhóm dự phòng, không đổi tên hay xoá được'" : ""}/>
        <small class="muted">${used(c.id) || ""}</small>
        ${Core.isFallbackCat(c) ? `<span class="icon-btn" style="visibility:hidden"></span>` : `<button type="button" class="icon-btn del" data-catdel="${c.id}" title="Xoá nhóm">${I.trash}</button>`}</div>`).join("")}
      <input class="input" data-catnew="${type}" placeholder="+ Thêm nhóm rồi Enter"/></div>`;
    openModal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Nhóm thu chi</h2><button type="button" class="icon-btn" id="catClose" title="Đóng (Esc)">${I.x}</button></div>
      <p class="muted" style="margin:6px 0 14px;font-size:13px">Sửa tên rồi bấm Enter. Xoá nhóm thì các khoản của nhóm chuyển sang "Khác" (chi) hoặc "Thu nhập khác" (thu).</p>
      <div class="cat-cols">${col("out")}${col("in")}</div>`, m => {
      m.classList.add("wide");
      afterClose = () => render(); // tên nhóm có thể đã đổi
      $("#catClose", m).onclick = closeModal;
      const reopen = focusSel => { catModal(); if (focusSel) { const el = $("#modalRoot " + focusSel); if (el) el.focus(); } };
      m.querySelectorAll("[data-cat]").forEach(inp => {
        const commit = () => {
          const c = S.moneyCats.find(c => c.id === inp.dataset.cat);
          if (!c || inp.value.trim() === c.name) return;
          const err = Core.renameMoneyCat(S, c.id, inp.value);
          if (err) { toast("Không đổi được tên", err); inp.value = c.name; return; }
          save(); toast("Đã đổi tên nhóm", c.name);
        };
        inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
        inp.addEventListener("blur", commit);
      });
      m.querySelectorAll("[data-catnew]").forEach(inp => inp.addEventListener("keydown", e => {
        if (e.key !== "Enter" || !inp.value.trim()) return;
        const type = inp.dataset.catnew, name = inp.value.trim();
        if (Core.moneyCat(S, type, name, false)) return toast("Đã có nhóm này", name);
        Core.moneyCat(S, type, name, true, Date.now()); save(); reopen(`[data-catnew="${type}"]`);
      }));
      m.querySelectorAll("[data-catdel]").forEach(b => b.onclick = async () => {
        const c = S.moneyCats.find(c => c.id === b.dataset.catdel); if (!c) return;
        const n = used(c.id);
        if (n && !(await confirmBox(`Xoá nhóm "${c.name}"? ${n} khoản sẽ chuyển sang "${Core.FALLBACK_CAT[c.type]}".`))) return catModal();
        const index = S.moneyCats.indexOf(c);
        const r = Core.removeMoneyCat(S, c.id);
        save(); catModal();
        toast("Đã xoá nhóm", c.name, () => {
          Core.restoreItem(S, "moneyCats", r.cat, index);
          r.moved.forEach(id => { const x = S.money.find(y => y.id === id); if (x) { x.catId = r.cat.id; Core.touch(x); } });
          save(); if ($("#modalRoot .cat-cols")) catModal(); else render();
        });
      });
    });
  }

  // Nhập / xuất CSV
  function csvModal() {
    const [y, m] = UI.moneyMonth.split("-").map(Number);
    const li = UI.lastImport && S.money.some(x => x.importId === UI.lastImport.id) ? UI.lastImport : null;
    openModal(`<h2>Nhập / xuất CSV</h2>
      <div class="csv-grid">
        <button class="btn" data-csv="month">Xuất tháng ${m}/${y}</button>
        <button class="btn" data-csv="all">Xuất toàn bộ</button>
        <button class="btn" data-csv="sample">Tải file mẫu</button>
        <button class="btn primary" data-csv="import">Nhập file CSV…</button>
      </div>
      <input type="file" id="csvFile" accept=".csv,text/csv,text/plain" hidden/>
      <p class="muted" style="font-size:13px;margin:14px 0 0">Cột: <b>Ngày, Loại, Số tiền, Nhóm, Ghi chú</b>. Ngày dạng 15/12/2026 hoặc 2026-12-15; số tiền 45000, 45.000 hoặc 45k; Loại là Thu hoặc Chi. Nhập chỉ thêm khoản mới, không ghi đè; được xem trước khi thêm.</p>
      ${li ? `<div class="foot" style="justify-content:flex-start"><button class="btn danger" data-csv="undo">Hoàn tác lần nhập gần nhất (${li.n} khoản)</button></div>` : ""}
      <div class="foot"><button class="btn" data-csv="close">Đóng</button></div>`, md => {
      md.querySelectorAll("[data-csv]").forEach(b => b.onclick = () => {
        const k = b.dataset.csv;
        if (k === "close") return closeModal();
        if (k === "import") return $("#csvFile", md).click();
        if (k === "undo") { const n = Core.undoMoneyImport(S, li.id); UI.lastImport = null; save(); closeModal(); render(); return toast("Đã hoàn tác lần nhập", `${n} khoản đã bỏ`); }
        if (k === "sample") return downloadText("wind-planner-thu-chi-mau.csv", Core.toCSV(Core.MONEY_CSV_SAMPLE), "text/csv;charset=utf-8");
        const list = k === "month" ? S.money.filter(x => x.date.startsWith(UI.moneyMonth)) : S.money;
        if (!list.length) return toast("Không có khoản nào để xuất");
        const name = `wind-planner-thu-chi-${k === "month" ? UI.moneyMonth : "tat-ca"}.csv`;
        downloadText(name, Core.toCSV(Core.moneyCSVRows(S, list)), "text/csv;charset=utf-8");
        toast("Đã xuất file CSV", `${name} · ${list.length} khoản`);
      });
      $("#csvFile", md).addEventListener("change", async e => {
        const file = e.target.files[0]; if (!file) return;
        try { importPreviewModal(file.name, Core.previewMoneyCSV(S, await readText(file))); }
        catch (err) { toast("Không đọc được file", String(err.message || err)); }
      });
    });
  }
  // Đọc file chữ: UTF-8 trước; nếu có ký tự lỗi (file lưu bằng Excel kiểu ANSI) thì đọc lại theo bảng mã Windows-1258/1252
  async function readText(file) {
    const buf = await file.arrayBuffer();
    const utf8 = new TextDecoder("utf-8").decode(buf);
    if (!utf8.includes("�")) return utf8;
    for (const enc of ["windows-1258", "windows-1252"]) { try { return new TextDecoder(enc).decode(buf); } catch (e) { /* trình duyệt không có bảng mã này */ } }
    return utf8;
  }
  function importPreviewModal(fileName, p) {
    const ok = p.rows.filter(r => r.item && !r.dup), dup = p.rows.filter(r => r.dup), bad = p.rows.filter(r => r.error);
    if (!p.rows.length) return toast("File không có dòng nào", fileName);
    const rowHtml = (r, i) => r.error
      ? `<tr class="bad"><td></td><td>${r.line}</td><td colspan="5">${esc(r.error)}</td></tr>`
      : `<tr class="${r.dup ? "dup" : ""}"><td><input type="checkbox" data-row="${i}" ${r.dup ? "" : "checked"}/></td><td>${r.line}</td><td>${vnDate(r.item.date)}</td><td>${TYPES[r.item.type]}</td>
          <td class="num">${plainMoney(r.item.amount)}</td><td>${esc(r.item.catName)}</td><td>${esc(r.item.note)}${r.dup ? ` <span class="badge overdue">nghi trùng</span>` : ""}</td></tr>`;
    openModal(`<h2>Xem trước: ${esc(fileName)}</h2>
      <div class="imp-sum"><span><b>${ok.length}</b> dòng hợp lệ</span>${dup.length ? `<span><b>${dup.length}</b> dòng nghi trùng (mặc định bỏ qua)</span>` : ""}${bad.length ? `<span class="warn"><b>${bad.length}</b> dòng lỗi</span>` : ""}</div>
      ${p.newCats.length ? `<p class="muted" style="font-size:13px;margin:4px 0 8px">Sẽ tạo nhóm mới: ${p.newCats.map(c => `${TYPES[c.type]} · <b>${esc(c.name)}</b>`).join(", ")}</p>` : ""}
      <div class="imp-table scroll"><table><thead><tr><th></th><th>Dòng</th><th>Ngày</th><th>Loại</th><th class="num">Số tiền</th><th>Nhóm</th><th>Ghi chú</th></tr></thead>
        <tbody>${p.rows.map(rowHtml).join("")}</tbody></table></div>
      <div class="foot"><button class="btn" id="impCancel">Huỷ</button><button class="btn primary" id="impGo"></button></div>`, m => {
      m.classList.add("wide");
      const picked = () => [...m.querySelectorAll("[data-row]")].filter(c => c.checked).map(c => p.rows[+c.dataset.row].item);
      const btn = $("#impGo", m);
      const sync = () => { const n = picked().length; btn.textContent = n ? `Thêm ${n} khoản` : "Chưa chọn dòng nào"; btn.disabled = !n; };
      m.querySelectorAll("[data-row]").forEach(c => c.addEventListener("change", sync)); sync();
      $("#impCancel", m).onclick = closeModal;
      btn.onclick = () => {
        const items = picked(); if (!items.length) return;
        const importId = "imp" + Date.now().toString(36);
        Core.applyMoneyImport(S, items, importId, Date.now(), uid);
        UI.lastImport = { id: importId, n: items.length };
        const months = [...new Set(items.map(x => x.date.slice(0, 7)))].sort();
        if (!months.includes(UI.moneyMonth)) UI.moneyMonth = months[months.length - 1];
        save(); closeModal(); render();
        toast(`Đã thêm ${items.length} khoản`, fileName, () => { Core.undoMoneyImport(S, importId); UI.lastImport = null; save(); render(); });
      };
    });
  }
  Object.assign(actions, {
    mMonth: el => { const [y, m] = UI.moneyMonth.split("-").map(Number); const d = new Date(y, m - 1 + Number(el.dataset.v), 1); UI.moneyMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); },
    mType: el => { UI.moneyType = el.dataset.v; render(); },
    mBreak: el => { UI.moneyBreak = el.dataset.v; render(); },
    mCats: () => catModal(),
    mCsv: () => csvModal(),
    editTx: el => { const x = S.money.find(t => t.id === el.dataset.id); if (x) txModal(x); },
    delTx: el => { const x = S.money.find(t => t.id === el.dataset.id); removeWithUndo("money", x, "Đã xoá giao dịch", x && money(x.amount)); },
  });

  // ---------- LƯU TRỮ ----------
  function renderArchive() {
    const done = S.tasks.filter(t => t.repeat === "none" && t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    main.innerHTML = `
      <div class="page-head"><h1>Lưu trữ</h1><div class="sub">${done.length} việc đã hoàn thành</div><div class="spacer"></div>${done.length ? `<button class="btn danger" data-act="clearDone">Xoá tất cả</button>` : ""}</div>
      <div class="scroll" style="flex:1;max-width:900px"><div class="cards">
        ${done.map(t => `<div class="card is-done"><button class="check done" data-act="done" data-id="${t.id}" data-ds="${t.date || ""}" title="Khôi phục">✓</button>
          <div class="body"><h3>${esc(t.title)}</h3><div class="meta">${esc(metaLine(t, t.date))}${t.doneAt ? " · xong lúc " + new Date(t.doneAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : ""}</div></div>
          <button class="icon-btn del" data-act="del" data-id="${t.id}" title="Xoá">${I.trash}</button></div>`).join("") || `<div class="empty">Chưa có việc nào hoàn thành.</div>`}
      </div></div>`;
  }
  actions.clearDone = async () => {
    if (!(await confirmBox("Xoá vĩnh viễn mọi việc đã hoàn thành?"))) return;
    // Xoá cả sự kiện trên Google, nếu không chúng sẽ hiện lại thành sự kiện Google thường
    S.tasks.filter(t => t.repeat === "none" && t.done).forEach(t => { queueGoogleDelete(t); Core.removeItem(S, "tasks", t.id); });
    save(); render(); syncSoon();
  };
  const confirmBox = msg => new Promise(resolve => {
    openModal(`<h2>Xác nhận</h2><p style="margin:0 0 6px">${esc(msg)}</p>
      <div class="foot"><button class="btn" id="cbNo">Huỷ</button><button class="btn primary" id="cbYes">Đồng ý</button></div>`, m => {
      $("#cbNo", m).onclick = () => { closeModal(); resolve(false); };
      $("#cbYes", m).onclick = () => { closeModal(); resolve(true); };
    });
  });

  // ---------- CÀI ĐẶT ----------
  // Thông tin app từ Rust (bản .exe): số phiên bản, có phải bản dev không
  const App = { version: "", dev: false, autostart: false };
  async function loadAppInfo() {
    if (!isTauri()) return;
    try { Object.assign(App, await invoke("app_info")); } catch (e) { console.error(e); }
  }
  async function autostartState() {
    if (!isTauri() || App.dev) return null;
    try { return await invoke("plugin:autostart|is_enabled"); } catch (e) { return null; }
  }
  // Mở khi bật máy tính. Bản dev không bao giờ đăng ký (exe dev cần máy chủ dev đang chạy mới mở được).
  // Lần đầu chạy bản .exe: bật sẵn. Các lần sau, nếu đang bật thì ghi lại đường dẫn exe hiện tại (app vừa cập nhật hoặc bị chuyển chỗ).
  async function setupAutostart() {
    if (!isTauri() || App.dev) return;
    try {
      if (!S.device.autostartInit) { S.device.autostartInit = true; save(); await invoke("plugin:autostart|enable"); }
      else if (await invoke("plugin:autostart|is_enabled")) await invoke("plugin:autostart|enable");
    } catch (e) { console.error(e); }
  }

  // Nhóm trong trang Cài đặt. Thêm mục mới: viết vào hàm của nhóm tương ứng trong SET_BODY và gắn sự kiện trong wireSettings.
  const SET_GROUPS = [["general", "Chung"], ["notify", "Thông báo & âm thanh"], ["data", "Dữ liệu"], ["ai", "AI"], ["keys", "Phím tắt"]];
  const SET_TAB_KEY = "wind-settings-tab";
  const setTab = () => { const t = localStorage.getItem(SET_TAB_KEY); return SET_GROUPS.some(g => g[0] === t) ? t : "general"; };
  const row = (title, sub, control = "", attrs = "") => `<div class="panel setting" ${attrs}><div class="t"><b>${title}</b><small>${sub}</small></div>${control}</div>`;
  const SHORTCUTS = [
    ["N", "Thêm việc"], ["Ctrl + K", "Thêm nhanh trong Kế hoạch"], ["1 … 9", "Chuyển trang: Hôm nay, Planner, Tin tức, Ý tưởng, Phỏng vấn Java, System Design, Môn học, Ghi chú, Thói quen"],
    ["Ctrl + J", "Tạo việc bằng AI"], ["Alt + ←", "Quay lại màn hình trước"], ["Esc", "Đóng hộp thoại"], ["Ctrl + Enter", "Lưu ô Ghi nhanh thành ghi chú"],
  ];
  const kbd = s => s.split(" ").map(p => /^[+…]$/.test(p) ? `<span class="muted">${p}</span>` : `<kbd>${esc(p)}</kbd>`).join(" ");
  const SET_BODY = {
    general: () => [
      row("Mở khi bật máy tính",
        !isTauri() ? "Chỉ có trong bản app .exe" : App.dev ? "Bản dev không tự mở khi bật máy. Hãy dùng bản cài .exe" : "Tự mở Wind Planner, cửa sổ mở to, khi bật máy",
        isTauri() && !App.dev ? `<button class="switch" id="asSwitch" data-act="setAutostart"></button>` : ""),
      row("Giao diện tối", "Đổi màu sáng/tối", `<button class="switch ${S.settings.theme === "dark" ? "on" : ""}" data-act="setTheme"></button>`),
      bgPanel(),
      imgPanel(),
      App.version ? row(`Phiên bản ${esc(App.version)}${App.dev ? " (bản dev)" : ""}`,
        App.dev ? "Bản dev không tự cập nhật" : `<span id="updStatus">${updStatusText()}</span>`,
        canUpdate() ? `<button class="btn" id="updBtn" data-act="checkUpdate">Kiểm tra cập nhật</button>` : "") : "",
    ],
    notify: () => [
      row("Thông báo nhắc việc", "Đến giờ: thông báo Windows + phát nhạc (khi app đang mở, kể cả thu nhỏ)", `<button class="switch ${S.settings.notify ? "on" : ""}" data-act="setNotify"></button>`),
      row("Kiểu thông báo mặc định", "Áp dụng cho việc chưa chọn riêng và sự kiện Google",
        `<select class="in" id="setAlert">${["once", "repeat"].map(k => `<option value="${k}" ${(S.settings.alertDefault || "once") === k ? "selected" : ""}>${ALERTS[k]}</option>`).join("")}</select>`),
      row("Nhắc lại mỗi", `Với kiểu “Lặp lại đến khi tắt” (tối đa ${MAX_RINGS} lần)`,
        `<select class="in" id="setEvery">${[1, 2, 5, 10, 15, 30].map(n => `<option value="${n}" ${repeatEvery() === n ? "selected" : ""}>${n} phút</option>`).join("")}</select>`),
      `<div class="panel setting"><div class="t"><b>Nhạc báo thức</b><small id="soundHint">${S.device.sound === "custom" ? "Đang dùng file nhạc của bạn" : S.device.sound === "link" ? "Đang dùng link nhạc bên ngoài" : "Chọn giai điệu có sẵn, file nhạc trên máy hoặc link nhạc"}</small></div>
        <select class="in" id="setSound">${Object.entries(SOUNDS).map(([k, v]) => `<option value="${k}" ${(S.device.sound || "melody") === k ? "selected" : ""}>${v}</option>`).join("")}</select>
        <button class="btn" data-act="pickSound">Chọn file…</button><input type="file" id="soundFile" accept="audio/*" hidden/>
        <button class="btn" data-act="testSound">Nghe thử</button></div>`,
      S.device.sound === "link" ? `<div class="panel setting"><div class="t"><b>Link nhạc</b><small id="linkHint">${linkHint(S.device.soundUrl)}</small>
        <input class="in" id="soundUrl" type="url" placeholder="https://… (link file .mp3 hoặc YouTube, Spotify, Zing MP3…)" value="${esc(S.device.soundUrl || "")}" style="width:100%;margin-top:8px"/></div>
        <button class="btn primary" data-act="saveSoundUrl">Lưu link</button></div>` : "",
      row("Âm lượng", `<span id="volHint">${Math.round(Sound.vol() * 100)}%</span>`,
        `<input type="range" id="setVol" min="0" max="100" step="5" value="${Math.round(Sound.vol() * 100)}" style="width:180px"/>`),
    ],
    data: () => [
      drivePanel(),
      interviewPanel(),
      row("Nơi lưu dữ liệu", `<span id="dataPath">${isTauri() ? "Đang lấy đường dẫn…" : "Bản web: lưu trong trình duyệt này (localStorage). Bản .exe lưu ra file data.json."}</span>`,
        isTauri() ? `<button class="btn" data-act="openDataDir">Mở thư mục</button>` : ""),
      row("Sao lưu dữ liệu", "Tải toàn bộ dữ liệu ra file JSON. File không chứa mã đăng nhập Google.", `<button class="btn" data-act="exportData">Xuất file</button>`),
      row("Khôi phục dữ liệu", "Nhập lại từ file JSON đã sao lưu (ghi đè dữ liệu hiện tại, giữ tài khoản Google đang đăng nhập)",
        `<button class="btn" data-act="importData">Nhập file</button><input type="file" id="importFile" accept=".json,application/json" hidden/>`),
      row("Xoá toàn bộ dữ liệu", "Bắt đầu lại từ đầu với dữ liệu mẫu", `<button class="btn danger" data-act="resetData">Đặt lại</button>`),
    ],
    ai: () => [
      `<div class="panel setting ai-set"><div class="t"><b>Key Gemini của bạn</b><small id="aiKeyHint">Đang kiểm tra…</small>
        <ol class="ai-steps"><li>Mở <a href="#" data-act="gLinkOpen" data-url="https://aistudio.google.com/apikey">aistudio.google.com/apikey</a> và đăng nhập Google.</li>
          <li>Bấm <b>Create API key</b> rồi chép key.</li>
          <li>Dán vào ô dưới, bấm <b>Lưu</b>. Key ${isTauri() ? "được cất trong Windows Credential Manager" : "chỉ lưu trong trình duyệt này"}, không nằm trong file sao lưu hay Google Drive.</li></ol>
        <div class="row" style="margin-top:10px;flex-wrap:wrap"><input class="in" id="aiKeyIn" type="password" autocomplete="off" placeholder="Dán key Gemini…" style="flex:1;min-width:220px"/>
          <button class="btn primary" data-act="aiSaveKey">Lưu</button><button class="btn" data-act="aiTestKey">Kiểm tra key</button><button class="btn danger" data-act="aiDelKey">Xoá key</button></div></div></div>`,
      row("Model", `Model Gemini dùng để tạo việc. Để trống = ${Core.AI_MODEL_DEFAULT}`, `<input class="in" id="aiModel" value="${esc(S.settings.aiModel || "")}" placeholder="${Core.AI_MODEL_DEFAULT}" style="width:200px"/>`),
      row("Tạo việc bằng AI", "Gõ một câu như “mai 3h chiều họp nhóm, thứ 6 nộp báo cáo”. AI tách thành các việc để bạn xem, sửa rồi mới thêm. Phím tắt Ctrl+J.", `<button class="btn" data-act="aiOpen">✨ Dùng thử</button>`),
      `<div class="muted" style="padding:0 4px;font-size:13px">Câu bạn nhập được gửi tới Google Gemini bằng key của bạn. Lượt dùng miễn phí do Google giới hạn theo key.</div>`,
    ],
    keys: () => [
      `<div class="panel keys">${SHORTCUTS.map(([k, v]) => `<div class="key-row"><span>${esc(v)}</span><span class="key-k">${kbd(k)}</span></div>`).join("")}</div>`,
      `<div class="muted" style="padding:0 4px;font-size:13px">Phím tắt một chữ (N, 1…6) không chạy khi đang gõ trong ô nhập hoặc đang mở hộp thoại.</div>`,
    ],
  };
  // Thẻ Nền: 12 màu có sẵn + ô tự chọn màu. Mỗi ô hiện đúng màu nền sẽ dùng ở giao diện đang bật.
  function bgPanel() {
    const cur = S.settings.bg || Core.BG_DEFAULT, dark = S.settings.theme === "dark";
    const custom = /^#/.test(cur) ? cur : "";
    const sw = (key, label, base) => {
      const v = Core.bgVars(key, dark), fill = v ? v["--bg"] : "var(--bg-default)";
      return `<button class="bg-sw ${cur === key ? "on" : ""}" data-act="setBg" data-v="${key}" title="${esc(label)}" style="--sw:${fill};--dot:${base}"><i></i><span>${esc(label.replace(" (mặc định)", ""))}</span></button>`;
    };
    return `<div class="panel setting bg-set"><div class="t"><b>Nền</b><small>Một màu nền chung cho mọi trang. Độ sáng tự chỉnh theo giao diện sáng/tối để chữ luôn dễ đọc.</small></div>
      <div class="bg-grid">${Core.BG_PRESETS.map(([k, label, base]) => sw(k, label, base)).join("")}
        <label class="bg-sw custom ${custom ? "on" : ""}" title="Tự chọn màu" style="--sw:${custom ? Core.bgVars(custom, dark)["--bg"] : "transparent"};--dot:${custom || "conic-gradient(#e5484d, #f5a524, #46a758, #3e63dd, #8e4ec6, #e5484d)"}">
          <i></i><span>Tự chọn</span><input type="color" id="bgPick" value="${custom || Core.bgBase(cur) || "#7dba80"}"/></label></div></div>`;
  }
  function renderSettings() {
    const tab = setTab();
    main.innerHTML = `
      <div class="page-head"><h1>Cài đặt</h1></div>
      <div class="set-wrap">
        <nav class="panel set-nav">${SET_GROUPS.map(([k, v]) => `<button class="${k === tab ? "on" : ""}" data-act="setTab" data-v="${k}">${v}</button>`).join("")}</nav>
        <div class="scroll" data-keep-scroll="set-${tab}"><div class="settings">
          ${SET_BODY[tab]().join("")}
        </div></div>
      </div>`;
    wireSettings();
  }
  // Gắn sự kiện cho các ô của nhóm đang mở (nhóm khác không có trên màn hình)
  function wireSettings() {
    const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };
    on("#importFile", "change", async e => {
      const file = e.target.files[0]; if (!file) return;
      try {
        const next = Core.forImport(S, JSON.parse(await file.text()));
        try { await snapshot("pre-import", S); } catch (err) { console.error(err); }
        S = next; normalize();
        save(); render(); toast("Đã khôi phục dữ liệu", file.name);
        syncSoon();
      } catch (err) { toast("Không nhập được", String(err.message || err)); }
      e.target.value = ""; // chọn lại cùng file vẫn chạy
    });
    on("#bgPick", "input", e => applyBg(e.target.value)); // xem trước khi đang kéo
    on("#bgPick", "change", e => { S.settings.bg = e.target.value.toLowerCase(); save(); render(); });
    on("#setAlert", "change", e => { S.settings.alertDefault = e.target.value; save(); });
    on("#setEvery", "change", e => { S.settings.repeatEvery = +e.target.value; save(); });
    on("#setSound", "change", async e => {
      S.device.sound = e.target.value; save();
      if (e.target.value === "custom" && !(await Sound.loadCustom())) return $("#soundFile").click();
      if (e.target.value === "link") { render(); const i = $("#soundUrl"); if (i && !i.value) return i.focus(); }
      Sound.play();
    });
    on("#setVol", "input", e => { S.device.volume = +e.target.value / 100; $("#volHint").textContent = e.target.value + "%"; if (Sound.audio) Sound.audio.volume = Sound.vol(); save(); });
    on("#soundFile", "change", async e => {
      const file = e.target.files[0]; if (!file) return;
      const max = isTauri() ? 15 : 3; // MB — bản web lưu trong localStorage nên giới hạn nhỏ
      if (file.size > max * 1024 * 1024) return toast("File quá lớn", `Tối đa ${max} MB`);
      try {
        let data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(file); });
        // một số file (m4a, flac…) không có MIME → gắn audio/* để WebView phát được
        data = data.replace(/^data:[^;,]*/, "data:" + (/^audio\//.test(file.type) ? file.type : "audio/mpeg"));
        if (isTauri()) await invoke("save_sound", { data }); else localStorage.setItem(SOUND_KEY, data);
        Sound.custom = data; S.device.sound = "custom"; save(); render();
        toast("Đã đặt nhạc báo thức", file.name); Sound.play("custom", 8000);
      } catch (err) { toast("Không dùng được file này", String(err.message || err)); }
    });
    on("#soundUrl", "input", e => { $("#linkHint").textContent = linkHint(e.target.value.trim()); });
    on("#soundUrl", "keydown", e => { if (e.key === "Enter") actions.saveSoundUrl(); });
    if (isTauri() && $("#dataPath")) invoke("data_path").then(p => { const el = $("#dataPath"); if (el) el.textContent = p + "  (tự sao lưu mỗi ngày vào thư mục backups, giữ 7 ngày gần nhất)"; }).catch(() => {});
    updateUpdUI();
    wireImgPanel(on);
    on("#aiModel", "change", e => { S.settings.aiModel = e.target.value.trim(); save(); });
    if ($("#aiKeyHint")) aiKey().then(k => {
      const el = $("#aiKeyHint"), acc = aiAccount(); if (!el) return;
      el.textContent = k ? `Đang dùng key của bạn (${k.slice(0, 4)}…${k.slice(-4)}). Bấm Kiểm tra key để thử.`
        : acc ? `Chưa có key riêng: đang dùng lượt miễn phí chung (giới hạn mỗi ngày) qua tài khoản ${acc.email}. Muốn dùng không giới hạn thì thêm key riêng.`
        : "Chưa có key. Làm theo 3 bước dưới (miễn phí)" + (isTauri() ? ", hoặc kết nối Google ở trang Tài khoản để dùng lượt miễn phí chung." : ".");
    });
    on("#driveAcc", "change", e => {
      Object.assign(S.google.drive, { email: e.target.value, folderId: "", fileId: "", seen: {}, lastSync: 0, lastHash: "", since: 0 });
      save(); render(); if (driveAcc()) syncDrive(true);
    });
    if ($("#asSwitch")) autostartState().then(v => { const sw = $("#asSwitch"); if (sw && v != null) sw.classList.toggle("on", !!v); });
  }
  Object.assign(actions, {
    setTheme: () => { S.settings.theme = S.settings.theme === "dark" ? "light" : "dark"; save(); render(); },
    pickSound: () => $("#soundFile").click(),
    saveSoundUrl: () => {
      const url = $("#soundUrl").value.trim();
      if (url && !validUrl(url)) return toast("Link không hợp lệ", "Link phải bắt đầu bằng http:// hoặc https://");
      S.device.soundUrl = url; save();
      toast(url ? "Đã lưu link nhạc" : "Đã xoá link nhạc", url ? (isAudioUrl(url) ? "Sẽ phát ngay trong app khi đến giờ" : "Sẽ mở link khi đến giờ") : "Báo thức dùng giai điệu có sẵn");
    },
    testSound: el => {
      if (Sound.timer || Sound.audio) { Sound.stop(); el.textContent = "Nghe thử"; return; }
      Sound.play(undefined, 8000); el.textContent = "Dừng";
      setTimeout(() => { if (el.isConnected) el.textContent = "Nghe thử"; }, 8000);
    },
    setNotify: () => { S.settings.notify = !S.settings.notify; save(); render(); if (S.settings.notify) askNotifyPermission(); },
    setBg: el => { S.settings.bg = el.dataset.v; save(); render(); },
    setTab: el => { localStorage.setItem(SET_TAB_KEY, el.dataset.v); render(); },
    setAutostart: async el => {
      if (!isTauri() || App.dev) return;
      try {
        const on = await invoke("plugin:autostart|is_enabled");
        await invoke(on ? "plugin:autostart|disable" : "plugin:autostart|enable");
        el.classList.toggle("on", !on); toast(on ? "Đã tắt mở khi bật máy tính" : "Wind Planner sẽ tự mở khi bật máy tính");
      } catch (e) { toast("Không đổi được", String(e)); }
    },
    exportData: () => {
      const blob = new Blob([JSON.stringify(Core.forExport(S), null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `wind-planner-${today()}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast("Đã xuất file sao lưu", a.download);
    },
    importData: () => $("#importFile").click(),
    openDataDir: () => invoke("open_data_dir").catch(e => toast("Không mở được", String(e))),
    resetData: async () => {
      if (!(await confirmBox("Xoá toàn bộ dữ liệu và bắt đầu lại? (Tài khoản Google vẫn giữ)"))) return;
      try { await snapshot("pre-reset", S); } catch (e) { console.error(e); }
      // Ghi dấu đã xoá cho mọi mục cũ, giữ tài khoản Google và cài đặt của máy
      const g = S.google, device = S.device, removed = S.removed, now = Date.now();
      Core.KINDS.forEach(k => S[k].forEach(x => removed[k].push({ id: x.id, deletedAt: now })));
      S = sample(); normalize();
      Object.assign(S, { google: { ...g, deleted: [] }, device, removed });
      save(); render();
    },
  });

  // ---------- GOOGLE CALENDAR (đồng bộ hai chiều) ----------
  const G = { busy: false, error: null, connecting: false, timer: null };
  const enc = encodeURIComponent;
  const CAL = "https://www.googleapis.com/calendar/v3";
  const CFG = window.WIND_CONFIG || {};
  const baked = () => !!(CFG.googleClientId && CFG.googleClientSecret);
  const gCid = () => baked() ? CFG.googleClientId : S.google.clientId;
  const gSec = () => baked() ? CFG.googleClientSecret : S.google.clientSecret;
  const accByEmail = email => S.google.accounts.find(a => a.email === email);
  const pushAcc = () => accByEmail(S.google.pushAccount) || S.google.accounts[0];
  // Mốc thời gian đầy đủ: 15/12 14:03:22 (kèm năm nếu cần)
  function stamp(ts, year) {
    const d = new Date(ts);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}${year ? "/" + d.getFullYear() : ""} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  const syncBtnLabel = () => G.busy ? "⟳ Đang đồng bộ…" : `↻ Google${S.google.lastSync ? ` <small class="sync-at">${stamp(S.google.lastSync)}</small>` : " · chưa đồng bộ"}`;
  const syncStatusText = () => G.error ? `<span style="color:var(--warn)">Lỗi: ${esc(G.error)}</span>` : `Lần cuối: ${S.google.lastSync ? stamp(S.google.lastSync, true) + " (" + ago(S.google.lastSync) + ")" : "chưa đồng bộ"} · ${S.gEvents.length} sự kiện · tự đồng bộ mỗi 10 phút và sau mỗi lần sửa việc`;
  // Cập nhật nút / chấm / dòng trạng thái đồng bộ tại chỗ, không vẽ lại cả màn hình
  function updateSyncUI() {
    const dot = $("#syncDot");
    if (dot) { dot.className = "sync-dot " + (!S.google.accounts.length ? "" : G.busy ? "busy" : G.error ? "err" : "ok"); dot.title = G.error || (S.google.lastSync ? "Đồng bộ lúc " + stamp(S.google.lastSync, true) : ""); }
    main.querySelectorAll('[data-act="gSync"]').forEach(b => {
      b.disabled = !!G.busy;
      b.innerHTML = b.dataset.short ? syncBtnLabel() : G.busy ? "⟳ Đang đồng bộ…" : "↻ Đồng bộ ngay";
    });
    const st = $("#syncStatus"); if (st) st.innerHTML = syncStatusText();
  }
  function ago(ts) {
    if (!ts) return "chưa đồng bộ";
    const m = Math.round((Date.now() - ts) / 60000);
    return m < 1 ? "vừa xong" : m < 60 ? `${m} phút trước` : `${Math.round(m / 60)} giờ trước`;
  }
  function eventsOn(ds) {
    return (S.gEvents || []).filter(e => e.allDay ? (e.date <= ds && ds < e.endDate) : e.date === ds)
      .sort((a, b) => (a.allDay ? "" : a.time).localeCompare(b.allDay ? "" : b.time));
  }
  const evTime = e => e.allDay ? "Cả ngày" : `${e.time} – ${e.endTime}`;
  const evDay = e => e.date;
  // Nút "Dời": kèm số lần đã dời ở dưới icon
  const laterBtn = (act, id, tip, n, extra = "") =>
    `<button class="icon-btn postpone" data-act="${act}" data-id="${id}" ${extra} title="${tip}${n ? ` · đã dời ${n} lần` : ""}">${I.later}${n ? `<small class="pp-n">${n}</small>` : ""}</button>`;
  function gCard(e, ds) {
    return `<div class="card ${e.done ? "is-done" : ""} ${gStarred(e) ? "is-star" : ""} ${evState(e, ds || e.date) === "todo" ? "is-late" : ""} ${evState(e, ds || e.date) === "now" ? "is-now" : ""}" data-act="gOpen" data-id="${esc(e.id)}" style="--gc:${esc(e.color)}">
      ${e.canEdit === false ? `<span class="check ro" title="Lịch chỉ xem"></span>` : `<button class="check ${e.done ? "done" : ""}" data-act="gDone" data-id="${esc(e.id)}" title="${e.done ? "Bỏ hoàn thành" : "Hoàn thành"}">✓</button>`}
      ${lineBody(e.title, e.allDay ? "" : evTime(e), [e.note, e.location].filter(Boolean).join("\n"))}
      <div class="actions">
        <button class="icon-btn star ${gStarred(e) ? "on" : ""}" data-act="gStar" data-id="${esc(e.id)}" data-tip="${gStarred(e) ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}">${gStarred(e) ? I.starOn : I.star}</button>
        <button class="icon-btn" data-act="focusTask" data-id="${esc("g:" + e.id)}" title="Bắt đầu tập trung">${I.tomato}</button>${e.canEdit === false ? "" : `
        ${e.recurring ? "" : laterBtn("gLater", esc(e.id), "Dời sang ngày mai · chuột phải để chọn ngày", S.gPostponed[e.id])}
        <button class="icon-btn del" data-act="gDel" data-id="${esc(e.id)}" title="Xoá">${I.trash}</button>`}
      </div>
    </div>`;
  }
  const gFind = id => S.gEvents.find(x => x.id === id);
  // Đánh dấu quan trọng cho sự kiện Google: lưu riêng theo id vì mỗi lần đồng bộ sự kiện được tạo lại
  function gStarred(e) { return !!(S.gStarred && S.gStarred[e.id]); }
  const gPath = e => {
    const acc = accByEmail(e.email);
    const calId = e.calId || (acc && acc.calendars && (acc.calendars.find(c => c.summary === e.calName) || {}).id) || "primary";
    return [acc, `/calendars/${enc(calId)}/events/${enc(e.evId || e.id.split("|").slice(1).join("|"))}`, calId];
  };
  async function gPatch(e, body, okMsg) {
    const [acc, path, calId] = gPath(e);
    if (!acc || !isTauri()) return toast("Chỉ sửa được trong bản app khi đã đăng nhập Google");
    if (e.canEdit === false) return toast("Lịch này chỉ cho xem", e.calName);
    try {
      const r = await gApi(acc, "PATCH", path, body);
      const cal = (acc.calendars || []).find(c => c.id === calId) || { color: e.color, summary: e.calName };
      Object.assign(e, mapEvent(r, acc, cal)); save(); render(); if (okMsg) toast(okMsg, e.title);
    } catch (err) { toast("Không lưu được", String(err.message || err)); render(); }
  }
  Object.assign(actions, {
    gStar: el => {
      const e = gFind(el.dataset.id); if (!e) return;
      if (S.gStarred[e.id]) delete S.gStarred[e.id]; else S.gStarred[e.id] = true;
      save(); render();
    },
    gDone: el => {
      const e = gFind(el.dataset.id); if (!e) return;
      e.done = !e.done; render(); // cập nhật ngay trên màn hình
      gPatch(e, { summary: (e.done ? "✓ " : "") + e.title });
    },
    gLater: (el, ev, to) => {
      const e = gFind(el.dataset.id); if (!e) return;
      if (to === e.date) return;
      const n = to ? Math.round((parse(to) - parse(e.date)) / 864e5) : 1;
      const shift = d => addDays(d, n);
      S.gPostponed[e.id] = (S.gPostponed[e.id] || 0) + 1;
      const body = e.allDay
        ? { start: { date: shift(e.date) }, end: { date: shift(e.endDate) } }
        : { start: { dateTime: `${shift(e.date)}T${e.time}:00`, timeZone: TZ }, end: { dateTime: `${shift(e.endDate || e.date)}T${e.endTime}:00`, timeZone: TZ } };
      gPatch(e, body, "Đã dời sang " + (n === 1 ? "ngày mai" : vnDate(shift(e.date))));
    },
    gDel: async el => {
      const e = gFind(el.dataset.id); if (!e) return;
      if (!(await confirmBox(`Xoá "${e.title}"?`))) return;
      const [acc, path] = gPath(e);
      try { await gApi(acc, "DELETE", path); } catch (err) { if (![404, 410].includes(err.status)) return toast("Không xoá được", String(err.message || err)); }
      S.gEvents = S.gEvents.filter(x => x !== e); save(); render(); toast("Đã xoá", e.title);
    },
  });
  actions.gOpen = el => gEventModal(S.gEvents.find(x => x.id === el.dataset.id));
  function gEventModal(e) {
    if (!e) return;
    const acc = accByEmail(e.email);
    const evId = e.evId || e.id.split("|").slice(1).join("|");
    const calId = e.calId || (acc && acc.calendars && (acc.calendars.find(c => c.summary === e.calName) || {}).id) || "primary";
    const editable = isTauri() && acc && e.canEdit !== false;
    const ro = editable ? "" : "disabled";
    const path = `/calendars/${enc(calId)}/events/${enc(evId)}`;
    openModal(evShell({
      id: "gef", title: e.title, readOnly: !editable, canDelete: editable,
      headExtra: e.link && isTauri() ? `<button type="button" class="icon-btn" data-ev="open" title="Mở trên Google Calendar">${I.ext}</button>` : "",
      rows:
        timeRow(e.date, e.allDay, e.allDay ? "" : e.time, e.allDay ? "" : e.endTime, ro, false) +
        (e.recurring ? evRow(I.repeat, `<span class="muted">Sự kiện lặp lại · thay đổi chỉ áp dụng cho lần này</span>`) : "") +
        evRow(I.loc, `<input class="in" name="location" placeholder="Thêm vị trí" value="${esc(e.location)}" ${ro}/>`) +
        evRow(I.text, `<textarea class="in" name="note" placeholder="Thêm mô tả" ${ro}>${esc(e.note)}</textarea>`) +
        evRow(I.cal, calLabel(e.color, e.calName, e.email) + (editable ? "" : `<span class="muted"> · chỉ xem</span>`), "ev-cal"),
    }), m => {
      const f = wireShell(m, {
        onDelete: async () => {
          if (!(await confirmBox(`Xoá "${e.title}"?`))) return gEventModal(e);
          try { await gApi(acc, "DELETE", path); }
          catch (err) { if (![404, 410].includes(err.status)) return toast("Không xoá được", String(err.message || err)); }
          S.gEvents = S.gEvents.filter(x => x !== e); save(); render(); toast("Đã xoá", e.title);
        },
      });
      const op = m.querySelector('[data-ev="open"]'); if (op) op.onclick = () => invoke("open_url", { url: e.link });
      if (editable) f.addEventListener("submit", async ev => {
        ev.preventDefault();
        if (!f.allDay.checked && !checkEndTime(f)) return;
        const date = f.date.value, allDay = f.allDay.checked || !f.time.value;
        const body = { summary: f.title.value.trim(), description: f.note.value, location: f.location.value.trim() };
        if (allDay) {
          const span = e.allDay ? Math.max(1, Math.round((parse(e.endDate) - parse(e.date)) / 864e5)) : 1;
          body.start = { date, dateTime: null, timeZone: null }; body.end = { date: addDays(date, span), dateTime: null, timeZone: null };
        } else {
          const t1 = f.time.value || "09:00", t2 = f.endTime.value;
          const [h, mi] = t1.split(":").map(Number); const st = parse(date); st.setHours(h, mi);
          let en = parse(date); if (t2) { const [h2, m2] = t2.split(":").map(Number); en.setHours(h2, m2); }
          if (!t2 || en <= st) { en = new Date(st); en.setMinutes(en.getMinutes() + 60); }
          body.start = { dateTime: `${date}T${t1}:00`, timeZone: TZ, date: null };
          body.end = { dateTime: `${ymd(en)}T${hm(en)}:00`, timeZone: TZ, date: null };
        }
        const btn = f.querySelector(".btn.primary"); btn.disabled = true; btn.textContent = "Đang lưu…";
        try {
          const r = await gApi(acc, "PATCH", path, body);
          const cal = (acc.calendars || []).find(c => c.id === calId) || { color: e.color, summary: e.calName };
          Object.assign(e, mapEvent(r, acc, cal));
          save(); closeModal(); render(); toast("Đã lưu", e.title);
        } catch (err) { btn.disabled = false; btn.textContent = "Lưu"; toast("Không lưu được", String(err.message || err)); }
      });
    });
  }

  async function gToken(acc) {
    if (acc.accessToken && acc.expiresAt > Date.now() + 60000) return acc.accessToken;
    const r = await invoke("google_refresh", { clientId: gCid(), clientSecret: gSec(), refreshToken: acc.refreshToken });
    acc.accessToken = r.access_token; acc.expiresAt = Date.now() + (r.expires_in || 3600) * 1000; acc.needsLogin = false;
    if (r.id_token) acc.idToken = r.id_token;
    save();
    return acc.accessToken;
  }
  async function gApi(acc, method, path, body, retried) {
    let token;
    try { token = await gToken(acc); }
    catch (e) { acc.needsLogin = true; throw new Error(`${acc.email}: cần đăng nhập lại (${e})`); }
    const r = await invoke("google_api", { method, url: path.startsWith("http") ? path : CAL + path, token, body: body ?? null });
    if (r.status === 401 && !retried) { acc.expiresAt = 0; return gApi(acc, method, path, body, true); }
    if (r.status >= 400) {
      const ge = (r.body && r.body.error) || {};
      const err = new Error(`Google ${r.status}: ${ge.message || JSON.stringify(r.body)}`); err.status = r.status;
      // Lý do chi tiết (vd. accessNotConfigured, insufficientPermissions, SERVICE_DISABLED) để báo lỗi đúng
      err.reasons = [...(ge.errors || []).map(x => x.reason), ...(ge.details || []).map(x => x.reason), ge.status].filter(Boolean).join(" ");
      const act = (ge.details || []).map(x => x.metadata && x.metadata.activationUrl).find(Boolean);
      if (act) err.activationUrl = act;
      throw err;
    }
    return r.body;
  }
  async function loadCalendars(acc) {
    const r = await gApi(acc, "GET", "/users/me/calendarList?maxResults=250");
    const old = Object.fromEntries((acc.calendars || []).map(c => [c.id, c.enabled]));
    acc.calendars = (r.items || []).map(c => ({
      id: c.id, summary: c.summaryOverride || c.summary, color: c.backgroundColor || "#c27a1a", primary: !!c.primary,
      canEdit: !c.accessRole || c.accessRole === "owner" || c.accessRole === "writer",
      enabled: c.id in old ? old[c.id] : (!!c.primary || c.selected !== false),
    })).sort((a, b) => b.primary - a.primary);
  }
  function eventBody(t) {
    const done = t.repeat === "none" && t.done;
    const body = {
      summary: (done ? "✓ " : "") + t.title,
      description: t.note || "",
      extendedProperties: { private: { windTaskId: t.id } },
      recurrence: t.repeat && t.repeat !== "none" ? ["RRULE:FREQ=" + { daily: "DAILY", weekly: "WEEKLY", monthly: "MONTHLY" }[t.repeat]] : [],
    };
    if (t.time) {
      const [h, m] = t.time.split(":").map(Number); const end = parse(t.date); end.setHours(h, m + 30);
      if (t.endTime && t.endTime > t.time) { const [h2, m2] = t.endTime.split(":").map(Number); end.setHours(h2, m2); }
      body.start = { dateTime: `${t.date}T${t.time}:00`, timeZone: TZ, date: null };
      body.end = { dateTime: `${ymd(end)}T${hm(end)}:00`, timeZone: TZ, date: null };
    } else {
      body.start = { date: t.date, dateTime: null, timeZone: null };
      body.end = { date: addDays(t.date, 1), dateTime: null, timeZone: null };
    }
    return body;
  }
  // Việc lấy từ sự kiện Google: chỉ sửa đúng sự kiện gốc, không bao giờ tạo sự kiện mới
  async function pushImported(t, acc) {
    if (!acc) { t.gDirty = false; return; }
    const path = `/calendars/${enc(t.gCalId || "primary")}/events/${enc(t.gEventId)}`;
    if (t.repeat !== "none") { t.repeat = "none"; toast("Việc lấy từ Google chưa đặt lặp được", t.title); }
    try {
      if (!t.date) { // bỏ ngày -> xoá khỏi Google, thành việc thường trong kho
        await gApi(acc, "DELETE", path);
        t.gEventId = null; t.gImported = null;
      } else {
        const { extendedProperties, recurrence, ...body } = eventBody(t);
        t.gUpdated = (await gApi(acc, "PATCH", path, body)).updated;
      }
    } catch (e) {
      if (![400, 403, 404, 410].includes(e.status)) throw e;
      // Google từ chối (vd. được mời nên không sửa được): lấy lại bản trên Google ở bước kéo về
      if (e.status === 400 || e.status === 403) { t.gUpdated = ""; toast("Google không cho sửa sự kiện này", t.title); }
    }
    t.gDirty = false;
  }
  const TASKS = "https://tasks.googleapis.com/tasks/v1/lists/@default/tasks";
  const hasTasks = acc => !!acc && /\/auth\/tasks(\s|$)/.test(acc.scope || "");
  // Thiếu quyền hoặc chưa bật API: báo ở trạng thái đồng bộ, không làm hỏng phần lịch. Việc vẫn chờ đẩy
  const tasksBlocked = (acc, e) => { G.tasksError = e ? `Google Tasks: ${e.message || e}` : `${acc.email}: đăng nhập lại Google để đẩy việc lên Google Tasks`; };
  async function pushGTask(t) {
    const acc = t.gTaskId ? accByEmail(t.gEmail) : pushAcc();
    if (!acc) { t.gDirty = false; return; }
    if (t.date && !S.google.push) { t.gDirty = false; return; }
    if (!t.date && !t.gTaskId && !t.gEventId) { t.gDirty = false; return; }
    if (!hasTasks(acc)) return tasksBlocked(acc);
    try {
      if (t.gEventId) { // trước đó là sự kiện (vd. việc lặp vừa bỏ lặp)
        const old = accByEmail(t.gEmail);
        if (old) { try { await gApi(old, "DELETE", `/calendars/${enc(t.gCalId || "primary")}/events/${enc(t.gEventId)}`); } catch (e) { if (![404, 410].includes(e.status)) throw e; } }
        t.gEventId = null;
      }
      if (!t.date) { // bỏ ngày -> xoá khỏi Google Tasks
        if (t.gTaskId) { try { await gApi(acc, "DELETE", `${TASKS}/${enc(t.gTaskId)}`); } catch (e) { if (![404, 410].includes(e.status)) throw e; } }
        t.gTaskId = null; t.gDirty = false; return;
      }
      let r;
      if (t.gTaskId) { try { r = await gApi(acc, "PATCH", `${TASKS}/${enc(t.gTaskId)}`, Core.gTaskBody(t)); } catch (e) { if (![404, 410].includes(e.status)) throw e; } }
      if (!r) r = await gApi(acc, "POST", TASKS, Core.gTaskBody(t));
      Object.assign(t, { gTaskId: r.id, gEmail: acc.email, gTaskUpdated: r.updated, gDirty: false });
    } catch (e) { if (e.status !== 403) throw e; tasksBlocked(acc, e); }
  }
  // Kéo thay đổi (tick, sửa, xoá) của các việc đang nằm trên Google Tasks
  async function pullGTasks(acc) {
    const mine = S.tasks.filter(t => t.gTaskId && t.gEmail === acc.email && gWants(t));
    let updated = 0, removed = 0;
    if (!mine.length) return { updated, removed };
    if (!hasTasks(acc)) { tasksBlocked(acc); return { updated, removed }; }
    const remote = new Map();
    let pageToken = "";
    try {
      do {
        const r = await gApi(acc, "GET", `${TASKS}?maxResults=100&showCompleted=true&showHidden=true&showDeleted=true${pageToken ? "&pageToken=" + enc(pageToken) : ""}`);
        for (const x of r.items || []) remote.set(x.id, x);
        pageToken = r.nextPageToken || "";
      } while (pageToken);
    } catch (e) { if (e.status !== 403) throw e; tasksBlocked(acc, e); return { updated, removed }; }
    for (const t of mine) {
      const r = remote.get(t.gTaskId);
      if (!r || t.gDirty) continue;
      if (r.deleted) { Core.removeItem(S, "tasks", t.id); removed++; }
      else if (r.updated > (t.gTaskUpdated || "") && Core.applyGTask(r, t)) { t.updatedAt = Date.now(); updated++; }
    }
    return { updated, removed };
  }
  // Chỉ đồng bộ lịch học (mặc định bật): việc khác không đẩy lên, không kéo về, không xoá theo. Trên Google không bị động tới
  const gWants = t => !S.google.studyOnly || Core.isStudyTask(t);
  async function pushTask(t) {
    if (!gWants(t)) { t.gDirty = false; return; }
    const linkedAcc = t.gEventId ? accByEmail(t.gEmail) : null;
    if (t.gImported) return pushImported(t, linkedAcc);
    if (Core.wantsGTask(t)) return pushGTask(t);
    if (t.gTaskId) { // việc vừa chuyển sang lặp lại: rời Google Tasks, thành sự kiện
      const acc = accByEmail(t.gEmail);
      if (acc) { try { await gApi(acc, "DELETE", `${TASKS}/${enc(t.gTaskId)}`); } catch (e) { if (![404, 410].includes(e.status)) throw e; } }
      t.gTaskId = null;
    }
    if (!t.date) { // bỏ ngày -> xoá khỏi Google
      if (linkedAcc) { try { await gApi(linkedAcc, "DELETE", `/calendars/${enc(t.gCalId || "primary")}/events/${enc(t.gEventId)}`); } catch (e) { if (![404, 410].includes(e.status)) throw e; } }
      t.gEventId = null; t.gDirty = false; return;
    }
    if (!S.google.push) { t.gDirty = false; return; }
    if (linkedAcc) {
      try {
        const ev = await gApi(linkedAcc, "PATCH", `/calendars/${enc(t.gCalId || "primary")}/events/${enc(t.gEventId)}`, eventBody(t));
        t.gUpdated = ev.updated; t.gDirty = false; return;
      } catch (e) { if (![404, 410].includes(e.status)) throw e; }
    }
    const acc = pushAcc(); if (!acc) return;
    // ID sự kiện sinh từ ID việc: hai máy cùng đẩy một việc không tạo hai sự kiện
    const evId = Core.gEventIdFor(t.id);
    let ev;
    try { ev = await gApi(acc, "POST", `/calendars/primary/events`, { ...eventBody(t), id: evId }); }
    catch (e) { if (e.status !== 409) throw e; ev = await gApi(acc, "PATCH", `/calendars/primary/events/${enc(evId)}`, { ...eventBody(t), status: "confirmed" }); }
    Object.assign(t, { gEventId: ev.id, gEmail: acc.email, gCalId: "primary", gUpdated: ev.updated, gDirty: false });
  }
  function applyEventToTask(ev, t) {
    let title = ev.summary || t.title, done = false;
    if (title.startsWith("✓ ")) { done = true; title = title.slice(2); }
    t.title = title; t.note = ev.description || "";
    if (ev.start.date) { t.date = ev.start.date; t.time = ""; t.endTime = ""; }
    else { const st = new Date(ev.start.dateTime); t.date = ymd(st); t.time = hm(st); if (ev.end && ev.end.dateTime) t.endTime = hm(new Date(ev.end.dateTime)); }
    if (t.repeat === "none") { t.done = done; t.doneAt = done ? (t.doneAt || Date.now()) : null; }
    t.gUpdated = ev.updated;
  }
  function mapEvent(ev, acc, cal) {
    const allDay = !!ev.start.date;
    let date, time = "", endDate, endTime = "";
    if (allDay) { date = ev.start.date; endDate = (ev.end && ev.end.date) || addDays(date, 1); }
    else { const st = new Date(ev.start.dateTime), en = new Date((ev.end && ev.end.dateTime) || ev.start.dateTime); date = ymd(st); time = hm(st); endDate = ymd(en); endTime = hm(en); }
    let title = ev.summary || "(Không tiêu đề)", done = false;
    if (title.startsWith("✓ ")) { done = true; title = title.slice(2); }
    return { done, id: acc.email + "|" + ev.id, evId: ev.id, calId: cal.id, canEdit: cal.canEdit !== false, recurring: !!ev.recurringEventId, title, note: ev.description || "", location: ev.location || "",
      date, time, endDate, endTime, allDay, color: cal.color, calName: cal.summary, email: acc.email, link: ev.htmlLink || "" };
  }
  function syncSoon() {
    if (!isTauri() || !S.google.accounts.length) return;
    clearTimeout(G.timer); G.timer = setTimeout(() => syncGoogle(), 4000);
  }
  async function syncGoogle(manual) {
    if (!isTauri() || !S.google.accounts.length || G.busy) return;
    if (!gCid() || !gSec()) return;
    G.busy = true; G.error = null; G.tasksError = null; updateSyncUI();
    let removed = 0, updated = 0, changed = false;
    const evKey = e => JSON.stringify(e);
    const before = new Map((S.gEvents || []).map(e => [e.id, evKey(e)]));
    try {
      // 1) Xoá trên Google những việc đã xoá trong Wind
      for (const d of [...S.google.deleted]) {
        const acc = accByEmail(d.email);
        if (acc) { try { await gApi(acc, "DELETE", d.gTaskId ? `${TASKS}/${enc(d.gTaskId)}` : `/calendars/${enc(d.calId)}/events/${enc(d.eventId)}`); }
          catch (e) { if (d.gTaskId && e.status === 403) { tasksBlocked(acc, e); continue; } if (![404, 410].includes(e.status)) throw e; } }
        S.google.deleted = S.google.deleted.filter(x => x !== d);
      }
      // 2) Đẩy việc mới/đã sửa lên Google
      for (const t of S.tasks.filter(t => t.gDirty)) await pushTask(t);
      save();
      // 3) Kéo sự kiện từ Google về (60 ngày trước -> 180 ngày tới)
      const from = addDays(today(), -60), to = addDays(today(), 180);
      const timeMin = parse(from).toISOString(), timeMax = parse(to).toISOString();
      const events = [], seen = new Set(), fullyFetched = new Set();
      const imports = new Map(), fetchedCals = new Set(), seenImported = new Set();
      for (const acc of S.google.accounts) {
        if (!acc.calendars || !acc.calendars.length) await loadCalendars(acc);
        for (const cal of acc.calendars.filter(c => c.enabled)) {
          let pageToken = "";
          do {
            const r = await gApi(acc, "GET", `/calendars/${enc(cal.id)}/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=${enc(timeMin)}&timeMax=${enc(timeMax)}${pageToken ? "&pageToken=" + enc(pageToken) : ""}`);
            for (const ev of r.items || []) {
              if (ev.status === "cancelled" || !ev.start) continue;
              const linked = S.tasks.find(x => x.gImported && x.gEventId === ev.id && x.gEmail === acc.email);
              if (linked) { // đã chuyển thành việc -> cập nhật ngược vào việc
                seenImported.add(linked.id);
                before.delete(acc.email + "|" + ev.id);
                if (!linked.gDirty && ev.updated > (linked.gUpdated || "")) {
                  applyEventToTask(ev, linked); linked.updatedAt = Date.parse(ev.updated) || Date.now(); updated++;
                }
                continue;
              }
              const wid = ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.windTaskId;
              const t = wid && findTask(wid);
              if (t) { // sự kiện do Wind tạo, máy này có việc tương ứng -> cập nhật ngược vào việc
                seen.add(wid);
                if (gWants(t) && !ev.recurringEventId && !t.gDirty && ev.updated > (t.gUpdated || "")) {
                  const look = x => JSON.stringify([x.title, x.note, x.date, x.time, x.endTime, x.done]);
                  const old = look(t); applyEventToTask(ev, t); if (look(t) !== old) { updated++; t.updatedAt = Date.now(); }
                }
                continue;
              }
              // Sự kiện thường, hoặc do Wind ở máy khác tạo mà máy này không có việc -> hiện như sự kiện Google
              const e = mapEvent(ev, acc, cal);
              if (S.google.studyOnly && e.canEdit && !Core.isStudyTitle(e.title)) { before.delete(e.id); continue; } // lịch chỉ xem (ngày lễ) vẫn hiện
              if (!Core.eventImportable(e, ev)) { events.push(e); continue; }
              const task = Core.importedTask(e, ev, today());
              if (S.gStarred[e.id]) task.star = true;
              if (!imports.has(task.id) && !findTask(task.id)) imports.set(task.id, task); // cùng sự kiện ở hai lịch: lấy một
              before.delete(e.id);
            }
            pageToken = r.nextPageToken || "";
          } while (pageToken);
          if (cal.primary) fullyFetched.add(acc.email);
          fetchedCals.add(acc.email + "|" + cal.id);
        }
      }
      // 4) Việc đã bị xoá trên Google -> xoá trong Wind
      // Việc lấy từ lịch vừa bị bỏ chọn: chỉ ẩn, không ghi dấu đã xoá để bật lại còn hiện
      S.tasks = S.tasks.filter(t => !t.gImported || t.gDirty || !accByEmail(t.gEmail) || fetchedCals.has(t.gEmail + "|" + t.gCalId));
      // Chỉ đồng bộ lịch học: việc khác từng lấy từ Google thì ẩn khỏi Wind, sự kiện gốc vẫn còn trên Google
      const nTruoc = S.tasks.length;
      S.tasks = S.tasks.filter(t => !t.gImported || !t.gEventId || gWants(t));
      const daAn = nTruoc - S.tasks.length;
      const goneImported = S.tasks.filter(t => t.gImported && t.gEventId && !t.gDirty && fetchedCals.has(t.gEmail + "|" + t.gCalId) && !seenImported.has(t.id) && t.date >= from && t.date <= to);
      const goneOnGoogle = S.tasks.filter(t => gWants(t) && !t.gImported && t.gEventId && !t.gDirty && fullyFetched.has(t.gEmail) && !seen.has(t.id) && t.date && t.date >= from && t.date <= to);
      goneOnGoogle.push(...goneImported);
      goneOnGoogle.forEach(t => Core.removeItem(S, "tasks", t.id)); // việc của buổi học: buổi học về "chưa xếp lịch" (reconcileStudy khi lưu)
      const goneStudy = goneOnGoogle.filter(t => t.sessionId).length;
      removed = goneOnGoogle.length;
      for (const acc of S.google.accounts) { const r = await pullGTasks(acc); updated += r.updated; removed += r.removed; }
      // So sánh với lần trước: chỉ khi có thay đổi mới vẽ lại và báo
      let added = 0, edited = 0;
      for (const e of events) { const b = before.get(e.id); if (b == null) added++; else if (b !== evKey(e)) edited++; before.delete(e.id); }
      const gone = before.size;
      changed = !!(added || edited || gone || updated || removed || imports.size || daAn);
      S.tasks.push(...imports.values());
      S.gEvents = events; S.google.lastSync = Date.now();
      save();
      if (changed) {
        const parts = [imports.size && `${imports.size} việc mới từ Google`, added && `${added} sự kiện mới`, edited && `${edited} sự kiện đã sửa`, gone && `${gone} sự kiện đã xoá`,
          updated && `${updated} việc cập nhật từ Google`, removed && `${removed} việc đã xoá trên Google${goneStudy ? ` (${goneStudy} buổi học về "chưa xếp lịch")` : ""}`, daAn && `${daAn} việc không phải lịch học đã ẩn khỏi Wind, trên Google vẫn còn`].filter(Boolean);
        toast("Google Calendar có thay đổi", parts.join(" · "));
      } else if (manual && !G.tasksError) toast("Đã đồng bộ Google Calendar", "Không có thay đổi mới");
      G.error = G.tasksError;
      if (manual && G.tasksError) toast("Chưa đồng bộ được Google Tasks", G.tasksError);
    } catch (e) {
      G.error = String(e.message || e); console.error(e);
      if (manual) toast("Đồng bộ thất bại", G.error);
    } finally {
      G.busy = false;
      // Không có gì thay đổi → chỉ cập nhật nút/chấm trạng thái, màn hình giữ nguyên
      if (changed && !$("#modalRoot").children.length) render(); else updateSyncUI();
    }
  }
  async function connectGoogle({ drive = false } = {}) {
    if (!gCid() || !gSec()) return toast("Chưa có Google Client ID", "Nhập ở mục Cài đặt nâng cao bên dưới");
    G.connecting = true; render();
    toast("Đang mở trình duyệt…", "Đăng nhập Google và cho phép Wind Planner truy cập lịch");
    try {
      const r = await invoke("google_auth", { clientId: gCid(), clientSecret: gSec(), drive });
      if (!r.refresh_token) throw new Error("Google không trả refresh token. Hãy gỡ quyền cũ của app ở myaccount.google.com/permissions rồi thử lại.");
      let acc = accByEmail(r.email);
      if (!acc) { acc = { email: r.email, calendars: [] }; S.google.accounts.push(acc); }
      Object.assign(acc, { name: r.name || "", picture: r.picture || "", accessToken: r.access_token, refreshToken: r.refresh_token, expiresAt: Date.now() + (r.expires_in || 3600) * 1000, needsLogin: false, scope: r.scope || acc.scope || "", idToken: r.id_token || "" });
      if (drive) {
        if (hasDrive(acc)) Object.assign(S.google.drive, { on: true, email: acc.email, seen: {}, lastHash: "" });
        else setTimeout(() => toast("Chưa có quyền Google Drive", "Bạn đã bỏ tick quyền Drive: dữ liệu vẫn chỉ lưu trên máy này"), 600);
      }
      if (!S.google.pushAccount) S.google.pushAccount = acc.email;
      await loadCalendars(acc);
      // Lần đầu: đẩy các việc từ hôm nay trở đi lên Google
      if (acc.email === S.google.pushAccount) S.tasks.forEach(t => { if (t.date && t.date >= today() && !t.gEventId) t.gDirty = true; });
      save(); toast("Đã kết nối", acc.email);
      G.connecting = false; await syncGoogle(true);
      if (drive && driveAcc()) syncDrive(true);
    } catch (e) { toast("Kết nối thất bại", String(e.message || e)); }
    finally { G.connecting = false; render(); }
  }

  // ---------- Token Google trong Windows Credential Manager (G2) ----------
  // data.json và các bản sao lưu không chứa token. Không mở được kho khoá thì giữ token trong file như cũ.
  const Secrets = { ok: false, saved: {} };
  const secretKey = email => "google:" + email;
  async function loadSecrets() {
    if (!isTauri() || !App.keyring) return;
    Secrets.ok = true;
    for (const a of S.google.accounts) {
      if (a.refreshToken) continue; // dữ liệu cũ còn token trong file: lần lưu tới sẽ chuyển vào kho khoá
      try { const v = await invoke("secret_get", { key: secretKey(a.email) }); if (v) { a.refreshToken = v; Secrets.saved[a.email] = v; } else a.needsLogin = true; }
      catch (e) { console.error(e); Secrets.ok = false; }
    }
  }
  // Trả về true nếu mọi token đã nằm trong kho khoá
  async function storeSecrets() {
    if (!Secrets.ok) return false;
    try {
      for (const a of S.google.accounts) if (a.refreshToken && Secrets.saved[a.email] !== a.refreshToken) {
        await invoke("secret_set", { key: secretKey(a.email), value: a.refreshToken }); Secrets.saved[a.email] = a.refreshToken;
      }
      return true;
    } catch (e) { console.error(e); return false; }
  }
  function dropSecret(email) { delete Secrets.saved[email]; if (Secrets.ok) invoke("secret_delete", { key: secretKey(email) }).catch(console.error); }
  const NO_TOKEN = (k, v) => k === "refreshToken" || k === "accessToken" || k === "idToken" ? undefined : v;

  // ---------- Đồng bộ qua Google Drive (nhóm G, chỉ bản .exe) ----------
  // Thư mục "Wind Planner" trong Drive; mỗi máy ghi một file wind-<máy>.json; máy nào cũng đọc file của máy khác rồi gộp (Core.mergeData).
  const DRIVE = "https://www.googleapis.com/drive/v3", DRIVE_UP = "https://www.googleapis.com/upload/drive/v3";
  const FOLDER_MIME = "application/vnd.google-apps.folder";
  const Drive = { busy: false, state: "", error: "", timer: null, others: [] };
  const DEVICE_ID = (() => {
    let id = localStorage.getItem("wind-device-id");
    if (!id) { id = uid(); localStorage.setItem("wind-device-id", id); }
    return id;
  })();
  const driveCfg = () => S.google.drive;
  const hasDrive = acc => !!acc && /\/auth\/drive\.file\b/.test(acc.scope || "");
  const driveAcc = () => { const d = driveCfg(); const a = d && d.on && accByEmail(d.email); return hasDrive(a) ? a : null; };
  function driveSoon(ms = 5000) { if (!isTauri() || !driveAcc()) return; clearTimeout(Drive.timer); Drive.timer = setTimeout(() => syncDrive(), ms); }
  const driveQ = s => enc(s); // giá trị trong câu truy vấn (tên thư mục, id) không có dấu nháy
  async function driveFolder(acc) {
    const d = driveCfg();
    // Nhiều thư mục cùng tên (hai máy tạo cùng lúc): mọi máy dùng thư mục tạo sớm nhất
    const r = await gApi(acc, "GET", `${DRIVE}/files?q=${driveQ(`mimeType='${FOLDER_MIME}' and name='Wind Planner' and trashed=false`)}&orderBy=createdTime&fields=files(id)&spaces=drive`);
    let id = r.files && r.files[0] && r.files[0].id;
    if (!id) id = (await gApi(acc, "POST", `${DRIVE}/files?fields=id`, { name: "Wind Planner", mimeType: FOLDER_MIME })).id;
    if (d.folderId !== id) { d.folderId = id; d.fileId = ""; d.lastHash = ""; }
    return id;
  }
  function driveError(e) {
    const m = String((e && e.message) || e);
    const why = (e && e.reasons) || "";
    Drive.fixUrl = "";
    if (e && e.status === 403 && /accessNotConfigured|SERVICE_DISABLED/.test(why + " " + m) || /has not been used in project|is disabled/i.test(m)) {
      // Link thẳng tới nút Enable của đúng project (số project = phần đầu Client ID)
      const proj = ((m.match(/project (\d+)/) || [])[1]) || String(gCid() || "").split("-")[0];
      Drive.fixUrl = e.activationUrl || `https://console.cloud.google.com/apis/library/drive.googleapis.com?project=${proj}`;
      return "Project Google của app chưa bật Google Drive API. Chủ project chỉ cần làm một lần: bấm nút bên dưới, đăng nhập tài khoản đã tạo Client ID, bấm “Enable”, đợi 1–2 phút rồi bấm “Đồng bộ ngay”.";
    }
    if (e && e.status === 403 && /storageQuotaExceeded|quotaExceeded/.test(why) || /storage quota/i.test(m)) return "Google Drive đã đầy. Hãy dọn bớt dung lượng rồi đồng bộ lại.";
    if (e && e.status === 403 && /rateLimitExceeded|userRateLimitExceeded/.test(why)) return null; // giới hạn tạm thời: lần sau tự thử lại
    if (e && e.status === 403 && /insufficient/i.test(why + " " + m)) {
      // Token không có quyền Drive: bỏ quyền đã lưu để hiện lại nút “Cấp quyền Drive”
      const a = accByEmail(driveCfg().email); if (a) a.scope = (a.scope || "").replace(/\S*\/auth\/drive\.file\b/g, "").trim();
      return "Wind Planner chưa có quyền Google Drive. Bấm “Cấp quyền Drive” và tick ô cho phép Drive.";
    }
    if (e && e.status === 403) return "Google từ chối truy cập Drive: " + m.replace(/^Google 403:\s*/, "");
    if (/cần đăng nhập lại/.test(m)) return m;
    if (e && e.status) return m;
    return null; // lỗi mạng
  }
  // Ghép dữ liệu đã gộp vào S (chỉ phần dùng chung giữa các máy)
  function applyMerged(data) {
    for (const k of Core.KINDS) S[k] = data[k];
    S.removed = data.removed; S.focus = data.focus; S.settings = data.settings; S.settingsAt = data.settingsAt;
    normalize();
    // Việc từ máy khác chưa có trên Google: đẩy lên (ID sự kiện cố định nên không trùng)
    if (S.google.push) { S.tasks.forEach(t => { if (t.date && t.date >= today() && !t.gEventId) t.gDirty = true; }); syncSoon(); }
  }
  async function syncDrive(manual) {
    const acc = driveAcc();
    if (!acc || Drive.busy) return;
    if (!navigator.onLine) { Drive.state = "offline"; updateDriveUI(); return; }
    const d = driveCfg(), started = Date.now();
    Drive.busy = true; Drive.state = "syncing"; Drive.error = ""; updateDriveUI();
    let merged = 0, conflicts = 0;
    try {
      const folder = await driveFolder(acc);
      const r = await gApi(acc, "GET", `${DRIVE}/files?q=${driveQ(`'${folder}' in parents and trashed=false`)}&fields=files(id,name,modifiedTime,appProperties)&spaces=drive&pageSize=100`);
      const files = (r.files || []).filter(f => f.appProperties && f.appProperties.wind === "1");
      const mine = files.find(f => f.appProperties.device === DEVICE_ID);
      if (mine) d.fileId = mine.id; else if (d.fileId) { d.fileId = ""; d.lastHash = ""; } // file của máy này bị xoá: tạo lại
      // Lần đầu: chụp một bản sao trước khi gộp
      if (!d.lastSync) await snapshot("pre-drive-sync", JSON.stringify(S, NO_TOKEN));
      const lost = [];
      Drive.others = [];
      for (const f of files) {
        if (f === mine) continue;
        Drive.others.push({ host: f.appProperties.host || "Máy khác", at: Date.parse(f.modifiedTime) });
        if (d.seen[f.id] === f.modifiedTime) continue;
        const remote = await gApi(acc, "GET", `${DRIVE}/files/${enc(f.id)}?alt=media`);
        if (!remote || typeof remote !== "object" || !Array.isArray(remote.tasks)) { d.seen[f.id] = f.modifiedTime; continue; }
        const m = Core.mergeData(S, remote, { since: d.since || 0 });
        if (m.newer) { Drive.error = `${f.appProperties.host || "Máy khác"} dùng bản Wind Planner mới hơn. Hãy cập nhật app trên máy này.`; continue; }
        if (m.changed) { applyMerged(m.data); merged++; }
        lost.push(...m.lost); conflicts += m.conflicts;
        d.seen[f.id] = f.modifiedTime;
      }
      if (lost.length) await snapshot("merge-lost", JSON.stringify({ at: Date.now(), items: lost }));
      reconcileStudy();
      // Đưa bản của máy này lên (chỉ khi có thay đổi)
      const up = Core.forDrive(S), h = Core.hash(JSON.stringify(Object.assign({}, up, { savedAt: 0 })));
      if (h !== d.lastHash) {
        if (!d.fileId) d.fileId = (await gApi(acc, "POST", `${DRIVE}/files?fields=id`, { name: `wind-${DEVICE_ID}.json`, parents: [folder], mimeType: "application/json",
          appProperties: { wind: "1", device: DEVICE_ID, host: App.host || "" } })).id;
        await gApi(acc, "PATCH", `${DRIVE_UP}/files/${enc(d.fileId)}?uploadType=media`, up);
        d.lastHash = h;
      }
      Object.assign(d, { lastSync: Date.now(), since: started });
      Drive.state = Drive.error ? "error" : "ok";
      await persist();
      if (merged && !$("#modalRoot").children.length && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render();
      if (merged || manual) toast(merged ? "Đã gộp dữ liệu từ máy khác" : "Đã đồng bộ Google Drive", conflicts ? `${conflicts} ghi chú bị sửa ở cả hai máy: đã giữ cả hai bản` : merged ? "" : "Không có thay đổi mới");
    } catch (e) {
      console.error(e);
      const msg = driveError(e);
      if (e && e.status === 404) { d.fileId = ""; d.lastHash = ""; } // file hoặc thư mục vừa bị xoá: lần sau tạo lại
      Drive.state = msg ? "error" : "offline"; Drive.error = msg || "";
      if (!driveAcc()) { save(); if (!$("#modalRoot").children.length) render(); } // mất quyền Drive: hiện lại nút “Cấp quyền Drive”
      if (manual) toast(msg ? "Đồng bộ Drive thất bại" : "Không có mạng", msg || "Sẽ tự đồng bộ khi có mạng lại");
    } finally { Drive.busy = false; updateDriveUI(); }
  }
  function driveStatusText() {
    const d = driveCfg();
    if (!d.on) return "Đang tắt: dữ liệu chỉ lưu trên máy này";
    if (!driveAcc()) return "Cần cấp quyền Google Drive cho " + esc(d.email);
    if (Drive.state === "syncing") return "Đang đồng bộ…";
    if (Drive.state === "offline") return "Không có mạng: sẽ tự đồng bộ khi có mạng lại";
    if (Drive.state === "error") return `<span style="color:var(--warn)">${esc(Drive.error)}</span>`
      + (Drive.fixUrl ? `<br><button class="btn tiny" style="margin-top:8px" data-act="driveFixOpen">Mở trang bật Drive API ↗</button>` : "");
    const at = d.lastSync ? `Lần cuối ${hm(new Date(d.lastSync))}${new Date(d.lastSync).toDateString() !== new Date().toDateString() ? " " + vnDate(ymd(new Date(d.lastSync))) : ""}` : "Chưa đồng bộ lần nào";
    const others = Drive.others.length ? ` · ${Drive.others.length} máy khác (${Drive.others.map(o => esc(o.host)).join(", ")})` : "";
    return at + others;
  }
  function updateDriveUI() {
    const el = $("#driveStatus"); if (el) el.innerHTML = driveStatusText();
    const b = $("#driveNow"); if (b) { b.disabled = Drive.busy; b.textContent = Drive.busy ? "Đang đồng bộ…" : "Đồng bộ ngay"; }
  }
  function drivePanel() {
    if (!isTauri()) return row("Đồng bộ qua Google Drive", "Chỉ có trong bản app .exe");
    const d = driveCfg(), accs = S.google.accounts;
    if (!accs.length) return row("Đồng bộ qua Google Drive", "Dùng chung dữ liệu giữa các máy. Hãy kết nối Google ở trang Tài khoản trước.", `<button class="btn" data-act="goAccounts">Mở Tài khoản</button>`);
    const acc = accByEmail(d.email) || accs[0];
    return `<div class="panel setting"><div class="t"><b>Đồng bộ qua Google Drive</b>
        <small>Dữ liệu (không có token, key AI) được lưu vào thư mục “Wind Planner” trong Drive của tài khoản chính; máy nào cũng gộp theo từng mục, bản sửa sau thắng. Mất mạng vẫn dùng bình thường.</small>
        <small id="driveStatus" style="display:block;margin-top:6px">${driveStatusText()}</small></div>
      ${accs.length > 1 ? `<select class="in" id="driveAcc" title="Tài khoản chính lưu dữ liệu">${accs.map(a => `<option value="${esc(a.email)}" ${a === acc ? "selected" : ""}>${esc(a.email)}</option>`).join("")}</select>` : ""}
      ${!hasDrive(acc) ? `<button class="btn primary" data-act="driveGrant">Cấp quyền Drive</button>`
        : `${d.on ? `<button class="btn" id="driveNow" data-act="driveNow">Đồng bộ ngay</button>` : ""}<button class="switch ${d.on ? "on" : ""}" data-act="driveToggle" title="Bật/tắt đồng bộ"></button>`}
    </div>`;
  }
  Object.assign(actions, {
    goAccounts: () => switchView("accounts"),
    driveGrant: () => connectGoogle({ drive: true }),
    driveNow: () => syncDrive(true),
    driveFixOpen: () => { if (Drive.fixUrl) openExternal(Drive.fixUrl); },
    driveToggle: () => {
      const d = driveCfg(), acc = accByEmail(d.email) || S.google.accounts[0];
      d.on = !d.on; if (d.on) { d.email = acc.email; d.seen = {}; d.lastHash = ""; }
      save(); render();
      if (d.on) syncDrive(true); else toast("Đã tắt đồng bộ Drive", "Dữ liệu trên Drive vẫn giữ nguyên");
    },
  });
  window.addEventListener("online", () => driveSoon(1000));

  // ---------- AI: tạo việc bằng một câu (H1–H4, H8, H9), gợi ý nhiệm vụ cho môn học (H11) ----------
  // Key Gemini của riêng người dùng: bản .exe cất trong Windows Credential Manager, bản web trong localStorage. Không có trong data.json, sao lưu, Drive.
  const AI_KEY_LS = "wind-ai-key", AI_OK_LS = "wind-ai-ok", AI_SECRET = "ai:gemini";
  const AI = { key: null, loaded: false };
  async function aiKey() {
    if (AI.loaded) return AI.key;
    try { AI.key = isTauri() && Secrets.ok ? await invoke("secret_get", { key: AI_SECRET }) : localStorage.getItem(AI_KEY_LS); AI.loaded = true; }
    catch (e) { console.error(e); AI.key = null; }
    return AI.key;
  }
  async function setAiKey(k) {
    if (isTauri() && Secrets.ok) await invoke(k ? "secret_set" : "secret_delete", k ? { key: AI_SECRET, value: k } : { key: AI_SECRET });
    else if (k) localStorage.setItem(AI_KEY_LS, k); else localStorage.removeItem(AI_KEY_LS);
    AI.key = k || null; AI.loaded = true;
  }
  const aiModel = () => S.settings.aiModel || Core.AI_MODEL_DEFAULT;
  const AI_SERVER = CFG.aiServer || "https://wind-planner.vercel.app/api/parse-task";
  const aiAccount = () => isTauri() ? (accByEmail(S.google.pushAccount) || S.google.accounts[0] || null) : null;
  // "own": key Gemini của người dùng · "shared": lượt miễn phí chung qua máy chủ Wind Planner · "none": chưa dùng được
  async function aiMode() { return (await aiKey()) ? "own" : aiAccount() ? "shared" : "none"; }
  const jwtExp = t => { try { return JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000; } catch (e) { return 0; } };
  async function googleIdToken(acc) {
    if (acc.idToken && jwtExp(acc.idToken) > Date.now() + 120000) return acc.idToken;
    acc.expiresAt = 0; await gToken(acc); // làm mới token: Google trả kèm ID token mới
    return acc.idToken || "";
  }
  // Chạy AI: kind "task" ({ text }) hoặc "course" ({ title, detail }). Trả về chữ JSON thô để Core kiểm tra.
  async function aiRun(kind, p) {
    const mode = await aiMode();
    if (mode === "own") return gemini(kind === "task" ? Core.aiTaskPrompt(p.text, new Date(), TZ) : Core.aiCoursePrompt(p.title, p.detail), kind === "task" ? Core.AI_TASK_SCHEMA : Core.AI_COURSE_SCHEMA);
    if (mode === "none") { const e = new Error(isTauri() ? "Chưa có key Gemini. Thêm key ở Cài đặt → AI, hoặc kết nối Google để dùng lượt miễn phí chung." : "Chưa có key Gemini. Thêm key ở Cài đặt → AI."); e.noKey = true; throw e; }
    const acc = aiAccount();
    let token;
    try { token = await googleIdToken(acc); } catch (e) { throw new Error(Core.aiServerErrorText(401)); }
    let r;
    try {
      r = await fetch(AI_SERVER, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ kind, ...p, now: `${today()}T${nowHM()}`, tz: TZ }) });
    } catch (e) { throw new Error(Core.aiServerErrorText(0)); }
    const body = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 401) acc.idToken = ""; throw new Error(Core.aiServerErrorText(r.status, body.error)); }
    AI.remaining = body.remaining;
    return body.raw || "";
  }
  const GEMINI = "https://generativelanguage.googleapis.com/v1beta/models";
  async function aiFetch(url, opts, key) {
    let r;
    try { r = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", "x-goog-api-key": key } }); }
    catch (e) { throw new Error(Core.aiErrorText(0)); }
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(Core.aiErrorText(r.status, body.error && body.error.message));
    return body;
  }
  async function gemini(prompt, schema) {
    const key = await aiKey();
    if (!key) { const e = new Error("Chưa có key Gemini. Thêm key ở Cài đặt → AI."); e.noKey = true; throw e; }
    const body = await aiFetch(`${GEMINI}/${enc(aiModel())}:generateContent`, { method: "POST", body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2 },
    }) }, key);
    const c = (body.candidates || [])[0];
    return ((c && c.content && c.content.parts) || []).map(p => p.text || "").join("");
  }
  // Lần đầu dùng: báo rõ câu nhập được gửi tới Google Gemini (H8)
  function aiConsent(next) {
    if (localStorage.getItem(AI_OK_LS)) return next();
    openModal(`<h2>Trước khi dùng AI</h2><div class="stack">
      <p style="margin:0">Câu bạn nhập (hoặc tên môn học) sẽ được gửi tới <b>Google Gemini</b> để AI tạo việc: trực tiếp bằng key của bạn, hoặc qua máy chủ Wind Planner nếu bạn dùng lượt miễn phí chung (máy chủ chỉ kiểm tra tài khoản Google và đếm lượt, không lưu câu bạn nhập). Không nên nhập mật khẩu, số tài khoản hay thông tin nhạy cảm.</p>
      <p class="muted" style="margin:0">Các dữ liệu khác trong Wind Planner không được gửi đi. Bạn luôn xem và sửa kết quả trước khi lưu.</p></div>
      <div class="foot"><button class="btn" id="acNo">Huỷ</button><button class="btn primary" id="acOk">Đã hiểu, tiếp tục</button></div>`, m => {
      $("#acNo", m).onclick = closeModal;
      $("#acOk", m).onclick = () => { localStorage.setItem(AI_OK_LS, "1"); closeModal(); next(); };
    });
  }
  const aiErrBox = (e, m) => {
    const html = `<div class="ai-err">${esc(e.message)}${e.noKey ? ` <button class="btn tiny" data-ai-set>Mở Cài đặt → AI</button>` : ""}</div>`;
    setTimeout(() => { const b = m.querySelector("[data-ai-set]"); if (b) b.onclick = () => { closeModal(); localStorage.setItem(SET_TAB_KEY, "ai"); switchView("settings"); }; });
    return html;
  };
  function aiTaskModal() {
    openModal(`<h2>✨ Tạo việc bằng AI</h2><div class="stack">
      <textarea class="input" id="aiText" rows="3" placeholder="VD: mai 3h chiều họp nhóm ở phòng 2, thứ 6 nộp báo cáo quan trọng, mỗi sáng thứ 2 chạy bộ"></textarea>
      <div class="row"><small class="muted" style="flex:1">Ctrl+Enter để tạo · câu được gửi tới Google Gemini · xem và sửa trước khi thêm</small><button class="btn primary" id="aiGo">Tạo</button></div>
      <div id="aiOut"></div></div>
      <div class="foot"><small class="muted left-btns" id="aiLeft"></small><button class="btn" id="aiClose">Đóng</button><button class="btn primary" id="aiSave" disabled>Thêm vào kế hoạch</button></div>`, m => {
      m.classList.add("wide");
      let items = [];
      const out = $("#aiOut", m), ta = $("#aiText", m), go = $("#aiGo", m), saveBtn = $("#aiSave", m);
      const ready = () => { saveBtn.disabled = !items.some(t => t.on && t.title.trim()); };
      const opts = (obj, v) => Object.entries(obj).map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("");
      const draw = () => {
        out.innerHTML = `<div class="ai-list">${items.map((t, i) => `<div class="ai-card" data-i="${i}">
          <input type="checkbox" data-f="on" ${t.on ? "checked" : ""} title="Thêm việc này"/>
          <div class="ai-f"><input class="input ai-title" data-f="title" value="${esc(t.title)}"/>
            <div class="ai-row"><input class="input" type="date" data-f="date" value="${t.date}"/>${timeInput("input", `data-f="time"`, t.time, "Giờ")}<span class="muted">–</span>${timeInput("input", `data-f="endTime"`, t.endTime, "Đến")}
              <select class="input" data-f="cat">${opts(CATS, t.cat)}</select><select class="input" data-f="repeat">${opts(REPEAT, t.repeat)}</select>
              <label class="chk"><input type="checkbox" data-f="star" ${t.star ? "checked" : ""}/> Quan trọng</label></div>
            <input class="input" data-f="note" value="${esc(t.note)}" placeholder="Ghi chú (không bắt buộc)"/></div></div>`).join("")}</div>
          <small class="muted">Việc không có ngày sẽ nằm ở nút “việc chưa có ngày” ở đầu Planner.</small>`;
        ready();
      };
      const edit = e => { const card = e.target.closest(".ai-card"), f = e.target.dataset.f; if (!card || !f) return; items[+card.dataset.i][f] = e.target.type === "checkbox" ? e.target.checked : e.target.value; ready(); };
      out.addEventListener("input", edit); out.addEventListener("change", edit);
      const run = async () => {
        const text = ta.value.trim(); if (!text) return ta.focus();
        go.disabled = true; go.textContent = "Đang nghĩ…"; out.innerHTML = `<div class="muted">Đang gửi tới Gemini…</div>`; items = []; ready();
        try {
          const r = Core.validateAiTasks(await aiRun("task", { text }), today());
          items = r.tasks.map(t => ({ ...t, on: true }));
          if (AI.remaining != null && (await aiMode()) === "shared") $("#aiLeft", m).textContent = `Còn ${AI.remaining} lượt miễn phí hôm nay`;
          if (items.length) draw(); else out.innerHTML = `<div class="ai-err">AI chưa hiểu câu này. Thử viết rõ hơn: làm gì, ngày nào, mấy giờ.</div>`;
        } catch (e) { out.innerHTML = aiErrBox(e, m); } // câu đã gõ vẫn giữ nguyên trong ô
        finally { go.disabled = false; go.textContent = "Tạo lại"; }
      };
      go.onclick = run;
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); run(); } });
      $("#aiClose", m).onclick = closeModal;
      saveBtn.onclick = () => {
        const ok = items.filter(t => t.on && t.title.trim());
        ok.forEach(t => S.tasks.push(dirty(newTask({ title: t.title.trim(), date: t.date || null, time: t.date ? t.time : "", endTime: t.date && t.time && t.endTime > t.time ? t.endTime : "",
          cat: t.cat, star: !!t.star, repeat: t.date ? t.repeat : "none", note: t.note.trim() }))));
        save(); closeModal(); render(); toast(`Đã thêm ${ok.length} việc`, ok.map(t => t.title).join(", "));
      };
    });
  }
  // Nút "✨ AI gợi ý" trong hộp môn học: điền danh sách nhiệm vụ và buổi học vào ô để xem, sửa trước khi lưu (H11)
  function wireAiOutline(m, getTitle, getDetail) {
    const btn = $("[data-ai-outline]", m), ta = $("textarea[name=outline]", m);
    if (!btn || !ta) return;
    const go = async title => {
      btn.disabled = true; btn.textContent = "Đang nghĩ…";
      try {
        const text = Core.aiCourseToOutline(await aiRun("course", { title, detail: getDetail() }));
        if (!text) throw new Error("AI chưa gợi ý được. Thử thêm mô tả: mục tiêu, trình độ, thời gian.");
        ta.value = ta.value.trim() ? ta.value.trim() + "\n" + text : text;
        ta.dispatchEvent(new Event("input"));
      } catch (e) { toast("AI chưa gợi ý được", e.message); }
      finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = "✨ AI gợi ý"; } }
    };
    btn.onclick = () => {
      const title = getTitle();
      if (!title) { toast("Nhập tên môn trước", "AI cần biết môn học là gì"); return; }
      if (localStorage.getItem(AI_OK_LS)) return go(title);
      // Lần đầu: báo ngay trong hộp này (mở hộp khác sẽ mất phần đang gõ) — H8
      if (m.querySelector(".ai-note")) return;
      const note = document.createElement("div"); note.className = "ai-note";
      note.innerHTML = `Tên môn và mô tả sẽ được gửi tới <b>Google Gemini</b> (bằng key của bạn, hoặc qua máy chủ Wind Planner nếu dùng lượt miễn phí chung). Không nên nhập thông tin nhạy cảm. <button type="button" class="btn tiny">Đã hiểu, tiếp tục</button>`;
      ta.closest(".field").appendChild(note);
      note.querySelector("button").onclick = () => { localStorage.setItem(AI_OK_LS, "1"); note.remove(); go(getTitle()); };
    };
  }
  Object.assign(actions, {
    aiOpen: () => aiConsent(aiTaskModal),
    aiSaveKey: async () => {
      const k = ($("#aiKeyIn").value || "").trim();
      if (!k) return toast("Chưa nhập key");
      try { await setAiKey(k); $("#aiKeyIn").value = ""; render(); toast("Đã lưu key Gemini", "Bấm Kiểm tra key để thử"); }
      catch (e) { toast("Không lưu được key", String(e.message || e)); }
    },
    aiDelKey: async () => { try { await setAiKey(null); render(); toast("Đã xoá key Gemini"); } catch (e) { toast("Không xoá được key", String(e.message || e)); } },
    aiTestKey: async el => {
      const k = ($("#aiKeyIn").value || "").trim() || await aiKey();
      if (!k) return toast("Chưa có key", "Dán key vào ô rồi bấm Kiểm tra");
      el.disabled = true; el.textContent = "Đang kiểm tra…";
      try {
        const r = await aiFetch(`${GEMINI}?pageSize=200`, { method: "GET" }, k);
        const has = (r.models || []).some(x => x.name === "models/" + aiModel());
        toast("Key dùng được ✓", has ? `Có model ${aiModel()}` : `Key đúng nhưng không thấy model ${aiModel()}. Kiểm tra tên model.`);
      } catch (e) { toast("Key chưa dùng được", e.message); }
      finally { el.disabled = false; el.textContent = "Kiểm tra key"; }
    },
  });

  // ---------- TÀI KHOẢN ----------
  function renderAccounts() {
    const g = S.google, ready = !!(gCid() && gSec());
    main.innerHTML = `
      <div class="page-head"><h1>Tài khoản</h1><div class="sub">Kết nối Google để đồng bộ hai chiều với Google Calendar</div><div class="spacer"></div>
        ${g.accounts.length ? `<button class="btn" data-act="gSync" ${G.busy ? "disabled" : ""}>${G.busy ? "⟳ Đang đồng bộ…" : "↻ Đồng bộ ngay"}</button>` : ""}
        <button class="btn primary" data-act="gConnect" ${!isTauri() || !ready || G.connecting ? "disabled" : ""}>${G.connecting ? "Đang chờ đăng nhập…" : g.accounts.length ? "+ Thêm tài khoản Google" : "Đăng nhập bằng Google"}</button></div>
      <div class="scroll" style="flex:1"><div class="settings" style="max-width:860px">
        <div class="panel setting"><div class="t"><b>Tên hiển thị</b><small>Hiện ở góc dưới thanh bên. Để trống thì dùng tên tài khoản Google.</small></div>
          <input class="in" id="displayName" maxlength="40" style="max-width:240px" placeholder="${esc(googleName() || "Tên của bạn")}" value="${esc(S.settings.displayName || "")}"/></div>
        ${!isTauri() ? `<div class="panel setting"><div class="t"><b>Chỉ có trong bản app .exe</b><small>Đồng bộ Google cần chạy Wind Planner bằng Tauri (run.bat).</small></div></div>` : ""}
        ${g.accounts.length ? `<div class="panel setting"><div class="t"><b>Trạng thái đồng bộ</b><small id="syncStatus">${syncStatusText()}</small></div></div>
        <div class="panel setting"><div class="t"><b>Đẩy việc của Wind lên Google</b><small>Việc có ngày sẽ được tạo thành sự kiện trong lịch chính của tài khoản mặc định; sửa/xoá/hoàn thành (✓) đều cập nhật hai chiều</small></div><button class="switch ${g.push ? "on" : ""}" data-act="gPushToggle"></button></div>
        <div class="panel setting"><div class="t"><b>Chỉ đồng bộ lịch học</b><small>Đồng bộ buổi học, việc loại Học tập và sự kiện có tên như “[Học AI]…”, “Ôn phỏng vấn…”. Việc khác ở bên nào giữ nguyên bên đó</small></div><button class="switch ${g.studyOnly ? "on" : ""}" role="switch" aria-checked="${!!g.studyOnly}" aria-label="Chỉ đồng bộ lịch học" data-act="gStudyToggle"></button></div>` : ""}

        ${g.accounts.map(a => `
          <div class="panel acc">
            <div class="row">
              ${a.picture ? `<img class="avatar" src="${esc(a.picture)}" alt="" referrerpolicy="no-referrer"/>` : `<div class="avatar">${esc((a.name || a.email)[0].toUpperCase())}</div>`}
              <div style="flex:1;min-width:0"><b>${esc(a.name || a.email)}</b><div class="muted">${esc(a.email)}${a.needsLogin ? ` · <span style="color:var(--warn)">cần đăng nhập lại</span>` : ""}</div></div>
              <label class="row" style="gap:6px;font-size:13px"><input type="radio" name="pushAcc" data-act="gDefault" data-email="${esc(a.email)}" ${pushAcc() === a ? "checked" : ""}/> Mặc định để đẩy việc</label>
              ${a.needsLogin ? `<button class="btn tiny" data-act="gConnect">Đăng nhập lại</button>` : ""}
              <button class="btn tiny danger" data-act="gLogout" data-email="${esc(a.email)}">Ngắt kết nối</button>
            </div>
            <div class="cals">
              <div class="row" style="justify-content:space-between"><small class="muted" style="text-transform:uppercase;letter-spacing:.6px;font-weight:700">Lịch hiển thị trong Wind</small><button class="btn tiny" data-act="gCals" data-email="${esc(a.email)}">Làm mới danh sách</button></div>
              ${(a.calendars || []).map(c => `<label class="cal"><input type="checkbox" data-act="gCal" data-email="${esc(a.email)}" data-id="${esc(c.id)}" ${c.enabled ? "checked" : ""}/><span class="gdot" style="background:${esc(c.color)}"></span>${esc(c.summary)}${c.primary ? ` <span class="muted">(lịch chính)</span>` : ""}</label>`).join("") || `<span class="muted">Chưa có danh sách lịch</span>`}
            </div>
          </div>`).join("")}

        ${baked() ? "" : `<details class="panel guide" ${ready ? "" : "open"}>
          <summary><b>Cài đặt nâng cao · Google OAuth Client</b> <span class="muted">${ready ? "✓ đã nhập" : "(chỉ người làm app cần, làm một lần)"}</span></summary>
          <ol>
            <li>Vào <a href="#" data-act="gLinkOpen" data-url="https://console.cloud.google.com/projectcreate">console.cloud.google.com</a>, tạo project mới (VD: <i>Wind Planner</i>).</li>
            <li>Bật <a href="#" data-act="gLinkOpen" data-url="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com">Google Calendar API</a> cho project.</li>
            <li>Mở <a href="#" data-act="gLinkOpen" data-url="https://console.cloud.google.com/auth/overview">Google Auth Platform</a> → cấu hình màn hình đồng ý: loại <b>External</b>, điền tên app và email. Ở mục <b>Audience → Test users</b>, thêm Gmail của bạn.</li>
            <li>Vào <a href="#" data-act="gLinkOpen" data-url="https://console.cloud.google.com/auth/clients">Clients</a> → <b>Create client</b> → loại <b>Desktop app</b> → copy <b>Client ID</b> và <b>Client secret</b> dán vào dưới.</li>
          </ol>
          <div class="grid2">
            <div class="field"><label>Client ID</label><input class="input" id="gcid" value="${esc(g.clientId)}" placeholder="xxxx.apps.googleusercontent.com"/></div>
            <div class="field"><label>Client secret</label><input class="input" id="gcsec" type="password" value="${esc(g.clientSecret)}" placeholder="GOCSPX-…"/></div>
          </div>
          <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" data-act="gSaveClient">Lưu</button></div>
          <p class="muted" style="font-size:12px;margin:10px 0 0">Ở chế độ "Testing", Google bắt đăng nhập lại sau 7 ngày. Muốn dùng lâu dài: Audience → <b>Publish app</b> (app cá nhân không cần xác minh, chỉ hiện cảnh báo "chưa xác minh" khi đăng nhập). Muốn phát hành cho người khác: điền vào <code>src/config.js</code> rồi build lại.</p>
        </details>`}
        ${g.accounts.length ? "" : `<div class="panel setting"><div class="t"><b>Lần đầu đăng nhập</b><small>Nếu Google báo "Google chưa xác minh ứng dụng này": bấm <b>Nâng cao</b> → <b>Đi tới Wind Planner</b>. App chỉ truy cập lịch của bạn và lưu dữ liệu trên máy bạn.</small></div></div>`}
        <div class="muted" style="font-size:12px;padding:0 4px">Mã truy cập Google được lưu trong file data.json trên máy bạn, không gửi đi đâu khác ngoài Google.</div>
      </div></div>`;
    const dn = $("#displayName");
    dn.addEventListener("input", () => { S.settings.displayName = dn.value.trim(); updateUserChip(); });
    dn.addEventListener("change", () => save());
    dn.addEventListener("keydown", e => { if (e.key === "Enter") dn.blur(); });
  }
  Object.assign(actions, {
    gSync: () => syncGoogle(true),
    gConnect: () => connectGoogle(),
    gPushToggle: () => { S.google.push = !S.google.push; if (S.google.push) S.tasks.forEach(t => { if (t.date && t.date >= today() && !t.gEventId) t.gDirty = true; }); save(); render(); syncSoon(); },
    gStudyToggle: () => { S.google.studyOnly = !S.google.studyOnly; if (!S.google.studyOnly && S.google.push) S.tasks.forEach(t => { if (t.date && t.date >= today() && !t.gImported) t.gDirty = true; }); save(); render(); syncSoon(); },
    gDefault: el => { S.google.pushAccount = el.dataset.email; save(); render(); },
    gCal: el => { const a = accByEmail(el.dataset.email); const c = a.calendars.find(x => x.id === el.dataset.id); c.enabled = el.checked; save(); syncSoon(); },
    gCals: async el => { const a = accByEmail(el.dataset.email); try { await loadCalendars(a); save(); render(); } catch (e) { toast("Lỗi", String(e.message || e)); } },
    gLogout: async el => {
      const a = accByEmail(el.dataset.email);
      if (!(await confirmBox(`Ngắt kết nối ${a.email}? Sự kiện đã tạo trên Google vẫn giữ nguyên.`))) return;
      try { await invoke("google_api", { method: "POST", url: "https://oauth2.googleapis.com/revoke?token=" + enc(a.refreshToken), token: "", body: null }); } catch (e) { /* bỏ qua */ }
      S.google.accounts = S.google.accounts.filter(x => x !== a);
      dropSecret(a.email);
      if (S.google.drive.email === a.email) S.google.drive.on = false;
      S.gEvents = S.gEvents.filter(e => e.email !== a.email);
      S.tasks = S.tasks.filter(t => !(t.gImported && t.gEmail === a.email)); // việc lấy từ tài khoản này đi theo nó
      S.tasks.forEach(t => { if (t.gEmail === a.email) { t.gEventId = null; t.gTaskId = null; t.gEmail = null; } });
      if (S.google.pushAccount === a.email) S.google.pushAccount = (S.google.accounts[0] || {}).email || "";
      save(); render(); toast("Đã ngắt kết nối", a.email);
    },
    gSaveClient: () => { S.google.clientId = $("#gcid").value.trim(); S.google.clientSecret = $("#gcsec").value.trim(); save(); render(); toast("Đã lưu OAuth Client"); },
    gLinkOpen: (el, e) => { e.preventDefault(); if (isTauri()) invoke("open_url", { url: el.dataset.url }); else window.open(el.dataset.url, "_blank"); },
  });

  // ---------- CẬP NHẬT (bản .exe) ----------
  // Kiểm tra lúc mở app và mỗi 6 giờ. Có bản mới: hỏi, trừ khi đang Pomodoro, đang báo thức hoặc đang mở hộp thoại (hỏi lại khi rảnh).
  const UPD_EVERY = 6 * 3600 * 1000;
  const Upd = { update: null, checking: false, installing: false, error: null, lastCheck: 0, askAfter: 0, progress: "" };
  const updaterApi = () => window.__TAURI__ && window.__TAURI__.updater;
  const canUpdate = () => isTauri() && !App.dev && !!updaterApi();
  const busyForUpdate = () => Focus.running || Alarms.size > 0 || !!$("#modalRoot").children.length;
  async function checkUpdate(manual) {
    if (!canUpdate()) { if (manual) toast(App.dev ? "Bản dev không tự cập nhật" : "Chỉ có trong bản app .exe"); return; }
    if (Upd.checking || Upd.installing) return;
    Upd.checking = true; Upd.error = null; updateUpdUI();
    try {
      const u = await updaterApi().check();
      Upd.update = u || null; Upd.lastCheck = Date.now();
      if (!u) { if (manual) toast("Bạn đang dùng bản mới nhất", "Wind Planner " + App.version); }
      else if (manual) updateDialog(u);
      else maybeAskUpdate();
    } catch (e) {
      Upd.error = String((e && e.message) || e);
      if (manual) toast("Không kiểm tra được cập nhật", Upd.error);
    } finally { Upd.checking = false; updateUpdUI(); }
  }
  // Gọi định kỳ: có bản mới và đang rảnh thì hỏi; "Để sau" thì 6 giờ sau mới hỏi lại
  function maybeAskUpdate() {
    if (!Upd.update || Upd.installing || Date.now() < Upd.askAfter || busyForUpdate()) return;
    Upd.askAfter = Date.now() + UPD_EVERY;
    updateDialog(Upd.update);
  }
  function updateDialog(u) {
    const notes = String(u.body || "").trim();
    openModal(`<h2>Có bản mới: Wind Planner ${esc(u.version)}</h2>
      <p class="muted" style="margin:0 0 10px">Bạn đang dùng bản ${esc(App.version || u.currentVersion || "")}.${u.date ? " Phát hành " + esc(new Date(u.date).toLocaleDateString("vi-VN")) + "." : ""}</p>
      ${notes ? `<div class="upd-notes">${esc(notes)}</div>` : ""}
      <p class="muted" style="font-size:13px;margin:10px 0 0">App sẽ lưu dữ liệu, tạo bản sao lưu, rồi đóng lại để cài và tự mở lại. Dữ liệu và đăng nhập Google được giữ nguyên.</p>
      <div class="upd-progress muted" id="updProgress"></div>
      <div class="foot"><button class="btn" id="updLater">Để sau</button><button class="btn primary" id="updNow">Cập nhật ngay</button></div>`, m => {
      $("#updLater", m).onclick = () => { Upd.askAfter = Date.now() + UPD_EVERY; closeModal(); };
      $("#updNow", m).onclick = () => installUpdate(u, m);
    });
  }
  async function installUpdate(u, m) {
    if (Upd.installing) return;
    Upd.installing = true;
    const btns = m ? m.querySelectorAll("button") : [];
    btns.forEach(b => b.disabled = true);
    const show = t => { Upd.progress = t; const el = $("#updProgress"); if (el) el.textContent = t; updateUpdUI(); };
    try {
      // 1) Tải và kiểm tra chữ ký trước: lúc tải người dùng vẫn dùng app bình thường
      let total = 0, got = 0;
      show("Đang tải bản cập nhật…");
      await u.download(ev => {
        if (ev.event === "Started") total = (ev.data && ev.data.contentLength) || 0;
        else if (ev.event === "Progress") { got += (ev.data && ev.data.chunkLength) || 0; show(total ? `Đang tải… ${Math.round(got / total * 100)}%` : `Đang tải… ${(got / 1048576).toFixed(1)} MB`); }
        else if (ev.event === "Finished") show("Đã tải xong, đang chuẩn bị cài…");
      });
      // 2) Trên Windows app thoát ngay khi bắt đầu cài: phải lưu xong và sao lưu trước
      clearTimeout(saveTimer);
      if (!(await persist())) throw new Error("Không lưu được dữ liệu, đã dừng cập nhật");
      await snapshot("pre-update-" + String(u.version).replace(/[^0-9a-z]+/gi, "-"), S);
      show("Đang cài… app sẽ tự mở lại");
      await u.install();
    } catch (e) {
      Upd.installing = false; show("");
      btns.forEach(b => b.disabled = false);
      toast("Cập nhật không thành công", String((e && e.message) || e));
    }
  }
  // Chấm báo bản mới ở mục Cài đặt (thanh bên) và nhóm Chung; dòng trạng thái trong Cài đặt → Chung
  function updateUpdUI() {
    const has = !!Upd.update;
    const nav = document.querySelector('.nav button[data-view="settings"]');
    if (nav) {
      let dot = nav.querySelector(".upd-dot");
      if (has && !dot) { dot = document.createElement("span"); dot.className = "upd-dot"; dot.title = "Có bản mới"; nav.appendChild(dot); }
      if (!has && dot) dot.remove();
    }
    $("#userChip").classList.toggle("has-upd", has);
    main.querySelectorAll('.set-nav [data-v="general"]').forEach(b => b.classList.toggle("has-upd", has));
    const st = $("#updStatus"); if (st) st.innerHTML = updStatusText();
    const bt = $("#updBtn");
    if (bt) { bt.disabled = Upd.checking || Upd.installing; bt.textContent = Upd.checking ? "Đang kiểm tra…" : has ? `Cập nhật lên ${Upd.update.version}` : "Kiểm tra cập nhật"; }
  }
  function updStatusText() {
    if (Upd.installing) return esc(Upd.progress || "Đang cập nhật…");
    if (Upd.update) return `<span class="upd-new">Có bản mới ${esc(Upd.update.version)}</span>`;
    if (Upd.error) return `<span style="color:var(--warn)">Không kiểm tra được: ${esc(Upd.error)}</span>`;
    return Upd.lastCheck ? `Đã là bản mới nhất · kiểm tra lúc ${stamp(Upd.lastCheck)}` : "Tự kiểm tra khi mở app và mỗi 6 giờ";
  }
  actions.checkUpdate = () => Upd.update ? updateDialog(Upd.update) : checkUpdate(true);

  // ---------- Thông báo & nhắc việc ----------
  // Loại thông báo đoán theo tiêu đề (đỡ phải sửa từng chỗ gọi); truyền type để chỉ định rõ
  const TOAST_ICON = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    err: '<path d="M7 7l10 10M17 7L7 17"/>',
    warn: '<path d="M12 7v6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    info: '<path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/>',
    remind: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  };
  function toastType(title) {
    if (/^(Không có |Chưa |Chỉ |Lịch này chỉ|Việc lặp lại chỉ|Đã có |Dữ liệu được tạo|File không có|Bản dev)|không hợp lệ|quá lớn/.test(title)) return "warn";
    if (/^(Không |Lỗi|Cập nhật không thành công|AI chưa)|thất bại|chưa dùng được/.test(title)) return "err";
    if (/^(Đã |Key dùng được|Học xong|Học tiếp|Bạn đang dùng bản mới nhất|Wind Planner sẽ|Sẽ )/.test(title)) return "ok";
    return "info";
  }
  function toast(title, body = "", undo, type) {
    type = type || toastType(title);
    const ms = undo ? 6000 : type === "err" ? 6000 : type === "remind" ? 8000 : 3500;
    const el = document.createElement("div"); el.className = "toast t-" + type;
    el.setAttribute("role", type === "err" || type === "warn" ? "alert" : "status");
    el.innerHTML = `<span class="toast-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${TOAST_ICON[type]}</svg></span>
      <div class="toast-txt"><b>${esc(title)}</b>${body ? `<span>${esc(body)}</span>` : ""}</div>
      ${undo ? `<button class="toast-undo">Hoàn tác</button>` : ""}
      <button class="toast-x" title="Đóng" aria-label="Đóng">×</button><i class="toast-bar" style="animation-duration:${ms}ms"></i>`;
    let timer;
    const close = () => { clearTimeout(timer); el.classList.add("out"); setTimeout(() => el.remove(), 180); };
    const arm = left => { timer = setTimeout(close, left); };
    if (undo) el.querySelector(".toast-undo").onclick = () => { undo(); close(); };
    el.querySelector(".toast-x").onclick = close;
    // Rê chuột vào thì giữ thông báo lại để kịp đọc
    el.onmouseenter = () => { clearTimeout(timer); el.classList.add("hold"); };
    el.onmouseleave = () => {
      el.classList.remove("hold"); arm(1500);
      const bar = el.querySelector(".toast-bar"); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "toastBar 1500ms linear forwards";
    };
    const box = $("#toasts"); box.appendChild(el);
    while (box.children.length > 4) box.firstElementChild.remove();
    arm(ms);
  }
  // ---------- Âm thanh báo thức ----------
  // Giai điệu tổng hợp bằng WebAudio (không cần file) + tuỳ chọn file nhạc riêng của người dùng
  const SOUNDS = { melody: "Giai điệu", bell: "Chuông ngân", beep: "Bíp bíp", custom: "File nhạc của bạn", link: "Link nhạc bên ngoài", off: "Tắt tiếng" };
  // Link thẳng tới file âm thanh → phát trong app; còn lại (YouTube, Spotify, Zing MP3…) → mở bằng trình duyệt/app mặc định
  const isAudioUrl = u => /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|webm)([?#]|$)/i.test(u || "");
  const validUrl = u => { try { return /^https?:$/.test(new URL(u).protocol); } catch (e) { return false; } };
  const linkHint = u => !u ? "Dán link nhạc rồi bấm Lưu link"
    : !validUrl(u) ? "Link phải bắt đầu bằng http:// hoặc https://"
    : isAudioUrl(u) ? "Link file nhạc → phát ngay trong app, nút Tắt sẽ dừng nhạc"
    : "Link trang nghe nhạc → mở bằng trình duyệt/app khi đến giờ (lần nhắc lại sau dùng giai điệu có sẵn)";
  const openExternal = url => isTauri() ? invoke("open_url", { url }).catch(e => toast("Không mở được link", String(e))) : window.open(url, "_blank");
  const TUNES = {
    melody: { len: 2.6, type: "triangle", notes: [[523.25, 0, .32], [659.25, .3, .32], [783.99, .6, .32], [1046.5, .9, .65], [783.99, 1.5, .28], [1046.5, 1.8, .6]] },
    bell: { len: 2.6, type: "sine", bell: true, notes: [[880, 0, 1.3], [659.25, .65, 1.7]] },
    beep: { len: 1.3, type: "square", notes: [[988, 0, .12], [988, .2, .12], [988, .4, .12], [988, .6, .12]] },
  };
  const SOUND_KEY = "wind-planner-sound";
  const Sound = {
    ctx: null, timer: null, audio: null, custom: undefined,
    ac() {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    vol: () => Math.max(0, Math.min(1, S.device.volume ?? .8)),
    tone(f, at, dur, type, bell) {
      const ctx = this.ac(), v = this.vol() * .35;
      [[f, 1], ...(bell ? [[f * 2.76, .35], [f * 5.4, .12]] : [])].forEach(([fr, k]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = fr; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * k), at + .015);
        g.gain.exponentialRampToValueAtTime(.0001, at + dur);
        o.start(at); o.stop(at + dur + .05);
      });
    },
    async loadCustom() {
      if (this.custom !== undefined) return this.custom;
      try { this.custom = isTauri() ? await invoke("load_sound") : localStorage.getItem(SOUND_KEY); } catch (e) { this.custom = null; }
      return this.custom;
    },
    // Phát nhạc trong `ms` mili-giây (lặp giai điệu); ms = 0 → phát đúng 1 lượt
    // Phát một nguồn âm thanh (file/URL); lỗi tải (link hỏng, mất mạng) → chuyển sang giai điệu có sẵn
    playSrc(src, ms) {
      const a = this.audio = new Audio(src);
      a.volume = this.vol(); a.loop = ms > 0;
      const fallback = () => { if (this.audio === a) this.play("melody", ms); };
      a.addEventListener("error", fallback, { once: true });
      a.play().catch(err => { if (err && err.name !== "AbortError") fallback(); });
      this.timer = setTimeout(() => this.stop(), ms || 120000);
    },
    // opts.openLink: với link trang nghe nhạc, có mở trình duyệt lần này không (tránh mở cả chục tab khi báo lặp)
    async play(kind = S.device.sound || "melody", ms = 0, opts = {}) {
      this.stop();
      if (kind === "off") return;
      if (kind === "custom") {
        const src = await this.loadCustom();
        if (src) return this.playSrc(src, ms);
        kind = "melody"; // chưa chọn file → dùng giai điệu có sẵn
      }
      if (kind === "link") {
        const url = S.device.soundUrl;
        if (validUrl(url) && isAudioUrl(url)) return this.playSrc(url, ms);
        if (validUrl(url) && opts.openLink !== false) return openExternal(url);
        kind = "melody"; // chưa có link, hoặc lần nhắc lại của link trang web → giai điệu có sẵn
      }
      const tune = TUNES[kind] || TUNES.melody;
      const end = Date.now() + (ms || tune.len * 1000 * 2); // 1 lần = 2 lượt giai điệu
      const loop = () => {
        if (Date.now() >= end) return this.stop();
        const t0 = this.ac().currentTime + .05;
        tune.notes.forEach(([f, at, d]) => this.tone(f, t0 + at, d, tune.type, tune.bell));
        this.timer = setTimeout(loop, tune.len * 1000);
      };
      loop();
    },
    stop() {
      clearTimeout(this.timer); this.timer = null;
      if (this.audio) { this.audio.pause(); this.audio = null; }
    },
  };
  // WebView chỉ cho phát âm thanh sau khi người dùng tương tác: mở khoá AudioContext ở lần bấm đầu tiên
  document.addEventListener("pointerdown", () => { try { Sound.ac(); } catch (e) { /* */ } }, { once: true, capture: true });

  function askNotifyPermission() {
    if (isTauri()) return; // app Windows: plugin thông báo luôn được phép
    try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) { /* */ }
  }
  // Thông báo hệ thống (Action Center của Windows)
  function nativeNotify(title, body) {
    try {
      if (isTauri()) invoke("plugin:notification|notify", { options: { title, body } }).catch(() => {});
      else if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body });
    } catch (e) { /* */ }
  }
  function notify(title, body) { toast(title, body, null, "remind"); Sound.play(); nativeNotify(title, body); }

  // ---------- Báo thức khi đến giờ ----------
  const ALERTS = { once: "Thông báo 1 lần", repeat: "Lặp lại đến khi tắt", off: "Không thông báo" };
  const alertOf = t => t.alert || S.settings.alertDefault || "once";
  const repeatEvery = () => S.settings.repeatEvery || 5; // phút
  const MAX_RINGS = 12;  // lặp tối đa 12 lần rồi tự dừng
  const RING_MS = 60000; // chế độ lặp: mỗi lần reo nhạc chạy tối đa 1 phút
  const SNOOZE_MIN = 5;
  const Alarms = new Map(); // key -> { key, title, body, mode, taskId, ds, count, nextAt }

  function ensureAlarmBox() {
    let box = $("#alarms");
    if (!box) { box = document.createElement("div"); box.id = "alarms"; box.className = "alarms"; document.body.appendChild(box); }
    return box;
  }
  function alarmCard(a) {
    const box = ensureAlarmBox();
    let el = box.querySelector(`[data-key="${CSS.escape(a.key)}"]`);
    if (!el) { el = document.createElement("div"); el.className = "alarm"; el.dataset.key = a.key; box.prepend(el); }
    const t = a.taskId && findTask(a.taskId);
    const sub = a.mode === "repeat"
      ? `Lần ${a.count}/${MAX_RINGS} · nhắc lại sau ${repeatEvery()} phút nếu chưa tắt`
      : "Thông báo 1 lần";
    el.innerHTML = `
      <div class="alarm-ic">${I.bell}</div>
      <div class="alarm-b"><b>${esc(a.title)}</b><span>${esc(a.body)}</span><small>${esc(sub)}</small></div>
      <div class="alarm-act">
        ${t ? `<button class="btn tiny" data-al="done">Xong</button>` : ""}
        <button class="btn tiny" data-al="snooze">Báo lại ${SNOOZE_MIN}'</button>
        <button class="btn tiny primary" data-al="stop">Tắt</button>
      </div>`;
    el.querySelector('[data-al="stop"]').onclick = () => dismissAlarm(a.key);
    el.querySelector('[data-al="snooze"]').onclick = () => snoozeAlarm(a.key);
    const d = el.querySelector('[data-al="done"]');
    if (d) d.onclick = () => { dismissAlarm(a.key); if (!isDone(t, a.ds)) toggleDone(t, a.ds); };
  }
  function removeCard(key) { const el = document.querySelector(`#alarms [data-key="${CSS.escape(key)}"]`); if (el) el.remove(); }
  function ringingAny() { return [...Alarms.values()].some(a => a.ringing); }
  function ring(a) {
    a.count++;
    a.ringing = true;
    nativeNotify(a.title, a.body + (a.mode === "repeat" && a.count > 1 ? ` (nhắc lần ${a.count})` : ""));
    alarmCard(a);
    Sound.play(undefined, a.mode === "repeat" ? RING_MS : 0, { openLink: a.count === 1 || a.snoozed });
    a.snoozed = false;
    clearTimeout(a.ringOff);
    a.ringOff = setTimeout(() => { a.ringing = false; }, a.mode === "repeat" ? RING_MS : 8000);
    a.nextAt = a.mode === "repeat" && a.count < MAX_RINGS ? Date.now() + repeatEvery() * 60000 : null;
  }
  function startAlarm(o) {
    if (Alarms.has(o.key)) return;
    const a = { count: 0, ...o };
    Alarms.set(a.key, a);
    ring(a);
  }
  function stopSoundIfIdle() { if (!ringingAny()) Sound.stop(); }
  function dismissAlarm(key, auto) {
    const a = Alarms.get(key); if (!a) return;
    clearTimeout(a.ringOff); Alarms.delete(key); removeCard(key);
    if (auto) stopSoundIfIdle(); else Sound.stop(); // người dùng bấm Tắt → im lặng ngay
  }
  function snoozeAlarm(key) {
    const a = Alarms.get(key); if (!a) return;
    clearTimeout(a.ringOff); a.ringing = false; a.snoozed = true;
    a.nextAt = Date.now() + SNOOZE_MIN * 60000;
    removeCard(key); stopSoundIfIdle();
    toast("Sẽ báo lại sau " + SNOOZE_MIN + " phút", a.title);
  }
  // Gọi định kỳ: reo lại các báo thức lặp/báo lại, tự tắt khi việc đã được đánh dấu xong
  function tickAlarms() {
    const now = Date.now();
    for (const a of [...Alarms.values()]) {
      const t = a.taskId && findTask(a.taskId);
      if (a.taskId && (!t || isDone(t, a.ds))) { dismissAlarm(a.key, true); continue; }
      if (a.nextAt && now >= a.nextAt) ring(a);
    }
  }

  function checkReminders() {
    tickAlarms();
    if (!S.settings.notify) return;
    const now = new Date(), td = today(), hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const lateMin = time => (now.getHours() * 60 + now.getMinutes()) - (+time.slice(0, 2) * 60 + +time.slice(3));
    tasksOn(td).forEach(t => {
      if (!t.time || isDone(t, td)) return;
      const key = t.id + "|" + td, mode = alertOf(t);
      if (t.time <= hm && !S.notified[key]) {
        S.notified[key] = true; save();
        if (mode !== "off" && lateMin(t.time) <= 10)
          startAlarm({ key, mode, taskId: t.id, ds: td, title: "⏰ " + t.title, body: t.note || `Đến giờ rồi (${t.time}${t.endTime ? " – " + t.endTime : ""})` });
      }
    });
    eventsOn(td).forEach(e => {
      if (e.allDay || !e.time) return;
      const key = "g" + e.id + "|" + td, mode = S.settings.alertDefault || "once";
      if (e.time <= hm && !S.notified[key]) {
        S.notified[key] = true; save();
        if (mode !== "off" && lateMin(e.time) <= 10)
          startAlarm({ key, mode, title: "📅 " + e.title, body: `${e.time}–${e.endTime} · ${e.calName}` });
      }
    });
    // dọn khoá nhắc cũ
    for (const k of Object.keys(S.notified)) if (k.split("|")[1] < addDays(td, -3)) delete S.notified[k];
  }

  // ---------- Sidebar & phím tắt ----------
  document.querySelectorAll(".nav button, #duoi button").forEach(b => b.addEventListener("click", () => { closeUserMenu(); b.dataset.url ? openExternal(b.dataset.url) : switchView(b.dataset.view); }));
  // Thu nhỏ thanh bên trái còn cột biểu tượng, nhớ theo từng máy
  const thuGon = $("#thuGon"), nhanNut = () => {
    const g = document.documentElement.classList.contains("thanh-gon"), t = g ? "Mở rộng thanh bên trái" : "Thu nhỏ thanh bên trái";
    thuGon.title = t + " (phím [)"; thuGon.setAttribute("aria-label", t); thuGon.setAttribute("aria-expanded", String(!g));
    document.querySelectorAll("#nav button").forEach(b => { b.dataset.goc ??= b.title; const ten = b.querySelector("span:nth-child(2)").textContent; b.title = g ? ten : b.dataset.goc; if (g) b.setAttribute("aria-label", ten); else b.removeAttribute("aria-label"); });
  };
  function doiThanh() {
    const g = document.documentElement.classList.toggle("thanh-gon");
    try { localStorage.setItem("wind-thanh-gon", g ? "1" : "0"); } catch (e) { /* bộ nhớ bị chặn */ }
    closeUserMenu(); nhanNut();
  }
  thuGon.addEventListener("click", doiThanh); nhanNut();
  const userMenu = $("#userMenu"), userChip = $("#userChip");
  function closeUserMenu() { userMenu.hidden = true; userChip.setAttribute("aria-expanded", "false"); }
  userChip.addEventListener("click", () => { userMenu.hidden = !userMenu.hidden; userChip.setAttribute("aria-expanded", String(!userMenu.hidden)); });
  document.addEventListener("mousedown", e => { if (!userMenu.hidden && !$("#userBox").contains(e.target)) closeUserMenu(); }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !userMenu.hidden) { closeUserMenu(); e.stopPropagation(); } }, true);
  const qn = $("#quickNote");
  const saveQuick = () => {
    const v = qn.value.trim(); if (!v) return;
    const [first, ...rest] = v.split("\n"); addNote(first.slice(0, 80), rest.join("\n") || (first.length > 80 ? v : ""));
    qn.value = ""; toast("Đã lưu vào Ghi chú", first.slice(0, 60)); if (UI.view === "notes") render();
  };
  $("#quickSave").addEventListener("click", saveQuick);
  qn.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveQuick(); } });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") return closeModal();
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault(); switchView("plan"); $("#quickAdd input[name=title]").focus(); return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j" && !$("#modalRoot").children.length) { e.preventDefault(); return actions.aiOpen(); }
    if (e.altKey && e.key === "ArrowLeft" && UI.history.length) { e.preventDefault(); return goBack(); }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || $("#modalRoot").children.length) return;
    if (e.key === "[") return doiThanh();
    if (e.key === "n" || e.key === "N") { e.preventDefault(); taskModal(null, today()); }
    const views = ["home", "plan", "news", "ideas", "java", "sd", "study", "notes", "habits"];
    if (/^[1-9]$/.test(e.key)) switchView(views[+e.key - 1]);
  });

  // Tự làm mới khi qua ngày mới
  let lastDay = today(), lastMin = new Date().getMinutes();
  setInterval(() => {
    checkReminders();
    // Mỗi phút vẽ lại Kế hoạch để việc vừa quá giờ chuyển sang nền đỏ nhạt
    const mn = new Date().getMinutes();
    if (mn !== lastMin) { lastMin = mn; if (UI.view === "plan" && today() === lastDay && !$("#modalRoot").children.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) render(); }
    if (today() !== lastDay) { lastDay = today(); save(); if (!$("#modalRoot").children.length && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render(); }
  }, 10000);

  (async () => {
    S = await load();
    await loadAppInfo();
    normalize();
    await loadSecrets();
    await loadBgImage();
    Core.pruneRemoved(S);
    reconcileStudy();
    restoreUIState();
    docUrl(); ghiUrl(true);
    await moveTasksToEvents();
    const cleaned = cleanSamples();
    if (cleaned) setTimeout(() => toast("Đã dọn việc mẫu", `${cleaned} việc mẫu đã được xoá (cả bản trên Google Calendar)`), 800);
    if (isTauri()) persist();
    render();
    Gop.batDau();
    checkReminders();
    if (S.settings.notify) askNotifyPermission();
    setupAutostart();
    if (isTauri() && S.google.accounts.length) { setTimeout(() => syncGoogle(), 1500); }
    setInterval(() => syncGoogle(), 10 * 60 * 1000);
    ivSoon(1000); setInterval(() => ivSoon(0), 30000);
    if (isTauri()) { setTimeout(() => syncDrive(), 3000); setInterval(() => syncDrive(), 5 * 60 * 1000); }
    if (canUpdate()) {
      setTimeout(() => checkUpdate(), 8000);
      setInterval(() => checkUpdate(), UPD_EVERY);
      setInterval(maybeAskUpdate, 30000);
    }
  })();
  window.WindPlanner = { state: () => S, javaDoi: () => Gop.javaDoi() };
})();
