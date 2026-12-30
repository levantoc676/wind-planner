const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../src/core.js");

test("parseMoney: các cách viết thường gặp", () => {
  const cases = {
    "45000": 45000, "45.000": 45000, "45,000": 45000, "45k": 45000, "45K": 45000, "2tr": 2e6,
    "1.5tr": 1.5e6, "1,5tr": 1.5e6, "1tr5": 1.5e6, "1tr500": 1.5e6, "2tr05": 2.05e6,
    "45.5k": 45500, "45,5k": 45500, "1k5": 1500, "1.250.000": 1250000, "1,250,000": 1250000,
    "1.500k": 1.5e6, "3m": 3e6, "45 000": 45000, "45.000đ": 45000, "45.000 ₫": 45000, "45k đ": 45000,
    "2 triệu": 2e6, "1,2 triệu": 1.2e6, "500 nghìn": 5e5, "1 tỷ": 1e9,
  };
  for (const [input, want] of Object.entries(cases)) assert.equal(C.parseMoney(input), want, input);
});

test("parseMoney: không hợp lệ thì trả null", () => {
  for (const input of ["", "abc", "0", "0k", "-5k", "1.5tr5", "k", "tr5", "1..5k", "1.2.3", null, undefined])
    assert.equal(C.parseMoney(input), null, String(input));
});

const v1 = () => ({
  tasks: [
    { id: "t1", title: "A", createdAt: 100, repeat: "none", done: false },
    { id: "t2", title: "B", repeat: "none", done: true, doneAt: 200 },
  ],
  notes: [{ id: "n1", title: "N", body: "", updatedAt: 300 }],
  habits: [{ id: "h1", name: "Nước", log: { "2026-12-14": true }, createdAt: 50 }],
  goals: [{ id: "g1", title: "G", steps: [] }],
  money: [{ id: "m1", type: "out", amount: 45000, cat: "Ăn uống", date: "2026-12-15" }],
  focus: { sessions: [{ date: "2026-12-15", time: "09:00", minutes: 25, taskId: "t1" }, { date: "2026-12-15", time: "09:00", minutes: 25, taskId: "t1" }] },
  settings: { theme: "dark", notify: true, sound: "custom", volume: 0.5, autostartInit: true, samplesCleaned: true },
  notified: {}, google: { accounts: [], deleted: [] }, gEvents: [],
});

test("migrate 1 → mới nhất: giữ nguyên số mục, thêm trường mới", () => {
  const { data, from, to, changed } = C.migrate(v1());
  assert.deepEqual([from, to, changed], [1, C.SCHEMA_VERSION, true]);
  assert.equal(data.schemaVersion, C.SCHEMA_VERSION);
  assert.deepEqual(["tasks", "notes", "habits", "goals", "money"].map(k => data[k].length), [2, 1, 1, 1, 1]);
  assert.equal(data.tasks[0].updatedAt, 100);
  assert.equal(data.tasks[1].updatedAt, 200);
  assert.equal(data.notes[0].updatedAt, 300);
  assert.equal(data.goals[0].updatedAt, 0);
  assert.deepEqual(data.habits[0].log, { "2026-12-14": true });
  assert.deepEqual(data.habits[0].logAt, {});
  // phiên Pomodoro: có id, không trùng, và cố định giữa hai lần chuyển đổi
  const ids = data.focus.sessions.map(s => s.id);
  assert.ok(ids.every(Boolean));
  assert.notEqual(ids[0], ids[1]);
  assert.deepEqual(C.migrate(v1()).data.focus.sessions.map(s => s.id), ids);
  // tách cài đặt máy
  assert.deepEqual(data.settings, { theme: "dark", notify: true, samplesCleaned: true });
  assert.deepEqual(data.device, { sound: "custom", volume: 0.5, autostartInit: true });
  assert.deepEqual(data.removed, { tasks: [], notes: [], habits: [], goals: [], money: [], moneyCats: [], courses: [], quests: [], sessions: [] });
});

test("migrate: chạy lại trên dữ liệu đã mới thì không đổi gì", () => {
  const once = C.migrate(v1()).data;
  const snap = JSON.stringify(once);
  const r = C.migrate(once);
  assert.equal(r.changed, false);
  assert.equal(JSON.stringify(r.data), snap);
});

test("splitDevice: dọn cài đặt máy còn sót trong settings, không ghi đè giá trị đã có", () => {
  const d = { schemaVersion: C.SCHEMA_VERSION, settings: { theme: "dark", autostartInit: true, volume: 0.2 }, device: { volume: 0.9 } };
  C.splitDevice(d);
  assert.deepEqual(d.settings, { theme: "dark" });
  assert.deepEqual(d.device, { volume: 0.9, autostartInit: true });
  assert.deepEqual(C.splitDevice(JSON.parse(JSON.stringify(d))), d);
});

test("migrate: dữ liệu của bản app mới hơn thì giữ nguyên", () => {
  const d = { schemaVersion: C.SCHEMA_VERSION + 1, tasks: [], notes: [], extra: 1 };
  const r = C.migrate(d);
  assert.equal(r.newer, true);
  assert.equal(d.schemaVersion, C.SCHEMA_VERSION + 1);
});

test("removeItem / restoreItem: ghi dấu đã xoá, hoàn tác về đúng chỗ", () => {
  const S = C.migrate(v1()).data;
  const r = C.removeItem(S, "tasks", "t1", 1000);
  assert.equal(r.item.id, "t1");
  assert.equal(r.index, 0);
  assert.deepEqual(S.tasks.map(t => t.id), ["t2"]);
  assert.deepEqual(S.removed.tasks, [{ id: "t1", deletedAt: 1000 }]);
  assert.equal(C.removeItem(S, "tasks", "nope"), null);

  C.restoreItem(S, "tasks", r.item, r.index, 2000);
  assert.deepEqual(S.tasks.map(t => t.id), ["t1", "t2"]);
  assert.deepEqual(S.removed.tasks, []);
  assert.equal(S.tasks[0].updatedAt, 2000);
  // hoàn tác hai lần không nhân đôi
  C.restoreItem(S, "tasks", r.item, r.index, 3000);
  assert.equal(S.tasks.length, 2);
});

test("removeItem: dữ liệu chưa có `removed` vẫn chạy", () => {
  const S = { notes: [{ id: "a" }] };
  C.removeItem(S, "notes", "a", 5);
  assert.deepEqual(S.removed.notes, [{ id: "a", deletedAt: 5 }]);
});

test("pruneRemoved: bỏ dấu đã xoá cũ hơn số ngày giữ lại", () => {
  const now = 1000 * 864e5;
  const S = { removed: { tasks: [{ id: "old", deletedAt: now - 200 * 864e5 }, { id: "new", deletedAt: now - 10 * 864e5 }], notes: [] } };
  assert.equal(C.pruneRemoved(S, now), 1);
  assert.deepEqual(S.removed.tasks.map(t => t.id), ["new"]);
});

const withGoogle = () => ({
  ...C.migrate(v1()).data,
  google: {
    clientId: "cid", clientSecret: "SECRET", push: true, pushAccount: "a@x.com", deleted: [],
    accounts: [{ email: "a@x.com", name: "A", calendars: [{ id: "primary" }], accessToken: "AT", refreshToken: "RT", expiresAt: 9 }],
  },
});

test("forExport: không còn token và client secret, dữ liệu gốc không bị sửa", () => {
  const S = withGoogle();
  const out = C.forExport(S);
  const text = JSON.stringify(out);
  for (const secret of ["SECRET", "\"AT\"", "\"RT\"", "clientSecret", "refreshToken", "accessToken"]) assert.ok(!text.includes(secret), secret);
  assert.equal(out.google.accounts[0].email, "a@x.com");
  assert.equal(out.tasks.length, 2);
  assert.equal(S.google.accounts[0].refreshToken, "RT");
  assert.equal(S.google.clientSecret, "SECRET");
});

test("forImport: lấy dữ liệu từ file, giữ tài khoản Google và cài đặt máy đang dùng", () => {
  const current = withGoogle();
  current.device = { sound: "melody", volume: 1 };
  current.gEvents = [{ id: "a@x.com|e1" }];
  const file = v1(); // bản cũ, chưa chuyển đổi, có cài đặt âm thanh của máy khác
  file.tasks.push({ id: "t3", title: "C" });
  file.google = { accounts: [{ email: "khac@x.com" }], clientSecret: "OTHER" };
  const d = C.forImport(current, file);
  assert.equal(d.schemaVersion, C.SCHEMA_VERSION);
  assert.equal(d.tasks.length, 3);
  assert.equal(d.google.accounts[0].refreshToken, "RT");
  assert.equal(d.google.clientSecret, "SECRET");
  assert.deepEqual(d.gEvents, [{ id: "a@x.com|e1" }]);
  assert.deepEqual(d.device, { sound: "melody", volume: 1 });
  assert.equal(d.settings.sound, undefined);
  assert.equal(d.settings.theme, "dark");
  // sửa dữ liệu mới không ảnh hưởng dữ liệu cũ
  d.google.accounts[0].email = "z";
  assert.equal(current.google.accounts[0].email, "a@x.com");
});

test("forImport: file sai định dạng hoặc từ bản mới hơn thì báo lỗi", () => {
  assert.throws(() => C.forImport({}, { foo: 1 }), /định dạng/);
  assert.throws(() => C.forImport({}, null), /định dạng/);
  assert.throws(() => C.forImport({}, { tasks: [], notes: [], schemaVersion: 99 }), /mới hơn/);
});

// ---------- Thu chi ----------

test("migrate 2 → 3: nhóm thu chi có id, khoản trỏ bằng catId, tách Thu/Chi", () => {
  const d = v1();
  d.money.push({ id: "m2", type: "in", amount: 1e6, cat: "Khác", date: "2026-12-01" }, { id: "m3", type: "out", amount: 5, cat: "Cà phê", date: "2026-12-02" });
  const { data } = C.migrate(d);
  const cat = id => data.moneyCats.find(c => c.id === id);
  assert.equal(data.money.length, 3);
  assert.ok(data.money.every(x => x.catId && x.cat === undefined));
  assert.deepEqual(data.money.map(x => [cat(x.catId).type, cat(x.catId).name]), [["out", "Ăn uống"], ["in", "Khác"], ["out", "Cà phê"]]);
  for (const t of ["in", "out"]) for (const n of C.DEFAULT_MONEY_CATS[t]) assert.ok(C.moneyCat(data, t, n, false), n);
  assert.equal(new Set(data.moneyCats.map(c => c.id)).size, data.moneyCats.length);
  // cố định giữa hai máy
  const again = C.migrate(Object.assign(v1(), { money: d.money.map(x => ({ ...x })) }));
  assert.ok(again.data.money.length >= 1);
  assert.deepEqual(C.migrate(v1()).data.moneyCats.map(c => c.id), C.migrate(v1()).data.moneyCats.map(c => c.id));
});

test("đổi tên và xoá nhóm: khoản đã ghi không mất, nhóm dự phòng không xoá được", () => {
  const S = C.migrate(v1()).data;
  const an = C.moneyCat(S, "out", "Ăn uống");
  assert.equal(C.renameMoneyCat(S, an.id, "  Ăn ngoài ", 5), "");
  assert.equal(an.name, "Ăn ngoài");
  assert.equal(S.money[0].catId, an.id);
  assert.match(C.renameMoneyCat(S, an.id, "đi lại"), /Đã có/);
  assert.match(C.renameMoneyCat(S, an.id, ""), /trống/);
  const khac = C.moneyCat(S, "out", "Khác");
  assert.match(C.renameMoneyCat(S, khac.id, "Linh tinh"), /Không đổi tên/);
  assert.equal(C.removeMoneyCat(S, khac.id), null);

  const r = C.removeMoneyCat(S, an.id, 9);
  assert.deepEqual(r.moved, ["m1"]);
  assert.equal(S.money.length, 1);
  assert.equal(S.money[0].catId, khac.id);
  assert.equal(S.money[0].updatedAt, 9);
  assert.ok(!S.moneyCats.some(c => c.id === an.id));
  assert.deepEqual(S.removed.moneyCats, [{ id: an.id, deletedAt: 9 }]);
  // tạo lại nhóm cùng tên gốc: id mới, không trùng id đã xoá trong sổ
  const again = C.moneyCat(S, "out", "Ăn uống", true);
  assert.ok(again && again.id && again.id !== an.id);
});

test("parseCSV: dấu phẩy, chấm phẩy, tab, ngoặc kép, xuống dòng trong ô, BOM", () => {
  assert.deepEqual(C.parseCSV('﻿a,b\r\n"x, y","he said ""hi"""\r\n').rows, [["a", "b"], ["x, y", 'he said "hi"']]);
  const semi = C.parseCSV('Ngày;Số tiền;Ghi chú\n15/12/2026;45,5k;"dòng 1\ndòng 2"\n\n');
  assert.equal(semi.sep, ";");
  assert.deepEqual(semi.rows, [["Ngày", "Số tiền", "Ghi chú"], ["15/12/2026", "45,5k", "dòng 1\ndòng 2"]]);
  assert.equal(C.parseCSV("a\tb\n1\t2").sep, "\t");
  assert.deepEqual(C.parseCSV("").rows, []);
});

test("toCSV: có BOM, thoát đúng dấu phẩy, ngoặc kép, xuống dòng; đọc lại ra như cũ", () => {
  const rows = [["Ngày", "Ghi chú"], ["15/12/2026", 'phở, "bò"\nthêm trứng'], ["16/12/2026", " cách đầu"]];
  const text = C.toCSV(rows);
  assert.ok(text.startsWith("﻿"));
  assert.deepEqual(C.parseCSV(text).rows, rows);
});

test("parseDate", () => {
  assert.equal(C.parseDate("15/12/2026"), "2026-12-15");
  assert.equal(C.parseDate("5/1/2026"), "2026-01-05");
  assert.equal(C.parseDate("2026-12-15"), "2026-12-15");
  assert.equal(C.parseDate("15-12-2026"), "2026-12-15");
  assert.equal(C.parseDate("15.12.2026 08:30"), "2026-12-15");
  for (const bad of ["31/02/2026", "2026/12/15", "12/2026", "", "abc", "32/1/2026"]) assert.equal(C.parseDate(bad), null, bad);
});

test("previewMoneyCSV: dòng hợp lệ, dòng lỗi kèm lý do, dòng nghi trùng, nhóm mới", () => {
  const S = C.migrate(v1()).data; // có sẵn: 15/12/2026 Chi 45.000 Ăn uống, ghi chú rỗng
  const csv = [
    "Ghi chú;Số tiền;Ngày;Loại;Nhóm",
    ";45.000;15/12/2026;Chi;Ăn uống",           // trùng với khoản có sẵn
    "Lương;15000000;2026-12-01;Thu;Lương",
    "Cà phê;45k;16/12/2026;chi;Cafe",           // nhóm mới
    "x;abc;16/12/2026;Chi;",                     // số tiền sai
    "y;10000;31/02/2026;Chi;",                   // ngày sai
    "z;10000;16/12/2026;Vay;",                   // loại sai
    "Hoàn tiền;+20000;17/12/2026;;",             // không có loại, dấu + → Thu, nhóm trống → dự phòng
  ].join("\n");
  const p = C.previewMoneyCSV(S, csv);
  assert.equal(p.header, true);
  assert.deepEqual(p.rows.map(r => r.line), [2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(p.rows.map(r => r.error ? "err" : r.dup ? "dup" : "ok"), ["dup", "ok", "ok", "err", "err", "err", "ok"]);
  assert.match(p.rows[3].error, /Số tiền/);
  assert.match(p.rows[4].error, /Ngày/);
  assert.match(p.rows[5].error, /Loại/);
  assert.deepEqual(p.rows[1].item, { date: "2026-12-01", type: "in", amount: 15e6, catName: "Lương", note: "Lương" });
  assert.deepEqual(p.rows[6].item, { date: "2026-12-17", type: "in", amount: 20000, catName: "Thu nhập khác", note: "Hoàn tiền" });
  assert.deepEqual(p.newCats, [{ type: "out", name: "Cafe" }]);
  assert.equal(S.money.length, 1); // xem trước không sửa dữ liệu
});

test("previewMoneyCSV: không có dòng tiêu đề thì dùng thứ tự mặc định", () => {
  const p = C.previewMoneyCSV({ money: [] }, "15/12/2026,Chi,45000,Ăn uống,phở");
  assert.equal(p.header, false);
  assert.deepEqual(p.rows[0].item, { date: "2026-12-15", type: "out", amount: 45000, catName: "Ăn uống", note: "phở" });
});

test("xuất rồi nhập vào sổ trống: khớp số khoản và tổng tiền; hoàn tác cả lần nhập", () => {
  const S = C.migrate(v1()).data;
  C.applyMoneyImport(S, [
    { date: "2026-12-01", type: "in", amount: 15e6, catName: "Lương", note: "Lương, tháng 12" },
    { date: "2026-12-02", type: "out", amount: 1500000, catName: "Nhà ở & hoá đơn", note: 'Tiền "nhà"\ntháng 12' },
    { date: "2026-12-02", type: "out", amount: 45500, catName: "Cafe mới", note: "" },
  ], "imp1", 100);
  const csv = C.toCSV(C.moneyCSVRows(S, S.money));
  const empty = C.migrate({ tasks: [], notes: [] }).data;
  const p = C.previewMoneyCSV(empty, csv);
  assert.ok(p.rows.every(r => r.item && !r.dup));
  const made = C.applyMoneyImport(empty, p.rows.map(r => r.item), "imp2", 200);
  const sum = (X, t) => X.money.filter(x => x.type === t).reduce((a, x) => a + x.amount, 0);
  assert.equal(empty.money.length, S.money.length);
  assert.equal(sum(empty, "in"), sum(S, "in"));
  assert.equal(sum(empty, "out"), sum(S, "out"));
  assert.ok(C.moneyCat(empty, "out", "Cafe mới"));
  assert.ok(made.every(x => x.importId === "imp2"));
  // nhập lại cùng file: tất cả là nghi trùng
  assert.ok(C.previewMoneyCSV(empty, csv).rows.every(r => r.dup));
  assert.equal(C.undoMoneyImport(empty, "imp2", 300), 4);
  assert.equal(empty.money.length, 0);
  assert.equal(empty.removed.money.length, 4);
});

// ---------- Màu nền ----------
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("màu nền: 12 màu, mặc định Thổ dùng màu gốc trong CSS", () => {
  assert.equal(C.BG_PRESETS.length, 13);
  assert.equal(new Set(C.BG_PRESETS.map(p => p[0])).size, 13);
  assert.equal(C.bgVars(undefined, false), null);
  assert.equal(C.bgVars("co", true), null);
  assert.equal(C.bgVars("khong-co", false), null);
  assert.equal(C.bgVars("#12345", false), null);
  assert.equal(C.bgBase("bien"), "#4f86b5");
  assert.equal(C.bgBase("#ABCDEF"), "#abcdef");
});

test("màu nền: mọi màu (kể cả màu tự chọn rất đậm/nhạt) vẫn đủ tương phản với chữ", () => {
  const INK_LIGHT = "#3a2f26", INK3_LIGHT = "#a09284", INK_DARK = "#ece3d8";
  const all = [...C.BG_PRESETS.map(p => p[0]).filter(k => k !== "co"), "#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#ffff00"];
  for (const bg of all) {
    const L = C.bgVars(bg, false), D = C.bgVars(bg, true);
    for (const v of [...Object.values(L), ...Object.values(D)]) assert.match(v, /^#[0-9a-f]{6}$/, bg);
    assert.ok(contrast(L["--bg"], INK_LIGHT) >= 7, `${bg} sáng: ${contrast(L["--bg"], INK_LIGHT)}`);
    assert.ok(contrast(L["--bg"], INK3_LIGHT) >= 2.5, `${bg} sáng, chữ phụ`);
    assert.ok(contrast(D["--bg"], INK_DARK) >= 7, `${bg} tối: ${contrast(D["--bg"], INK_DARK)}`);
  }
});

test("hexToHsl / hslToHex đi hai chiều", () => {
  for (const hex of ["#c8a27a", "#4f86b5", "#000000", "#ffffff", "#808080", "#ff0000"]) assert.equal(C.hslToHex(...C.hexToHsl(hex)), hex);
});

// ---------- Học tập ----------
// 2026-12-14 là Thứ Hai
const mkCourse = (id, priority, n, extra = {}) => ({
  course: { id, title: id, priority, createdAt: 0, ...extra },
  quests: [{ id: id + "-q", courseId: id, order: 0 }],
  sessions: [...Array(n)].map((_, i) => ({ id: `${id}${i + 1}`, courseId: id, questId: id + "-q", order: i })),
});
const study = (parts, opts = {}) => C.scheduleStudy({
  courses: parts.map(p => p.course), quests: parts.flatMap(p => p.quests), sessions: parts.flatMap(p => p.sessions),
  study: { days: [1, 3, 5], perDay: 1, time: "20:00", minutes: 50, ...opts }, today: "2026-12-14",
});

test("scheduleStudy: xếp vào các thứ đã chọn, 2 môn xen kẽ, ưu tiên cao trước, môn thứ 3 chờ", () => {
  const A = mkCourse("A", 1, 3), B = mkCourse("B", 2, 2), Cc = mkCourse("C", 3, 2);
  const r = study([Cc, B, A]);
  assert.deepEqual(r.state, { A: "active", B: "active", C: "waiting" });
  // T2 14, T4 16, T6 18, T2 21, T4 23 ...
  assert.deepEqual([r.dates.A1, r.dates.B1, r.dates.A2, r.dates.B2, r.dates.A3], ["2026-12-14", "2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23"]);
  // B xong → C vào học
  assert.deepEqual([r.dates.C1, r.dates.C2], ["2026-12-25", "2026-12-28"]);
  assert.equal(r.times.A1, "20:00");
});

test("scheduleStudy: nhiều buổi một ngày, giờ nối tiếp nhau", () => {
  const r = study([mkCourse("A", 1, 3)], { perDay: 2 });
  assert.deepEqual([r.dates.A1, r.dates.A2, r.dates.A3], ["2026-12-14", "2026-12-14", "2026-12-16"]);
  assert.deepEqual([r.times.A1, r.times.A2], ["20:00", "21:00"]);
});

test("scheduleStudy: buổi lỡ được xếp lại từ hôm nay, kéo các buổi sau theo", () => {
  const A = mkCourse("A", 1, 3);
  A.sessions[0].date = "2026-12-11"; // lỡ, chưa xong
  const r = study([A]);
  assert.deepEqual([r.dates.A1, r.dates.A2, r.dates.A3], ["2026-12-14", "2026-12-16", "2026-12-18"]);
});

test("scheduleStudy: buổi đã xong và buổi tự dời giữ ngày, chiếm chỗ; buổi chưa xếp lịch và môn tạm dừng không xếp", () => {
  const A = mkCourse("A", 1, 4), B = mkCourse("B", 2, 1, { paused: true });
  A.sessions[0].done = true; A.sessions[0].date = "2026-12-14";   // học xong hôm nay → hôm nay hết chỗ
  A.sessions[1].pin = "2026-12-16"; A.sessions[1].pinTime = "07:00"; // tự dời
  A.sessions[2].hold = true;                                       // bị xoá khỏi lịch
  const r = study([A, B]);
  assert.equal(r.dates.A1, "2026-12-14");
  assert.equal(r.dates.A2, "2026-12-16");
  assert.equal(r.times.A2, "07:00");
  assert.equal(r.dates.A3, null);
  assert.equal(r.dates.A4, "2026-12-18"); // 14 đã có buổi xong, 16 đã có buổi tự dời
  assert.equal(r.dates.B1, null);
  assert.equal(r.state.B, "paused");
});

test("scheduleStudy: buổi tự dời về ngày đã qua thì xếp lại như buổi thường", () => {
  const A = mkCourse("A", 1, 1);
  A.sessions[0].pin = "2026-12-01";
  assert.equal(study([A]).dates.A1, "2026-12-14");
});

test("scheduleStudy: chưa chọn ngày học thì không xếp; môn rỗng và môn xong", () => {
  const A = mkCourse("A", 1, 2), E = mkCourse("E", 1, 0), D = mkCourse("D", 1, 1);
  D.sessions[0].done = true; D.sessions[0].date = "2026-12-01";
  const r = study([A, E, D], { days: [] });
  assert.deepEqual([r.dates.A1, r.dates.A2], [null, null]);
  assert.equal(r.state.E, "empty");
  assert.equal(r.state.D, "done");
  assert.equal(r.dates.D1, "2026-12-01");
});

test("scheduleStudy: thứ tự buổi theo thứ tự nhiệm vụ rồi thứ tự buổi", () => {
  const p = { course: { id: "A", priority: 1 }, quests: [{ id: "q2", courseId: "A", order: 1 }, { id: "q1", courseId: "A", order: 0 }],
    sessions: [{ id: "x", courseId: "A", questId: "q2", order: 0 }, { id: "y", courseId: "A", questId: "q1", order: 1 }, { id: "z", courseId: "A", questId: "q1", order: 0 }] };
  const r = study([p]);
  assert.deepEqual(["z", "y", "x"].map(id => r.dates[id]), ["2026-12-14", "2026-12-16", "2026-12-18"]);
});

test("parseOutline: nhiệm vụ và buổi học", () => {
  const text = "1. Prompt cơ bản\n- Đọc tài liệu\n  - Làm bài tập\n\nTool use\n   Gọi API\n* Viết agent nhỏ\nDự án RAG";
  assert.deepEqual(C.parseOutline(text), [
    { title: "Prompt cơ bản", sessions: ["Đọc tài liệu", "Làm bài tập"] },
    { title: "Tool use", sessions: ["Gọi API", "Viết agent nhỏ"] },
    { title: "Dự án RAG", sessions: ["Dự án RAG"] },
  ]);
  assert.deepEqual(C.parseOutline(""), []);
  assert.deepEqual(C.parseOutline("- lẻ loi"), [{ title: "lẻ loi", sessions: ["lẻ loi"] }]);
});

test("migrate → 4: có courses, quests, sessions", () => {
  const d = C.migrate(v1()).data;
  assert.deepEqual([d.courses, d.quests, d.sessions], [[], [], []]);
  for (const k of ["courses", "quests", "sessions"]) assert.deepEqual(d.removed[k], []);
});

// ---------- Đồng bộ Drive: gộp dữ liệu ----------
const base = () => C.migrate({ tasks: [], notes: [], habits: [], goals: [], money: [], settings: { theme: "light" } }).data;
test("forDrive bỏ token, cài đặt máy, lịch Google đã tải và gDirty", () => {
  const S = base();
  Object.assign(S, { google: { accounts: [{ email: "a@x", refreshToken: "r" }] }, device: { sound: "x" }, notified: { a: 1 }, gEvents: [{ id: 1 }], gPostponed: {} });
  S.tasks.push({ id: "t1", title: "A", gDirty: true, gEventId: "e1", updatedAt: 1 });
  const d = C.forDrive(S, 99);
  for (const k of C.LOCAL_ONLY) assert.equal(d[k], undefined);
  assert.equal(d.tasks[0].gDirty, undefined);
  assert.equal(d.tasks[0].gEventId, "e1");
  assert.equal(d.savedAt, 99);
  assert.ok(!JSON.stringify(d).includes("refreshToken"));
});
test("mergeData: bản sửa sau thắng, mục mới hai bên đều giữ, bản thua nằm trong lost", () => {
  const A = base(), B = base();
  A.tasks.push({ id: "t1", title: "Cũ", updatedAt: 10 }, { id: "a", title: "Chỉ A", updatedAt: 5 });
  B.tasks.push({ id: "t1", title: "Mới", updatedAt: 20 }, { id: "b", title: "Chỉ B", updatedAt: 5 });
  const r = C.mergeData(A, C.forDrive(B));
  assert.deepEqual(r.data.tasks.map(t => t.id + ":" + t.title), ["t1:Mới", "a:Chỉ A", "b:Chỉ B"]);
  assert.equal(r.changed, true);
  assert.equal(r.lost.length, 1); assert.equal(r.lost[0].item.title, "Cũ");
  // gộp theo chiều ngược lại ra cùng kết quả
  const r2 = C.mergeData(B, C.forDrive(A));
  assert.deepEqual(r2.data.tasks.map(t => t.title).sort(), ["Chỉ A", "Chỉ B", "Mới"]);
  assert.equal(A.tasks[0].title, "Cũ", "không sửa tham số");
});
test("mergeData: mục đã xoá không sống lại; sửa sau khi xoá thì giữ", () => {
  const A = base(), B = base();
  A.notes.push({ id: "n1", title: "x", updatedAt: 10 }, { id: "n2", title: "y", updatedAt: 10 });
  B.notes.push({ id: "n2", title: "y sửa", updatedAt: 30 });
  B.removed.notes.push({ id: "n1", deletedAt: 20 }, { id: "n2", deletedAt: 25 });
  const r = C.mergeData(A, C.forDrive(B), { since: 15 });
  assert.deepEqual(r.data.notes.map(n => n.id), ["n2"]);
  assert.equal(r.data.notes[0].title, "y sửa");
  assert.deepEqual(r.data.removed.notes.map(t => t.id), ["n1"]);
  // máy A gộp lần nữa: không đổi gì
  assert.equal(C.mergeData(r.data, C.forDrive(B), { since: 15 }).changed, false);
});
test("mergeData: thói quen gộp theo từng ngày", () => {
  const A = base(), B = base();
  A.habits.push({ id: "h", name: "Nước", updatedAt: 1, log: { "2026-12-01": true, "2026-12-02": true }, logAt: { "2026-12-01": 5, "2026-12-02": 5 } });
  B.habits.push({ id: "h", name: "Uống nước", updatedAt: 2, log: { "2026-12-03": true }, logAt: { "2026-12-02": 9, "2026-12-03": 9 } }); // B bỏ tick ngày 2 sau
  const h = C.mergeData(A, C.forDrive(B)).data.habits[0];
  assert.equal(h.name, "Uống nước");
  assert.deepEqual(Object.keys(h.log).sort(), ["2026-12-01", "2026-12-03"]);
});
test("mergeData: ghi chú sửa ở cả hai máy thì giữ bản bị ghi đè", () => {
  const A = base(), B = base();
  A.notes.push({ id: "n", title: "Kế hoạch", body: "bản A", updatedAt: 110 });
  B.notes.push({ id: "n", title: "Kế hoạch", body: "bản B", updatedAt: 120 });
  const r = C.mergeData(A, C.forDrive(B), { since: 100 });
  assert.equal(r.conflicts, 1);
  assert.equal(r.data.notes.find(n => n.id === "n").body, "bản B");
  const copy = r.data.notes.find(n => n.id !== "n");
  assert.equal(copy.body, "bản A"); assert.match(copy.title, /bản bị ghi đè/);
  // máy B gộp bản của A: tạo cùng một bản sao (cùng id), không nhân đôi
  const r2 = C.mergeData(B, C.forDrive(A), { since: 100 });
  assert.equal(r2.data.notes.find(n => n.id !== "n").id, copy.id);
  // sửa trước lần đồng bộ trước: chỉ bản sau thắng, không tạo bản sao
  assert.equal(C.mergeData(A, C.forDrive(B), { since: 115 }).conflicts, 0);
});
test("mergeData: giữ liên kết Google và trạng thái chờ đẩy của máy này", () => {
  const A = base(), B = base();
  A.tasks.push({ id: "t", title: "Họp", updatedAt: 10, gEventId: "e1", gEmail: "a@x", gDirty: true });
  B.tasks.push({ id: "t", title: "Họp nhóm", updatedAt: 20 });
  const t = C.mergeData(A, C.forDrive(B)).data.tasks[0];
  assert.equal(t.title, "Họp nhóm"); assert.equal(t.gEventId, "e1");
  const A2 = base(); A2.tasks.push({ id: "t", title: "Họp", updatedAt: 10 });
  const B2 = base(); B2.tasks.push({ id: "t", title: "Họp", updatedAt: 10, gEventId: "e9" });
  const r = C.mergeData(A2, C.forDrive(B2));
  assert.equal(r.data.tasks[0].gEventId, "e9"); assert.equal(r.lost.length, 0);
});
test("mergeData: phiên Pomodoro hợp lại, cài đặt theo bản đổi sau, dữ liệu bản mới hơn thì không gộp", () => {
  const A = base(), B = base();
  A.focus.sessions.push({ id: "f1", minutes: 25 }); B.focus.sessions.push({ id: "f1", minutes: 25 }, { id: "f2", minutes: 25 });
  A.settingsAt = 5; B.settingsAt = 9; B.settings = { theme: "dark" };
  const r = C.mergeData(A, C.forDrive(B));
  assert.equal(r.data.focus.sessions.length, 2);
  assert.equal(r.data.settings.theme, "dark");
  assert.equal(C.mergeData(A, Object.assign(C.forDrive(B), { schemaVersion: C.SCHEMA_VERSION + 1 })).newer, true);
});
test("gEventIdFor: chỉ dùng ký tự Google nhận, cố định theo id việc", () => {
  const id = C.gEventIdFor("ab-xyz_9");
  assert.match(id, /^[a-v0-9]{5,1024}$/);
  assert.equal(id, C.gEventIdFor("ab-xyz_9"));
  assert.notEqual(id, C.gEventIdFor("ab-xyz_8"));
});

// ---------- AI ----------
test("aiTaskPrompt có ngày giờ hiện tại, múi giờ và câu người dùng", () => {
  const p = C.aiTaskPrompt("mai 3h chiều họp nhóm", new Date(2026, 11, 15, 9, 5), "Asia/Ho_Chi_Minh");
  assert.match(p, /Thứ ba 2026-12-15 09:05/);
  assert.match(p, /Asia\/Ho_Chi_Minh/);
  assert.match(p, /Thứ sáu 2026-12-18/);
  assert.match(p, /mai 3h chiều họp nhóm$/);
});
test("validateAiTasks: chuẩn hoá, bỏ mục hỏng, không ném lỗi", () => {
  const r = C.validateAiTasks({ tasks: [
    { title: "Họp nhóm", date: "2026-12-16", time: "15:00", endTime: "16:00", cat: "work", star: true, repeat: "none", note: "" },
    { title: "Chạy bộ", date: "", time: "6:30", repeat: "daily", cat: "sport" },
    { title: "", date: "2026-12-16" },
    { title: "Nộp báo cáo", date: "31/12/2026", time: "25:00", endTime: "10:00", repeat: "yearly", star: "yes" },
  ] }, "2026-12-15");
  assert.equal(r.dropped, 1);
  assert.deepEqual(r.tasks[0], { title: "Họp nhóm", date: "2026-12-16", time: "15:00", endTime: "16:00", cat: "work", star: true, repeat: "none", note: "" });
  assert.deepEqual([r.tasks[1].date, r.tasks[1].time, r.tasks[1].cat, r.tasks[1].repeat], ["2026-12-15", "06:30", "work", "daily"]);
  assert.deepEqual([r.tasks[2].date, r.tasks[2].time, r.tasks[2].endTime, r.tasks[2].repeat, r.tasks[2].star], ["2026-12-31", "", "", "none", false]);
  assert.deepEqual(C.validateAiTasks("không phải json", "2026-12-15"), { tasks: [], dropped: 0 });
  assert.equal(C.validateAiTasks('```json\n{"tasks":[{"title":"A"}]}\n```', "2026-12-15").tasks.length, 1);
  assert.equal(C.validateAiTasks(null, "2026-12-15").tasks.length, 0);
});
test("aiCourseToOutline: ra đúng dạng parseOutline đọc được", () => {
  const text = C.aiCourseToOutline({ quests: [{ title: "Ngữ pháp", sessions: ["Đọc thì hiện tại", "- Làm bài tập"] }, { title: "Nghe", sessions: [] }, { title: "" }] });
  assert.equal(text, "Ngữ pháp\n- Đọc thì hiện tại\n- Làm bài tập\nNghe");
  assert.deepEqual(C.parseOutline(text).map(q => q.sessions.length), [2, 1]);
});
test("aiErrorText: lỗi thường gặp", () => {
  assert.match(C.aiErrorText(0), /mạng/);
  assert.match(C.aiErrorText(429, "Resource has been exhausted (e.g. check quota)."), /Hết lượt/);
  assert.match(C.aiErrorText(429, "rate"), /quá nhanh/);
  assert.match(C.aiErrorText(400, "API key not valid. Please pass a valid API key."), /Key Gemini không đúng/);
});
test("aiServerErrorText: lỗi của máy chủ AI dùng chung", () => {
  assert.match(C.aiServerErrorText(0), /mạng/);
  assert.match(C.aiServerErrorText(401, "auth"), /đăng nhập lại/);
  assert.match(C.aiServerErrorText(429, "user_quota"), /hết lượt AI miễn phí hôm nay/);
  assert.match(C.aiServerErrorText(429, "app_quota"), /cả app/);
  assert.match(C.aiServerErrorText(429, "rate"), /quá nhanh/);
  assert.match(C.aiServerErrorText(503, "not_configured"), /key Gemini riêng/);
});

test("sự kiện Google thành việc: chỉ sự kiện sửa được và gọn trong một ngày", () => {
  const ev = { updated: "2026-12-01T00:00:00Z" };
  const e = { canEdit: true, allDay: true, date: "2026-12-17", endDate: "2026-12-18", time: "", endTime: "", evId: "abc", email: "a@b.c", calId: "c", title: "Phơi quần áo", note: "", done: false };
  assert.ok(C.eventImportable(e, ev));
  assert.ok(!C.eventImportable({ ...e, canEdit: false }, ev));
  assert.ok(!C.eventImportable({ ...e, endDate: "2026-12-20" }, ev));
  assert.ok(!C.eventImportable(e, { ...ev, eventType: "birthday" }));
  const t = C.importedTask(e, ev, "2026-12-17");
  assert.equal(t.kind, "event");
  assert.equal(t.id, "gi-abc");
  assert.equal(t.gEventId, "abc");
  assert.equal(t.gDirty, false);
  assert.equal(t.updatedAt, Date.parse(ev.updated));
});

test("Google Tasks: chỉ việc tạo ngoài Lịch tháng, không lặp; nội dung đi về hai chiều", () => {
  const t = { kind: "task", repeat: "none", title: "Phơi quần áo", note: "", date: "2026-12-17", time: "08:00", done: false };
  assert.ok(C.wantsGTask(t));
  assert.ok(!C.wantsGTask({ ...t, kind: "event" }));
  assert.ok(!C.wantsGTask({ ...t, kind: undefined }));
  assert.ok(!C.wantsGTask({ ...t, repeat: "daily" }));
  assert.equal(C.gTaskBody(t).due, "2026-12-17T00:00:00.000Z");
  assert.ok(C.applyGTask({ title: "Phơi quần áo", status: "completed", due: "2026-12-18T00:00:00.000Z", updated: "2026-12-18T01:00:00Z" }, t));
  assert.equal(t.done, true);
  assert.equal(t.date, "2026-12-18");
  assert.equal(t.time, "08:00");
});

test("chỉ đồng bộ lịch học: nhận đúng việc học", () => {
  for (const s of ["📚 Ôn phỏng vấn Java: Redis và Kafka", "[Học AI] Prompting 101", "[Tìm việc] Ôn phỏng vấn buổi sáng", "Học tiếng Anh", "tự học Kafka", "Tổng ôn"]) assert.ok(C.isStudyTitle(s), s);
  for (const s of ["Cắt tóc", "Đi gói quà", "Đặt xe về quê", "🚌 Xe Hà Nội → Thanh Hóa", "Họp nhóm", "Đóng học phí", "[Tìm việc] Cập nhật CV", "[Tìm việc] Gửi CV, nhắn hỏi lại", ""]) assert.ok(!C.isStudyTitle(s), s);
  assert.ok(C.isStudyTask({ title: "Đọc sách", cat: "study" }));
  assert.ok(C.isStudyTask({ title: "x", cat: "work", sessionId: "s1" }));
  assert.ok(!C.isStudyTask({ title: "Giặt quần áo", cat: "life" }));
});
