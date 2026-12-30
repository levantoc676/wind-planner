"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), D = __dirname + "/../src/lo-trinh/";
global.window = global.window || {}; require("../src/lo-trinh/hoc.js");
const { HOC_DOC, HOC_HOI, HOC_CHAY } = window;
test("bài học: BAI khớp file, câu hỏi và bài tập đúng dạng", () => {
  const h = fs.readFileSync(D + "trang.html", "utf8"), BAI = eval("(" + h.match(/const BAI=(\{.*?\});/)[1] + ")");
  const f = fs.readdirSync(D + "bai").filter(x => /^\d[a-z]\.md$/.test(x)).map(x => x.slice(0, -3)).sort();
  assert.deepEqual(Object.keys(BAI).sort(), f);
  const MP = [...fs.readFileSync(D + "hoc.js", "utf8").split("const MP = {")[1].split("// ----------")[0].matchAll(/^    "?([a-z-]+)"?: e =>/gm)].map(m => m[1]);
  for (const id of f) {
    const d = HOC_DOC(fs.readFileSync(D + "bai/" + id + ".md", "utf8"));
    assert.equal(d.buoc.at(-1).ten, "Kiểm tra", id);
    for (const b of d.buoc) for (const [, l, s] of b.md.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)) {
      const o = id + " · " + b.ten + " · " + s.slice(0, 60);
      if (l === "hoi") { const q = HOC_HOI(s); assert.ok(q.hoi, o); assert.equal(q.chon.filter(c => c.dung).length, 1, o); assert.ok(q.chon.length >= 3, o); assert.ok(!/^[+-] /m.test(q.hoi), o); }
      if (l === "chay") { const c = HOC_CHAY(s); if (c.kiem) assert.ok(c.goi && c.dap, o); }
      if (l === "mophong") assert.ok(MP.includes(s.split("\n")[0]), o);
    }
    assert.ok((d.buoc.at(-1).md.match(/^```hoi/gm) || []).length >= 6, id);
  }
});
