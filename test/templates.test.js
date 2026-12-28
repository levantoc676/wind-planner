const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../src/core.js");
const list = require("../src/templates.js");

test("môn học mẫu: id không trùng, danh sách đọc được, nhiệm vụ nào cũng có buổi học", () => {
  assert.equal(new Set(list.map(t => t.id)).size, list.length);
  for (const t of list) {
    assert.ok(t.name && t.title && [1, 2, 3].includes(t.priority));
    const quests = C.parseOutline(t.outline);
    assert.ok(quests.length && quests.every(q => q.title && q.sessions.length));
  }
});

test("mẫu AIE: 44 nhiệm vụ, 146 buổi học", () => {
  const quests = C.parseOutline(list.find(t => t.id === "aie").outline);
  assert.equal(quests.length, 44);
  assert.equal(quests.reduce((n, q) => n + q.sessions.length, 0), 146);
});
