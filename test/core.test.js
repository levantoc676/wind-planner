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

test("migrate 1 → 2: giữ nguyên số mục, thêm trường mới", () => {
  const { data, from, to, changed } = C.migrate(v1());
  assert.deepEqual([from, to, changed], [1, 2, true]);
  assert.equal(data.schemaVersion, C.SCHEMA_VERSION);
  assert.deepEqual(C.KINDS.map(k => data[k].length), [2, 1, 1, 1, 1]);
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
  assert.deepEqual(data.removed, { tasks: [], notes: [], habits: [], goals: [], money: [] });
});

test("migrate: chạy lại trên dữ liệu đã mới thì không đổi gì", () => {
  const once = C.migrate(v1()).data;
  const snap = JSON.stringify(once);
  const r = C.migrate(once);
  assert.equal(r.changed, false);
  assert.equal(JSON.stringify(r.data), snap);
});

test("splitDevice: dọn cài đặt máy còn sót trong settings, không ghi đè giá trị đã có", () => {
  const d = { schemaVersion: 2, settings: { theme: "dark", autostartInit: true, volume: 0.2 }, device: { volume: 0.9 } };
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
