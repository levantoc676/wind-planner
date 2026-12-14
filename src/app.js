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


  // Bộ icon SVG gọn nhẹ
  const svg = (d, fill = false) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    starOn: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', true),
    focus: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
    later: svg('<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>'),
    trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', false),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    pin: svg('<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>'),
    task: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  };

  // ---------- Lưu trữ ----------
  const KEY = "wind-planner-v1";
  let S;
  function sample() {
    const t = today();
    const mk = (title, note, date, time = "", extra = {}) => ({
      id: uid(), title, note, date, time, repeat: "none", star: false, done: false, doneDates: [], skipDates: [], cat: "work", createdAt: Date.now(), ...extra
    });
    return {
      tasks: [
        mk("Dành 10 phút lên kế hoạch hôm nay", "Chọn một việc quan trọng nhất, làm nó trước.", t, "08:00", { cat: "life" }),
        mk("Gửi báo cáo tuần trước giờ họp", "Kiểm tra số liệu lần cuối.", t, "09:00", { star: true }),
        mk("Đi bộ một vòng, để đầu óc nghỉ ngơi", "20 phút không màn hình.", t, "17:30", { cat: "life" }),
        mk("Đọc vài trang sách", "Ví dụ về thói quen lặp mỗi ngày.", addDays(t, 1), "21:00", { repeat: "daily", cat: "study" }),
        mk("Chuẩn bị bản tóm tắt cho trưởng nhóm", "Ba điều đã xong, hai điểm cần quyết định.", addDays(t, 1)),
        mk("Ôn Java: Spring Transaction", "Propagation, isolation, rollback rules.", addDays(t, 2), "20:00", { cat: "study", star: true }),
        mk("Phản hồi đề xuất workshop", "", addDays(t, -1), "15:00", { star: true }),
        mk("Lên ý tưởng video tuần này", "", null, "", { cat: "life" }),
        mk("Dọn hộp thư, giữ lại điều quan trọng", "", null),
      ],
      notes: [
        { id: uid(), title: "Chào mừng đến Wind 🌿", body: "Mọi thứ ở một nơi: kế hoạch, ghi chú, thói quen, học tập, tập trung và chi tiêu.\n\n• Ctrl+K hoặc N: thêm việc nhanh\n• Ô 'Ghi nhanh' ở góc trái: Ctrl+Enter để lưu thành ghi chú\n• Cài đặt → Sao lưu dữ liệu ra file JSON", pinned: true, updatedAt: Date.now() },
      ],
      habits: [
        { id: uid(), name: "Uống đủ nước", icon: "💧", log: {}, createdAt: Date.now() },
        { id: uid(), name: "Đánh cầu lông / vận động", icon: "🏸", log: {}, createdAt: Date.now() },
        { id: uid(), name: "Đọc sách 20 phút", icon: "📖", log: {}, createdAt: Date.now() },
      ],
      goals: [
        { id: uid(), title: "Lộ trình AI Engineer", desc: "Tự học theo module, mỗi tuần một buổi thực hành.", deadline: addDays(t, 60),
          steps: [{ id: uid(), text: "Prompt engineering cơ bản", done: true }, { id: uid(), text: "Gọi API + tool use", done: false }, { id: uid(), text: "Dự án RAG nhỏ", done: false }] },
      ],
      money: [],
      focus: { sessions: [] },
      settings: { theme: "light", notify: true },
      notified: {},
    };
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* bỏ qua */ }
    return sample();
  }
  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Không lưu được dữ liệu", String(e)); } }, 150);
  }
  S = load();
  S.notified ||= {}; S.focus ||= { sessions: [] }; S.money ||= []; S.settings ||= { theme: "light", notify: true };

  // ---------- Trạng thái giao diện ----------
  const UI = {
    view: "plan", planTab: "reminder", planMode: "timeline",
    month: (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(),
    noteId: null, noteQuery: "", moneyMonth: today().slice(0, 7),
  };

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
  const tasksOn = ds => S.tasks.filter(t => occursOn(t, ds)).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  function toggleDone(t, ds) {
    if (t.repeat && t.repeat !== "none") {
      t.doneDates ||= [];
      const i = t.doneDates.indexOf(ds);
      i >= 0 ? t.doneDates.splice(i, 1) : t.doneDates.push(ds);
    } else { t.done = !t.done; t.doneAt = t.done ? Date.now() : null; }
    save(); render();
  }
  function postpone(t, ds) {
    if (t.repeat && t.repeat !== "none") { (t.skipDates ||= []).push(ds); toast("Đã bỏ qua lần này", t.title); }
    else { const base = t.date && t.date >= today() ? t.date : today(); t.date = addDays(base, 1); toast("Đã dời sang " + vnDate(t.date), t.title); }
    save(); render();
  }
  function removeTask(t) {
    S.tasks = S.tasks.filter(x => x.id !== t.id); save(); render();
    toast("Đã xoá", t.title, () => { S.tasks.push(t); save(); render(); });
  }
  function dayLabel(ds) {
    const t = today();
    if (ds === t) return "Hôm nay";
    if (ds === addDays(t, 1)) return "Ngày mai";
    if (ds === addDays(t, 2)) return "Ngày mốt";
    if (ds === addDays(t, -1)) return "Hôm qua";
    return WD[parse(ds).getDay()];
  }
  function badgeFor(t, ds) {
    const td = today();
    if (!isDone(t, ds) && ds < td) return `<span class="badge overdue">Quá hạn</span>`;
    if (ds === td) return `<span class="badge today">Hôm nay</span>`;
    if (ds === addDays(td, 1)) return `<span class="badge tomorrow">Ngày mai</span>`;
    if (ds === addDays(td, 2)) return `<span class="badge later">Ngày mốt</span>`;
    return "";
  }
  const metaLine = (t, ds) => [ds ? vnDate(ds) : "Chưa lên lịch", t.repeat !== "none" ? REPEAT[t.repeat] : "", t.time].filter(Boolean).join(" · ");

  // ---------- Render chung ----------
  const main = $("#main");
  function render() {
    document.documentElement.dataset.theme = S.settings.theme;
    $("#themeToggle").textContent = S.settings.theme === "dark" ? "☀" : "☾";
    document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("active", b.dataset.view === UI.view));
    const keep = {};
    main.querySelectorAll("[data-keep-scroll]").forEach(el => keep[el.dataset.keepScroll] = el.scrollTop);
    ({ plan: renderPlan, notes: renderNotes, habits: renderHabits, study: renderStudy, focus: renderFocus, money: renderMoney, archive: renderArchive, settings: renderSettings })[UI.view]();
    main.querySelectorAll("[data-keep-scroll]").forEach(el => { if (keep[el.dataset.keepScroll] != null) el.scrollTop = keep[el.dataset.keepScroll]; });
  }
  // Event delegation: mọi nút có data-act
  const actions = {};
  main.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || !main.contains(el)) return;
    e.stopPropagation();
    const fn = actions[el.dataset.act];
    if (fn) fn(el, e);
  });
  const findTask = id => S.tasks.find(t => t.id === id);

  // ---------- KẾ HOẠCH ----------
  function miniItem(t, ds) {
    const done = isDone(t, ds);
    return `<div class="mini ${done ? "is-done" : ""}" data-act="edit" data-id="${t.id}">
      <button class="check sm ${done ? "done" : ""}" data-act="done" data-id="${t.id}" data-ds="${ds || ""}" title="Hoàn thành">✓</button>
      <div class="t"><b>${esc(t.title)}</b><small>${esc(metaLine(t, ds))}</small></div>
      <button class="icon-btn star ${t.star ? "on" : ""}" data-act="star" data-id="${t.id}" title="Quan trọng">${t.star ? I.starOn : I.star}</button>
    </div>`;
  }
  function reminderGroups() {
    const td = today();
    const overdue = S.tasks.filter(t => t.repeat === "none" && t.date && t.date < td && !t.done).map(t => [t, t.date]);
    const todayList = tasksOn(td).map(t => [t, td]);
    const upcoming = [];
    for (let i = 1; i <= 7; i++) { const ds = addDays(td, i); tasksOn(ds).forEach(t => upcoming.push([t, ds])); }
    const important = [...overdue, ...todayList, ...upcoming].filter(([t, ds]) => t.star && !isDone(t, ds))
      .filter(([t], i, arr) => arr.findIndex(([x]) => x.id === t.id) === i);
    return [
      ["Quá hạn", "#e04b5a", overdue],
      ["Hôm nay", "var(--today)", todayList],
      ["Quan trọng", "#f5a35c", important],
      ["Sắp tới (7 ngày)", "var(--tomorrow)", upcoming],
    ];
  }
  function renderLeft() {
    if (UI.planTab === "inbox") {
      const inbox = S.tasks.filter(t => !t.date && !t.done);
      return `<div class="inbox-add"><input class="input" id="inboxInput" placeholder="Thêm vào kho công việc… (Enter)"/></div>
        <div class="muted" style="font-size:12px;padding:0 6px 8px">Việc chưa có ngày. Mở việc để lên lịch.</div>
        ${inbox.map(t => miniItem(t, null)).join("") || `<div class="empty">Kho trống — tuyệt vời!</div>`}`;
    }
    return reminderGroups().map(([name, color, list]) => `
      <div class="group-title"><span class="dot" style="background:${color}"></span>${name}<span class="n">• ${list.length}</span></div>
      ${list.map(([t, ds]) => miniItem(t, ds)).join("") || `<div class="muted" style="padding:0 8px 6px;font-size:13px">Không có</div>`}`).join("");
  }
  function card(t, ds) {
    const done = isDone(t, ds);
    return `<div class="card ${done ? "is-done" : ""}" data-act="edit" data-id="${t.id}">
      <button class="check ${done ? "done" : ""}" data-act="done" data-id="${t.id}" data-ds="${ds}" title="Hoàn thành">✓</button>
      <div class="body">
        <h3>${esc(t.title)}</h3>
        ${t.note ? `<p>${esc(t.note)}</p>` : ""}
        <div class="meta">${badgeFor(t, ds)}<span class="badge cat">${CATS[t.cat] || "Khác"}</span><span>${esc(metaLine(t, ds))}</span></div>
      </div>
      <div class="actions">
        <button class="icon-btn star ${t.star ? "on" : ""}" data-act="star" data-id="${t.id}" title="Quan trọng">${t.star ? I.starOn : I.star}</button>
        <button class="icon-btn" data-act="focusTask" data-id="${t.id}" title="Bắt đầu tập trung">${I.focus}</button>
        <button class="icon-btn" data-act="postpone" data-id="${t.id}" data-ds="${ds}" title="${t.repeat !== "none" ? "Bỏ qua lần này" : "Dời sang ngày mai"}">${I.later}</button>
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
      const list = tasksOn(ds);
      if (!list.length && ds !== td) continue;
      html += `<section class="day" id="day-${ds}">
        <div class="day-head ${ds === td ? "is-today" : ""}">
          <div class="lbl">${dayLabel(ds)}</div><div class="num">${pad(d)}</div>
          <div class="mo">tháng ${mo + 1} · ${y}</div><div class="cnt">${list.length} việc</div>
          <button class="btn tiny" data-act="addOn" data-ds="${ds}">+ Thêm</button>
        </div>
        <div class="cards">${list.map(t => card(t, ds)).join("") || `<div class="muted" style="padding:18px">Chưa có gì cho hôm nay. Thêm một việc nhỏ nhé.</div>`}</div>
      </section>`;
    }
    return html || `<div class="empty">Tháng này chưa có việc nào.</div>`;
  }
  function renderMonthGrid() {
    const m = UI.month, y = m.getFullYear(), mo = m.getMonth();
    const first = new Date(y, mo, 1);
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const td = today();
    let html = WD_SHORT.map(w => `<div class="wd">${w}</div>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const ds = ymd(d); const list = tasksOn(ds);
      html += `<div class="cell ${d.getMonth() !== mo ? "out" : ""} ${ds === td ? "today" : ""}" data-act="addOn" data-ds="${ds}">
        <div class="d">${d.getDate()}</div>
        ${list.slice(0, 3).map(t => `<div class="chip ${t.star ? "star" : ""} ${isDone(t, ds) ? "done" : ""}" data-act="edit" data-id="${t.id}">${t.time ? t.time + " " : ""}${esc(t.title)}</div>`).join("")}
        ${list.length > 3 ? `<div class="chip more">+${list.length - 3} việc</div>` : ""}
      </div>`;
      if (i === 34) { const nx = new Date(d); nx.setDate(d.getDate() + 1); if (nx.getMonth() !== mo) break; }
    }
    return `<div class="month">${html}</div>`;
  }
  function renderPlan() {
    const m = UI.month;
    main.innerHTML = `
      <div class="page-head"><h1>Kế hoạch</h1><div class="sub">${WD[new Date().getDay()]}, ${vnDate(today())}</div><div class="spacer"></div><button class="btn primary" data-act="addOn" data-ds="${today()}">+ Thêm việc <span style="opacity:.55;font-weight:500">(N)</span></button></div>
      <div class="plan">
        <div class="panel left">
          <div class="seg"><button class="${UI.planTab === "inbox" ? "on" : ""}" data-act="planTab" data-v="inbox">Kho công việc</button><button class="${UI.planTab === "reminder" ? "on" : ""}" data-act="planTab" data-v="reminder">Nhắc nhở</button></div>
          <div class="scroll" data-keep-scroll="left" style="flex:1;padding-right:4px">${renderLeft()}</div>
        </div>
        <div class="right">
          <div class="toolbar">
            <h2 style="margin:0 12px 0 0;font-size:30px;letter-spacing:-1px">Tháng ${m.getMonth() + 1}, ${m.getFullYear()}</h2>
            <div class="seg"><button class="${UI.planMode === "timeline" ? "on" : ""}" data-act="planMode" data-v="timeline">Dòng thời gian</button><button class="${UI.planMode === "month" ? "on" : ""}" data-act="planMode" data-v="month">Lịch tháng</button></div>
            <div class="spacer"></div>
            <button class="icon-btn" data-act="month" data-v="-1" title="Tháng trước">‹</button>
            <div class="month-pill">Tháng ${m.getMonth() + 1}</div>
            <button class="icon-btn" data-act="month" data-v="1" title="Tháng sau">›</button>
            <button class="btn" data-act="goToday">Hôm nay</button>
          </div>
          <form class="quickadd" id="quickAdd">
            <input class="input" name="title" placeholder="Thêm nhanh: gõ việc cần làm rồi Enter…" autocomplete="off"/>
            <input class="input" type="date" name="date" value="${today()}"/>
            <input class="input" type="time" name="time"/>
          </form>
          <div class="scroll" data-keep-scroll="right" id="planScroll" style="flex:1">${UI.planMode === "timeline" ? renderTimeline() : renderMonthGrid()}</div>
        </div>
      </div>`;
    $("#quickAdd").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target); const title = String(f.get("title")).trim();
      if (!title) return;
      S.tasks.push(newTask({ title, date: f.get("date") || null, time: f.get("time") || "" }));
      save(); render(); $("#quickAdd input[name=title]").focus();
    });
    const ib = $("#inboxInput");
    if (ib) ib.addEventListener("keydown", e => {
      if (e.key === "Enter" && ib.value.trim()) { S.tasks.push(newTask({ title: ib.value.trim(), date: null })); save(); render(); $("#inboxInput").focus(); }
    });
  }
  const newTask = o => ({ id: uid(), title: "", note: "", date: today(), time: "", repeat: "none", star: false, done: false, doneDates: [], skipDates: [], cat: "work", createdAt: Date.now(), ...o });

  Object.assign(actions, {
    planTab: el => { UI.planTab = el.dataset.v; render(); },
    planMode: el => { UI.planMode = el.dataset.v; render(); },
    month: el => { UI.month = new Date(UI.month.getFullYear(), UI.month.getMonth() + Number(el.dataset.v), 1); render(); },
    goToday: () => {
      const d = new Date(); UI.month = new Date(d.getFullYear(), d.getMonth(), 1); render();
      const sec = document.getElementById("day-" + today()); if (sec) sec.scrollIntoView({ behavior: "smooth" });
    },
    done: el => { const t = findTask(el.dataset.id); if (t) toggleDone(t, el.dataset.ds || t.date || today()); },
    star: el => { const t = findTask(el.dataset.id); if (t) { t.star = !t.star; save(); render(); } },
    postpone: el => { const t = findTask(el.dataset.id); if (t) postpone(t, el.dataset.ds); },
    del: el => { const t = findTask(el.dataset.id); if (t) removeTask(t); },
    edit: el => { const t = findTask(el.dataset.id); if (t) taskModal(t); },
    addOn: el => taskModal(null, el.dataset.ds),
    focusTask: el => { UI.view = "focus"; Focus.taskId = el.dataset.id; render(); },
  });

  // ---------- Modal ----------
  function openModal(html, onMount) {
    const root = $("#modalRoot");
    root.innerHTML = `<div class="overlay"><div class="modal" role="dialog">${html}</div></div>`;
    const ov = root.firstElementChild;
    ov.addEventListener("mousedown", e => { if (e.target === ov) closeModal(); });
    onMount && onMount(ov.firstElementChild);
    const first = ov.querySelector("input,textarea"); first && first.focus();
  }
  const closeModal = () => { $("#modalRoot").innerHTML = ""; };
  function taskModal(t, presetDate) {
    const isNew = !t;
    t = t || newTask({ date: presetDate || today() });
    openModal(`
      <h2>${isNew ? "Thêm việc" : "Sửa việc"}</h2>
      <form class="stack" id="taskForm">
        <div class="field"><label>Tiêu đề</label><input class="input" name="title" value="${esc(t.title)}" required/></div>
        <div class="field"><label>Ghi chú</label><textarea class="input" name="note">${esc(t.note)}</textarea></div>
        <div class="grid2">
          <div class="field"><label>Ngày (bỏ trống = kho công việc)</label><input class="input" type="date" name="date" value="${t.date || ""}"/></div>
          <div class="field"><label>Giờ nhắc</label><input class="input" type="time" name="time" value="${t.time || ""}"/></div>
          <div class="field"><label>Lặp lại</label><select class="input" name="repeat">${Object.entries(REPEAT).map(([k, v]) => `<option value="${k}" ${t.repeat === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
          <div class="field"><label>Nhóm</label><select class="input" name="cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${t.cat === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
        </div>
        <label class="row"><input type="checkbox" name="star" ${t.star ? "checked" : ""}/> Đánh dấu quan trọng ★</label>
        <div class="foot">
          ${isNew ? "" : `<div class="left-btns"><button type="button" class="btn danger" id="tDel">Xoá</button></div>`}
          <button type="button" class="btn" id="tCancel">Huỷ</button>
          <button class="btn primary">${isNew ? "Thêm" : "Lưu"}</button>
        </div>
      </form>`, m => {
      $("#tCancel", m).onclick = closeModal;
      const del = $("#tDel", m); if (del) del.onclick = () => { closeModal(); removeTask(t); };
      $("#taskForm", m).addEventListener("submit", e => {
        e.preventDefault();
        const f = new FormData(e.target);
        Object.assign(t, {
          title: String(f.get("title")).trim(), note: String(f.get("note")).trim(), date: f.get("date") || null,
          time: f.get("time") || "", repeat: f.get("repeat"), cat: f.get("cat"), star: !!f.get("star"),
        });
        if (!t.date) t.repeat = "none";
        if (isNew) S.tasks.push(t);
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
    pinNote: () => { const n = S.notes.find(x => x.id === UI.noteId); n.pinned = !n.pinned; save(); render(); },
    delNote: () => {
      const n = S.notes.find(x => x.id === UI.noteId); S.notes = S.notes.filter(x => x !== n); UI.noteId = null; save(); render();
      toast("Đã xoá ghi chú", n.title, () => { S.notes.push(n); save(); render(); });
    },
    noteToTask: () => { const n = S.notes.find(x => x.id === UI.noteId); taskModal(null, today()); $("#taskForm [name=title]").value = n.title; $("#taskForm [name=note]").value = n.body.slice(0, 300); },
  });

  // ---------- THÓI QUEN ----------
  function weekDays() {
    const d = new Date(); const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return [...Array(7)].map((_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return ymd(x); });
  }
  function streak(h) {
    let n = 0, ds = today();
    if (!h.log[ds]) ds = addDays(ds, -1);
    while (h.log[ds]) { n++; ds = addDays(ds, -1); }
    return n;
  }
  const rate30 = h => { let c = 0; for (let i = 0; i < 30; i++) if (h.log[addDays(today(), -i)]) c++; return Math.round(c / 30 * 100); };
  function renderHabits() {
    const wk = weekDays(), td = today();
    const doneToday = S.habits.filter(h => h.log[td]).length;
    main.innerHTML = `
      <div class="page-head"><h1>Thói quen</h1><div class="sub">Hôm nay: ${doneToday}/${S.habits.length} hoàn thành</div><div class="spacer"></div><button class="btn primary" data-act="newHabit">+ Thói quen mới</button></div>
      <div class="scroll" style="flex:1">
        <div class="hhead"><span></span><span style="text-align:left">Tuần này</span>${wk.map((d, i) => `<span style="${d === td ? "color:var(--accent)" : ""}">${WD_SHORT[i]}<br>${parse(d).getDate()}</span>`).join("")}<span>Chuỗi · 30 ngày</span><span></span></div>
        <div class="habits" style="margin-top:8px">
        ${S.habits.map(h => `
          <div class="panel habit">
            <div class="emo">${esc(h.icon || "🌱")}</div>
            <div class="nm"><b>${esc(h.name)}</b><small>${h.log[td] ? "Đã xong hôm nay ✓" : "Chưa làm hôm nay"}</small></div>
            ${wk.map(d => `<button class="hcell ${h.log[d] ? "on" : ""} ${d > td ? "future" : ""}" data-act="hTick" data-id="${h.id}" data-ds="${d}">✓</button>`).join("")}
            <div class="streak">🔥 ${streak(h)} ngày<small>${rate30(h)}% / 30 ngày</small></div>
            <button class="icon-btn del" data-act="delHabit" data-id="${h.id}" title="Xoá">${I.trash}</button>
          </div>`).join("") || `<div class="empty">Chưa có thói quen nào. Bắt đầu với một thói quen thật nhỏ.</div>`}
        </div>
      </div>`;
  }
  Object.assign(actions, {
    hTick: el => { const h = S.habits.find(x => x.id === el.dataset.id); const d = el.dataset.ds; h.log[d] ? delete h.log[d] : (h.log[d] = true); save(); render(); },
    delHabit: el => { const h = S.habits.find(x => x.id === el.dataset.id); S.habits = S.habits.filter(x => x !== h); save(); render(); toast("Đã xoá thói quen", h.name, () => { S.habits.push(h); save(); render(); }); },
    newHabit: () => openModal(`<h2>Thói quen mới</h2><form class="stack" id="hf">
        <div class="row"><div class="field" style="width:90px"><label>Biểu tượng</label><input class="input" name="icon" value="🌱" maxlength="4"/></div>
        <div class="field" style="flex:1"><label>Tên thói quen</label><input class="input" name="name" placeholder="VD: Thiền 5 phút" required/></div></div>
        <div class="foot"><button type="button" class="btn" id="hc">Huỷ</button><button class="btn primary">Thêm</button></div></form>`, m => {
      $("#hc", m).onclick = closeModal;
      $("#hf", m).addEventListener("submit", e => { e.preventDefault(); const f = new FormData(e.target); S.habits.push({ id: uid(), name: f.get("name").trim(), icon: f.get("icon") || "🌱", log: {}, createdAt: Date.now() }); save(); closeModal(); render(); });
      setTimeout(() => $("[name=name]", m).focus());
    }),
  });

  // ---------- HỌC TẬP & MỤC TIÊU ----------
  function renderStudy() {
    main.innerHTML = `
      <div class="page-head"><h1>Học tập &amp; mục tiêu</h1><div class="sub">${S.goals.length} mục tiêu</div><div class="spacer"></div><button class="btn primary" data-act="newGoal">+ Mục tiêu mới</button></div>
      <div class="scroll" style="flex:1" data-keep-scroll="goals"><div class="goals">
      ${S.goals.map(g => {
        const done = g.steps.filter(s => s.done).length, pct = g.steps.length ? Math.round(done / g.steps.length * 100) : 0;
        const left = g.deadline ? Math.ceil((parse(g.deadline) - parse(today())) / 864e5) : null;
        return `<div class="panel goal">
          <div class="row"><h3 style="flex:1">${esc(g.title)}</h3><button class="icon-btn" data-act="editGoal" data-id="${g.id}" title="Sửa">${I.edit}</button><button class="icon-btn del" data-act="delGoal" data-id="${g.id}" title="Xoá">${I.trash}</button></div>
          ${g.desc ? `<div class="muted">${esc(g.desc)}</div>` : ""}
          <div class="row"><div class="bar" style="flex:1"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>
          <div class="meta">${done}/${g.steps.length} bước${left != null ? ` · ${left >= 0 ? `còn ${left} ngày (hạn ${vnDate(g.deadline)})` : `<span style="color:var(--warn)">trễ ${-left} ngày</span>`}` : ""}</div>
          <div>${g.steps.map(s => `<div class="step ${s.done ? "done" : ""}">
            <button class="check sm ${s.done ? "done" : ""}" data-act="stepTick" data-g="${g.id}" data-s="${s.id}">✓</button>
            <span>${esc(s.text)}</span>
            <button class="icon-btn" data-act="stepToTask" data-g="${g.id}" data-s="${s.id}" title="Đưa vào kế hoạch hôm nay">${I.cal}</button>
            <button class="icon-btn del" data-act="stepDel" data-g="${g.id}" data-s="${s.id}" title="Xoá bước">${I.x}</button></div>`).join("")}</div>
          <input class="input step-input" data-g="${g.id}" placeholder="+ Thêm bước rồi Enter"/>
        </div>`;
      }).join("") || `<div class="empty">Tạo mục tiêu học tập đầu tiên: một khoá học, một chứng chỉ, một kỹ năng…</div>`}
      </div></div>`;
    main.querySelectorAll(".step-input").forEach(inp => inp.addEventListener("keydown", e => {
      if (e.key === "Enter" && inp.value.trim()) {
        const g = S.goals.find(x => x.id === inp.dataset.g); g.steps.push({ id: uid(), text: inp.value.trim(), done: false }); save(); render();
        const again = main.querySelector(`.step-input[data-g="${g.id}"]`); again && again.focus();
      }
    }));
  }
  function goalModal(g) {
    const isNew = !g; g = g || { id: uid(), title: "", desc: "", deadline: "", steps: [] };
    openModal(`<h2>${isNew ? "Mục tiêu mới" : "Sửa mục tiêu"}</h2><form class="stack" id="gf">
      <div class="field"><label>Tên mục tiêu</label><input class="input" name="title" value="${esc(g.title)}" required placeholder="VD: Thi chứng chỉ Claude"/></div>
      <div class="field"><label>Mô tả</label><textarea class="input" name="desc">${esc(g.desc)}</textarea></div>
      <div class="field"><label>Hạn chót</label><input class="input" type="date" name="deadline" value="${g.deadline || ""}"/></div>
      ${isNew ? `<div class="field"><label>Các bước (mỗi dòng một bước)</label><textarea class="input" name="steps" placeholder="Học module 1&#10;Làm bài tập&#10;Thi thử"></textarea></div>` : ""}
      <div class="foot"><button type="button" class="btn" id="gc">Huỷ</button><button class="btn primary">${isNew ? "Tạo" : "Lưu"}</button></div></form>`, m => {
      $("#gc", m).onclick = closeModal;
      $("#gf", m).addEventListener("submit", e => {
        e.preventDefault(); const f = new FormData(e.target);
        Object.assign(g, { title: f.get("title").trim(), desc: f.get("desc").trim(), deadline: f.get("deadline") || "" });
        if (isNew) { g.steps = String(f.get("steps") || "").split("\n").map(s => s.trim()).filter(Boolean).map(text => ({ id: uid(), text, done: false })); S.goals.push(g); }
        save(); closeModal(); render();
      });
    });
  }
  const step = el => { const g = S.goals.find(x => x.id === el.dataset.g); return [g, g.steps.find(s => s.id === el.dataset.s)]; };
  Object.assign(actions, {
    newGoal: () => goalModal(null),
    editGoal: el => goalModal(S.goals.find(x => x.id === el.dataset.id)),
    delGoal: el => { const g = S.goals.find(x => x.id === el.dataset.id); S.goals = S.goals.filter(x => x !== g); save(); render(); toast("Đã xoá mục tiêu", g.title, () => { S.goals.push(g); save(); render(); }); },
    stepTick: el => { const [, s] = step(el); s.done = !s.done; save(); render(); },
    stepDel: el => { const [g, s] = step(el); g.steps = g.steps.filter(x => x !== s); save(); render(); },
    stepToTask: el => { const [g, s] = step(el); S.tasks.push(newTask({ title: s.text, note: "Mục tiêu: " + g.title, cat: "study" })); save(); toast("Đã thêm vào kế hoạch hôm nay", s.text); },
  });

  // ---------- TẬP TRUNG (Pomodoro) ----------
  const Focus = { mode: "work", len: { work: 25, break: 5 }, endAt: null, remain: 25 * 60, running: false, taskId: null, tick: null };
  function focusFmt(s) { s = Math.max(0, Math.round(s)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; }
  function renderFocus() {
    const total = Focus.len[Focus.mode] * 60;
    const remain = Focus.running ? (Focus.endAt - Date.now()) / 1000 : Focus.remain;
    const C = 2 * Math.PI * 135, frac = 1 - remain / total;
    const td = today();
    const todays = S.focus.sessions.filter(s => s.date === td);
    const mins = todays.reduce((a, s) => a + s.minutes, 0);
    const open = S.tasks.filter(t => (t.date === td || (t.date && occursOn(t, td))) && !isDone(t, td));
    main.innerHTML = `
      <div class="page-head"><h1>Tập trung</h1><div class="sub">Pomodoro ${Focus.len.work}/${Focus.len.break} phút</div></div>
      <div class="focus">
        <div class="panel timer">
          <div class="seg"><button class="${Focus.mode === "work" ? "on" : ""}" data-act="fMode" data-v="work">Tập trung</button><button class="${Focus.mode === "break" ? "on" : ""}" data-act="fMode" data-v="break">Nghỉ</button></div>
          <div class="ring"><svg width="300" height="300"><circle cx="150" cy="150" r="135" fill="none" stroke="var(--line)" stroke-width="12"/>
            <circle id="ringArc" cx="150" cy="150" r="135" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg>
            <div class="txt"><div><b id="fTime">${focusFmt(remain)}</b><small>${Focus.mode === "work" ? "Thời gian tập trung" : "Nghỉ ngơi một chút"}</small></div></div></div>
          <select class="input" id="fTask" style="max-width:380px"><option value="">— Chọn việc đang làm (không bắt buộc) —</option>
            ${open.concat(S.tasks.filter(t => t.id === Focus.taskId && !open.includes(t))).map(t => `<option value="${t.id}" ${t.id === Focus.taskId ? "selected" : ""}>${esc(t.title)}</option>`).join("")}</select>
          <div class="row">
            <button class="btn primary" data-act="fToggle" style="padding:12px 34px;font-size:16px">${Focus.running ? "Tạm dừng" : "Bắt đầu"}</button>
            <button class="btn" data-act="fReset">Đặt lại</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;min-height:0">
          <div class="panel stat"><div class="muted">Hôm nay đã tập trung</div><div class="big">${mins} phút</div><div class="muted">${todays.length} phiên</div></div>
          <div class="panel stat"><div class="muted">7 ngày qua</div><div class="big">${[...Array(7)].reduce((a, _, i) => a + S.focus.sessions.filter(s => s.date === addDays(td, -i)).reduce((x, s) => x + s.minutes, 0), 0)} phút</div></div>
          <div class="panel stat scroll" style="flex:1"><b>Phiên hôm nay</b>
            ${todays.slice().reverse().map(s => `<div class="meta" style="padding:8px 0;border-bottom:1px solid var(--line)">${s.minutes} phút · ${s.time}${s.taskId && findTask(s.taskId) ? " · " + esc(findTask(s.taskId).title) : ""}</div>`).join("") || `<div class="muted" style="padding-top:8px">Chưa có phiên nào.</div>`}
          </div>
        </div>
      </div>`;
    $("#fTask").addEventListener("change", e => { Focus.taskId = e.target.value || null; });
  }
  function focusLoop() {
    const remain = (Focus.endAt - Date.now()) / 1000;
    if (remain <= 0) {
      Focus.running = false; clearInterval(Focus.tick);
      if (Focus.mode === "work") {
        const now = new Date();
        S.focus.sessions.push({ date: today(), time: `${pad(now.getHours())}:${pad(now.getMinutes())}`, minutes: Focus.len.work, taskId: Focus.taskId });
        save(); notify("Hết giờ tập trung 🎉", "Nghỉ 5 phút nhé."); Focus.mode = "break";
      } else { notify("Hết giờ nghỉ", "Quay lại tập trung thôi!"); Focus.mode = "work"; }
      Focus.remain = Focus.len[Focus.mode] * 60;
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
    fReset: () => { Focus.running = false; clearInterval(Focus.tick); Focus.remain = Focus.len[Focus.mode] * 60; document.title = "Wind Planner"; render(); },
  });

  // ---------- CHI TIÊU ----------
  const MCATS = ["Ăn uống", "Đi lại", "Nhà ở & hoá đơn", "Mua sắm", "Học tập", "Giải trí", "Sức khoẻ", "Gia đình", "Lương", "Thu nhập khác", "Khác"];
  function renderMoney() {
    const mo = UI.moneyMonth;
    const list = S.money.filter(x => x.date.startsWith(mo)).sort((a, b) => b.date.localeCompare(a.date));
    const inc = list.filter(x => x.type === "in").reduce((a, x) => a + x.amount, 0);
    const out = list.filter(x => x.type === "out").reduce((a, x) => a + x.amount, 0);
    const byCat = {}; list.filter(x => x.type === "out").forEach(x => byCat[x.cat] = (byCat[x.cat] || 0) + x.amount);
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const [y, m] = mo.split("-").map(Number);
    main.innerHTML = `
      <div class="page-head"><h1>Chi tiêu</h1><div class="sub">Tháng ${m}/${y}</div><div class="spacer"></div>
        <button class="icon-btn" data-act="mMonth" data-v="-1">‹</button><input class="input" type="month" id="mMonth" value="${mo}" style="width:auto"/><button class="icon-btn" data-act="mMonth" data-v="1">›</button></div>
      <div class="money">
        <div style="display:flex;flex-direction:column;min-height:0">
          <div class="kpis">
            <div class="panel kpi"><small>Thu</small><div class="v" style="color:var(--accent)">${money(inc)}</div></div>
            <div class="panel kpi"><small>Chi</small><div class="v" style="color:var(--warn)">${money(out)}</div></div>
            <div class="panel kpi"><small>Còn lại</small><div class="v">${money(inc - out)}</div></div>
          </div>
          <div class="panel scroll" style="flex:1">
            ${list.map(x => `<div class="tx"><div style="flex:1"><b>${esc(x.note || x.cat)}</b><div class="meta">${esc(x.cat)} · ${vnDate(x.date)}</div></div>
              <div class="amt ${x.type}">${x.type === "in" ? "+" : "−"}${money(x.amount)}</div>
              <button class="icon-btn del" data-act="delTx" data-id="${x.id}" title="Xoá">${I.trash}</button></div>`).join("") || `<div class="empty">Chưa có giao dịch trong tháng này.</div>`}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <form class="panel stat stack" id="txForm" style="display:flex;flex-direction:column;gap:10px">
            <b>Ghi khoản mới</b>
            <div class="seg" style="width:100%"><button type="button" class="on" data-type="out" style="flex:1">Chi</button><button type="button" data-type="in" style="flex:1">Thu</button></div>
            <input class="input" name="amount" inputmode="numeric" placeholder="Số tiền (VD: 45000 hoặc 45k)" required/>
            <select class="input" name="cat">${MCATS.map(c => `<option>${c}</option>`).join("")}</select>
            <input class="input" name="note" placeholder="Ghi chú (VD: phở sáng)"/>
            <input class="input" type="date" name="date" value="${today()}"/>
            <button class="btn primary">Thêm</button>
          </form>
          <div class="panel stat"><b>Chi theo nhóm</b><div style="margin-top:12px">
            ${cats.map(([c, v]) => `<div class="catbar"><div class="row"><span>${esc(c)}</span><b>${money(v)}</b></div><div class="bar"><i style="width:${Math.round(v / out * 100)}%;background:var(--warn)"></i></div></div>`).join("") || `<div class="muted">Chưa có khoản chi.</div>`}
          </div></div>
        </div>
      </div>`;
    let type = "out";
    const form = $("#txForm");
    form.querySelectorAll("[data-type]").forEach(b => b.onclick = () => { type = b.dataset.type; form.querySelectorAll("[data-type]").forEach(x => x.classList.toggle("on", x === b)); form.cat.value = type === "in" ? "Lương" : "Ăn uống"; });
    form.addEventListener("submit", e => {
      e.preventDefault();
      let raw = form.amount.value.trim().toLowerCase().replace(/[.,\s₫đ]/g, "");
      let mult = 1; if (raw.endsWith("k")) { mult = 1e3; raw = raw.slice(0, -1); } else if (raw.endsWith("tr") || raw.endsWith("m")) { mult = 1e6; raw = raw.replace(/(tr|m)$/, ""); }
      const amount = parseFloat(raw) * mult;
      if (!amount || amount < 0) return toast("Số tiền không hợp lệ", form.amount.value);
      S.money.push({ id: uid(), type, amount, cat: form.cat.value, note: form.note.value.trim(), date: form.date.value || today() });
      UI.moneyMonth = (form.date.value || today()).slice(0, 7); save(); render();
    });
    $("#mMonth").addEventListener("change", e => { if (e.target.value) { UI.moneyMonth = e.target.value; render(); } });
  }
  Object.assign(actions, {
    mMonth: el => { const [y, m] = UI.moneyMonth.split("-").map(Number); const d = new Date(y, m - 1 + Number(el.dataset.v), 1); UI.moneyMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); },
    delTx: el => { const x = S.money.find(t => t.id === el.dataset.id); S.money = S.money.filter(t => t !== x); save(); render(); toast("Đã xoá giao dịch", money(x.amount), () => { S.money.push(x); save(); render(); }); },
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
  actions.clearDone = () => { if (confirmBox("Xoá vĩnh viễn mọi việc đã hoàn thành?")) { S.tasks = S.tasks.filter(t => !(t.repeat === "none" && t.done)); save(); render(); } };
  const confirmBox = msg => window.confirm(msg);

  // ---------- CÀI ĐẶT ----------
  async function autostartState() {
    if (!isTauri()) return null;
    try { return await window.__TAURI__.core.invoke("plugin:autostart|is_enabled"); } catch (e) { return null; }
  }
  function renderSettings() {
    main.innerHTML = `
      <div class="page-head"><h1>Cài đặt</h1></div>
      <div class="scroll" style="flex:1"><div class="settings">
        <div class="panel setting"><div class="t"><b>Giao diện tối</b><small>Đổi màu sáng/tối</small></div><button class="switch ${S.settings.theme === "dark" ? "on" : ""}" data-act="setTheme"></button></div>
        <div class="panel setting"><div class="t"><b>Thông báo nhắc việc</b><small>Hiện thông báo khi tới giờ của một việc (khi app đang mở)</small></div><button class="switch ${S.settings.notify ? "on" : ""}" data-act="setNotify"></button></div>
        <div class="panel setting"><div class="t"><b>Mở cùng Windows</b><small id="asHint">${isTauri() ? "Tự mở Wind Planner khi bật máy" : "Chỉ có trong bản app .exe"}</small></div><button class="switch" id="asSwitch" data-act="setAutostart" ${isTauri() ? "" : "disabled style='opacity:.4'"}></button></div>
        <div class="panel setting"><div class="t"><b>Sao lưu dữ liệu</b><small>Tải toàn bộ dữ liệu ra file JSON</small></div><button class="btn" data-act="exportData">Xuất file</button></div>
        <div class="panel setting"><div class="t"><b>Khôi phục dữ liệu</b><small>Nhập lại từ file JSON đã sao lưu (ghi đè dữ liệu hiện tại)</small></div><button class="btn" data-act="importData">Nhập file</button><input type="file" id="importFile" accept=".json,application/json" hidden/></div>
        <div class="panel setting"><div class="t"><b>Xoá toàn bộ dữ liệu</b><small>Bắt đầu lại từ đầu với dữ liệu mẫu</small></div><button class="btn danger" data-act="resetData">Đặt lại</button></div>
        <div class="muted" style="padding:6px 4px">Phím tắt: <b>N</b> thêm việc · <b>Ctrl+K</b> thêm nhanh · <b>1–6</b> chuyển trang · <b>Esc</b> đóng hộp thoại</div>
      </div></div>`;
    $("#importFile").addEventListener("change", async e => {
      const file = e.target.files[0]; if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data.tasks || !data.notes) throw new Error("File không đúng định dạng Wind Planner");
        S = data; S.notified ||= {}; S.focus ||= { sessions: [] }; S.money ||= []; S.settings ||= { theme: "light", notify: true };
        save(); render(); toast("Đã khôi phục dữ liệu", file.name);
      } catch (err) { toast("Không nhập được", String(err.message || err)); }
    });
    autostartState().then(on => { const sw = $("#asSwitch"); if (sw && on != null) sw.classList.toggle("on", !!on); });
  }
  Object.assign(actions, {
    setTheme: () => { S.settings.theme = S.settings.theme === "dark" ? "light" : "dark"; save(); render(); },
    setNotify: () => { S.settings.notify = !S.settings.notify; save(); render(); if (S.settings.notify) askNotifyPermission(); },
    setAutostart: async el => {
      if (!isTauri()) return;
      const inv = window.__TAURI__.core.invoke;
      try {
        const on = await inv("plugin:autostart|is_enabled");
        await inv(on ? "plugin:autostart|disable" : "plugin:autostart|enable");
        el.classList.toggle("on", !on); toast(on ? "Đã tắt mở cùng Windows" : "Wind Planner sẽ tự mở khi bật máy");
      } catch (e) { toast("Không đổi được", String(e)); }
    },
    exportData: () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `wind-planner-${today()}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast("Đã xuất file sao lưu", a.download);
    },
    importData: () => $("#importFile").click(),
    resetData: () => { if (confirmBox("Xoá toàn bộ dữ liệu và bắt đầu lại?")) { S = sample(); save(); render(); } },
  });

  // ---------- Thông báo & nhắc việc ----------
  function toast(title, body = "", undo) {
    const el = document.createElement("div"); el.className = "toast";
    el.innerHTML = `<b>${esc(title)}</b>${body ? `<span>${esc(body)}</span>` : ""}${undo ? ` <button class="btn tiny" style="margin-left:8px">Hoàn tác</button>` : ""}`;
    if (undo) el.querySelector("button").onclick = () => { undo(); el.remove(); };
    $("#toasts").appendChild(el); setTimeout(() => el.remove(), undo ? 6000 : 3500);
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, .18].forEach(t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.0001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(.2, ctx.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t + .15);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .16); });
    } catch (e) { /* không có âm thanh */ }
  }
  function askNotifyPermission() { try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) { /* */ } }
  function notify(title, body) {
    toast(title, body); beep();
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body }); } catch (e) { /* */ }
  }
  function checkReminders() {
    if (!S.settings.notify) return;
    const now = new Date(), td = today(), hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    tasksOn(td).forEach(t => {
      if (!t.time || isDone(t, td)) return;
      const key = t.id + "|" + td;
      if (t.time <= hm && !S.notified[key]) {
        const late = (now.getHours() * 60 + now.getMinutes()) - (+t.time.slice(0, 2) * 60 + +t.time.slice(3));
        S.notified[key] = true; save();
        if (late <= 10) notify("⏰ " + t.title, t.note || `Đến giờ rồi (${t.time})`);
      }
    });
    // dọn khoá nhắc cũ
    for (const k of Object.keys(S.notified)) if (k.split("|")[1] < addDays(td, -3)) delete S.notified[k];
  }

  // ---------- Sidebar & phím tắt ----------
  document.querySelectorAll(".nav button").forEach(b => b.addEventListener("click", () => { UI.view = b.dataset.view; render(); }));
  $("#themeToggle").addEventListener("click", () => { S.settings.theme = S.settings.theme === "dark" ? "light" : "dark"; save(); render(); });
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
      e.preventDefault(); UI.view = "plan"; render(); $("#quickAdd input[name=title]").focus(); return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || $("#modalRoot").children.length) return;
    if (e.key === "n" || e.key === "N") { e.preventDefault(); taskModal(null, today()); }
    const views = ["plan", "notes", "habits", "study", "focus", "money"];
    if (/^[1-6]$/.test(e.key)) { UI.view = views[+e.key - 1]; render(); }
  });

  // Tự làm mới khi qua ngày mới
  let lastDay = today();
  setInterval(() => {
    checkReminders();
    if (today() !== lastDay) { lastDay = today(); if (!$("#modalRoot").children.length && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render(); }
  }, 20000);

  render();
  checkReminders();
  if (S.settings.notify) askNotifyPermission();
  // Lần đầu chạy bản .exe: bật mở cùng Windows
  if (isTauri() && !S.settings.autostartInit) {
    S.settings.autostartInit = true; save();
    window.__TAURI__.core.invoke("plugin:autostart|enable").catch(() => {});
  }
  window.WindPlanner = { state: () => S };
})();
