// Lịch học chung với wind-interview: chạy hai bên thật, trao đổi qua một folder giả
const test = require("node:test");
const assert = require("node:assert");
const Core = require("../src/core.js");

const file = topics => JSON.stringify({ app: "wind-interview", loai: "lich-hoc", v: 1, ten: "Ôn phỏng vấn Java", topics });
const T = (k, date, n, total, p = 0, name = k) => ({ k, date, name, n, total, p });
const empty = () => ({ courses: [], quests: [], sessions: [], removed: { courses: [], quests: [], sessions: [] } });
const apply = (S, topics, now) => Core.applyInterview(S, Core.parseInterview(file(topics)), now);
const sess = (S, k) => S.sessions.find(s => s.id === "iv-s-" + k);

test("file sai định dạng thì bỏ qua", () => {
  for (const x of ["", "{", "{}", file([]), file([{ k: "../x", date: "2026-12-18", name: "a", total: 1 }])]) assert.equal(Core.parseInterview(x), null);
});

test("tạo buổi học theo ngày gốc, chạy lại không đổi gì", () => {
  const S = empty(), l = [T("java8", "2026-12-19", 3, 3), T("conc", "2026-12-19", 1, 4)];
  assert.equal(apply(S, l, 100).changed, true);
  assert.equal(S.courses.length, 1); assert.equal(S.quests.length, 1);
  assert.equal(sess(S, "java8").done, true); assert.equal(sess(S, "conc").done, false);
  assert.deepEqual(apply(S, l, 200), { changed: false, ticks: {} });
});

test("buổi lỡ giữ ngày gốc, giờ theo thứ tự trong ngày", () => {
  const S = empty();
  apply(S, [T("a", "2026-12-19", 0, 1), T("b", "2026-12-19", 0, 1), T("star", "2026-12-26", 0, 1, 0, "Sáng: kể dự án")], 1);
  const r = Core.scheduleStudy({ ...S, study: { days: [], time: "20:00", minutes: 50 }, today: "2026-12-24" });
  assert.equal(r.dates["iv-s-a"], "2026-12-19"); assert.equal(r.times["iv-s-a"], "20:00");
  assert.equal(r.times["iv-s-b"], "21:00"); assert.equal(r.times["iv-s-star"], "08:00");
});

test("tick ở Wind: chờ wind-interview xử lý xong mới nhận trạng thái bên đó", () => {
  const S = empty(); apply(S, [T("a", "2026-12-24", 1, 3)], 1);
  sess(S, "a").done = true;
  assert.deepEqual(apply(S, [T("a", "2026-12-24", 1, 3)], 100).ticks, { a: { done: true, at: 100, prev: 0 } });
  apply(S, [T("a", "2026-12-24", 2, 3)], 110); // bên kia chưa đọc lệnh
  assert.equal(sess(S, "a").done, true);
  apply(S, [T("a", "2026-12-24", 2, 3, 100)], 120); // đã đọc lệnh, sau đó bỏ tick một câu
  assert.equal(sess(S, "a").done, false);
});

test("bỏ tick ở Wind gửi kèm giờ của lần tick trước", () => {
  const S = empty(); apply(S, [T("a", "2026-12-24", 0, 3)], 1);
  sess(S, "a").done = true; apply(S, [T("a", "2026-12-24", 0, 3)], 100);
  sess(S, "a").done = false;
  assert.deepEqual(apply(S, [T("a", "2026-12-24", 3, 3, 100)], 200).ticks.a, { done: false, at: 200, prev: 100 });
});

test("xoá môn ở Wind thì không tự tạo lại", () => {
  const S = empty(), l = [T("a", "2026-12-24", 0, 1)]; apply(S, l, 1);
  Core.removeItem(S, "courses", Core.IV_COURSE); S.sessions = []; S.quests = [];
  assert.equal(apply(S, l, 2).changed, false); assert.equal(S.sessions.length, 0);
});

test("dời lịch ở wind-interview: buổi sang ngày mới, giữ trạng thái, không còn ngày trống", () => {
  const S = empty(); apply(S, [T("a", "2026-12-18", 1, 1), T("b", "2026-12-19", 0, 1)], 1);
  apply(S, [T("a", "2026-12-24", 1, 1), T("b", "2027-01-01", 0, 1)], 2);
  assert.equal(sess(S, "b").fixed, "2027-01-01"); assert.equal(sess(S, "a").done, true);
  assert.deepEqual(S.quests.map(q => q.title), ["Ngày 24/12", "Ngày 01/01"]);
  assert.equal(apply(S, [T("a", "2026-12-24", 1, 1), T("b", "2027-01-01", 0, 1)], 3).changed, false);
});
