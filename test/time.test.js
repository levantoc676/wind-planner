const test = require("node:test");
const assert = require("node:assert");
const { parseTime, splitTime } = require("../src/core.js");

test("parseTime: gõ số và các kiểu viết giờ", () => {
  const ok = { "0": "00:00", "00": "00:00", "0000": "00:00", "24": "00:00", "0h": "00:00", "00h": "00:00", "9": "09:00", "15": "15:00", "930": "09:30", "0930": "09:30", "2359": "23:59",
    "9:30": "09:30", "9.30": "09:30", "9 30": "09:30", "9h": "09:00", "9h30": "09:30", "9g05": "09:05", "9 giờ 30 phút": "09:30", "9h rưỡi": "09:30", "9 rưỡi": "09:30", "9:3": "09:30",
    "3h chiều": "15:00", "3 chiều": "15:00", "12h đêm": "00:00", "12h trưa": "12:00", "1h trưa": "13:00", "8h tối": "20:00", "7h sáng": "07:00", "11h đêm": "23:00", "3pm": "15:00", "12am": "00:00", "15h chiều": "15:00", "  ": "" };
  for (const [k, v] of Object.entries(ok)) assert.equal(parseTime(k), v, k);
  for (const k of ["25", "99", "960", "2460", "abc", "9h75", "12345", "-1", "9:30:10"]) assert.equal(parseTime(k), null, k);
});

test("splitTime: giờ ở đầu tên việc", () => {
  assert.deepEqual(splitTime("15h họp nhóm"), { time: "15:00", endTime: "", title: "họp nhóm" });
  assert.deepEqual(splitTime("9h30-11h học Java"), { time: "09:30", endTime: "11:00", title: "học Java" });
  assert.deepEqual(splitTime("3h chiều đón con"), { time: "15:00", endTime: "", title: "đón con" });
  assert.deepEqual(splitTime("0h đếm ngược"), { time: "00:00", endTime: "", title: "đếm ngược" });
  for (const t of ["3 quyển sách", "Họp 15h", "2026 mục tiêu", "15h", "30h luyện nghe", "9hoa"]) assert.deepEqual(splitTime(t), { time: "", endTime: "", title: t });
});
