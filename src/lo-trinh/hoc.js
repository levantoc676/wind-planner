/* Bài học từng bước trong Lộ trình AIE. Nội dung ở bai/<id>.md, cách viết xem bai/CACH-VIET.md.
   trang.html gọi Hoc({ ten, xong, tiep }) một lần. */
window.HOC_DOC = md => { // tách file bài thành các bước, bỏ qua "## " nằm trong khối code
  const b = []; let trong = false, dau = [];
  for (const l of md.replace(/\r/g, "").split("\n")) {
    if (/^```/.test(l)) trong = !trong;
    if (!trong && /^## /.test(l)) b.push({ ten: l.slice(3).trim(), md: "" });
    else if (b.length) b[b.length - 1].md += l + "\n"; else dau.push(l);
  }
  return { dau: dau.join("\n").trim(), buoc: b };
};
window.HOC_HOI = s => { // "? câu hỏi", "+ đáp án đúng :: vì sao", "- đáp án sai :: vì sao"
  const o = { hoi: "", chon: [] };
  for (const l of s.split("\n").filter(x => x.trim())) {
    const m = l.match(/^([+-]) (.+?) :: (.+)$/);
    if (m) o.chon.push({ dung: m[1] === "+", chu: m[2], vi: m[3] }); else o.hoi += (o.hoi ? "\n" : "") + l.replace(/^\? /, "");
  }
  return o;
};
window.HOC_CHAY = s => { // code, rồi "--- kiểm", "--- gợi ý", "--- đáp án", "--- file ten.csv"
  const o = { code: "", kiem: "", goi: "", dap: "", file: {} }; let ghi = l => { o.code += l + "\n"; };
  for (const l of s.split("\n")) {
    const m = l.match(/^--- (kiểm|gợi ý|đáp án|file (\S+))$/);
    if (!m) { ghi(l); continue; }
    if (m[2]) { o.file[m[2]] = ""; ghi = x => { o.file[m[2]] += x + "\n"; }; }
    else { const k = { "kiểm": "kiem", "gợi ý": "goi", "đáp án": "dap" }[m[1]]; ghi = x => { o[k] += x + "\n"; }; }
  }
  for (const k of ["code", "kiem", "goi", "dap"]) o[k] = o[k].trim();
  return o;
};
window.Hoc = ctx => {
  "use strict";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chu = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
  const to = window.TO_MAU;
  const doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const luu = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bộ nhớ bị chặn */ } };
  const ngay = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const kho = doc("aie-hoc", {}), on = doc("aie-on", {}); // kho[bài] = { b: bước, dung: {câu}, code: {bài tập}, xong: {bài tập} }; on["1a:3"] = { ngay, lan }
  const giu = () => { luu("aie-hoc", kho); luu("aie-on", on); };
  const cua = id => { const k = kho[id] ||= {}; k.b ||= 0; k.dung ||= {}; k.code ||= {}; k.xong ||= {}; return k; };
  const tron = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Nạp bài ----------
  const bai = {};
  const nap = id => bai[id] ||= fetch("bai/" + id + ".md").then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).then(t => {
    const d = window.HOC_DOC(t); let h = 0, c = 0; d.hoi = [];
    d.buoc.forEach(b => { b.kt = b.ten === "Kiểm tra"; b.hoi = []; for (const m of b.md.matchAll(/^```(hoi|chay)\n([\s\S]*?)^```/gm)) if (m[1] === "hoi") { const q = window.HOC_HOI(m[2]); q.n = h++; d.hoi.push(q); b.hoi.push(q); } else (b.chay ||= []).push(c++); });
    return d;
  }).catch(e => { delete bai[id]; throw e; });

  // ---------- Python ----------
  let tho = null, san = null, so = 0;
  function moTho() {
    if (tho) return san;
    san = new Promise((ok, hong) => {
      try { tho = new Worker("py.js", { type: "module" }); } catch (e) { return hong(e); }
      tho.onmessage = e => { if (e.data.san) ok(tho); else if (e.data.hong) { tatTho(); hong(Error(e.data.hong)); } };
      tho.onerror = e => { tatTho(); hong(Error(e.message || "không tải được")); };
    });
    return san;
  }
  const tatTho = () => { if (tho) tho.terminate(); tho = san = null; };
  async function chayPy(goi) {
    const w = await moTho(), id = ++so;
    return new Promise(ok => {
      const het = setTimeout(() => { tatTho(); ok({ ra: "", loi: { loai: "QuaGio", chu: "", dong: null } }); }, 6000);
      w.addEventListener("message", function nghe(e) { if (e.data.id !== id) return; clearTimeout(het); w.removeEventListener("message", nghe); ok(e.data); });
      w.postMessage({ id, ...goi });
    });
  }
  const LOI = {
    QuaGio: "Chạy quá 6 giây nên đã dừng. Thường là vòng lặp không bao giờ kết thúc.",
    IndentationError: "Thụt dòng chưa đúng. Các dòng trong cùng một khối phải thụt bằng nhau, thường là 4 dấu cách.",
    SyntaxError: "Sai cú pháp. Hay gặp: thiếu dấu hai chấm cuối dòng `if`, `for`, `def`, hoặc thiếu ngoặc.",
    NameError: "Dùng tên chưa được tạo. Kiểm tra chính tả và chữ hoa, chữ thường.",
    KeyError: "Khóa này không có trong dict. Dùng `d.get(khoa, 0)` để có giá trị mặc định.",
    IndexError: "Vị trí nằm ngoài danh sách.",
    TypeError: "Sai kiểu dữ liệu, ví dụ cộng chữ với số.",
    ValueError: "Giá trị không đổi được, ví dụ `int(\"abc\")`.",
    AttributeError: "Đối tượng này không có thuộc tính hoặc hàm đó.",
    ZeroDivisionError: "Chia cho 0.",
    FileNotFoundError: "Không tìm thấy file. Kiểm tra lại tên.",
    ModuleNotFoundError: "Thư viện này không có sẵn trên web. Chạy trên máy của bạn."
  };
  function veChay(pre, s, id, n) {
    const o = window.HOC_CHAY(s), k = cua(id), e = document.createElement("div"); e.className = "h-chay";
    e.innerHTML = `<div class="h-cd"><b>${o.kiem ? "Bài tập" : "Chạy thử"}</b><span>${o.kiem && k.xong[n] ? "✓ Đã đúng" : "Sửa được code"}</span></div>
<div class="h-ed"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code Python"></textarea></div>
<div class="h-nt"><button class="chinh" data-a="chay">▶ Chạy</button>${o.goi ? '<button data-a="goi">Gợi ý</button>' : ""}${o.dap ? '<button data-a="dap">Xem đáp án</button>' : ""}<button data-a="lai">Viết lại từ đầu</button></div>
<div class="h-gy" hidden></div><div class="h-kq" aria-live="polite" hidden></div>`;
    pre.replaceWith(e);
    const t = e.querySelector("textarea"), kq = e.querySelector(".h-kq"), g = e.querySelector(".h-gy"), nut = e.querySelector(".chinh");
    const nen = e.querySelector(".h-ed pre"), cuon = () => { nen.scrollLeft = t.scrollLeft; nen.scrollTop = t.scrollTop; };
    const cao = () => { nen.innerHTML = to(t.value) + "\n "; t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; cuon(); };
    t.addEventListener("scroll", cuon);
    t.value = k.code[n] ?? o.code; setTimeout(cao); t.addEventListener("input", () => { k.code[n] = t.value; giu(); cao(); });
    t.addEventListener("keydown", v => {
      if (v.key === "Enter" && (v.ctrlKey || v.metaKey)) { v.preventDefault(); nut.click(); }
      else if (v.key === "Enter") { const d = t.value.slice(0, t.selectionStart).split("\n").pop(), th = d.match(/^ */)[0] + (/:\s*$/.test(d) ? "    " : ""); v.preventDefault(); document.execCommand("insertText", false, "\n" + th); }
      else if (v.key === "Tab" && !v.shiftKey) { v.preventDefault(); document.execCommand("insertText", false, "    "); }
    });
    e.addEventListener("click", async v => {
      const a = v.target.dataset.a; if (!a) return;
      if (a === "goi") { g.hidden = !g.hidden; g.innerHTML = chu(o.goi); }
      if (a === "dap") { g.hidden = false; g.innerHTML = `<pre><code>${to(o.dap)}</code></pre><button data-a="chep">Đưa vào ô code</button>`; }
      if (a === "chep") { t.value = k.code[n] = o.dap; giu(); cao(); g.hidden = true; }
      if (a === "lai") { t.value = o.code; delete k.code[n]; giu(); cao(); kq.hidden = true; }
      if (a !== "chay") return;
      nut.disabled = true; kq.hidden = false; kq.className = "h-kq"; kq.textContent = san ? "Đang chạy…" : "Đang tải Python, lần đầu mất vài giây…";
      try {
        const r = await chayPy({ code: t.value, kiem: o.kiem, file: o.file });
        let h = r.ra ? `<pre>${esc(r.ra)}</pre>` : r.loi ? "" : "<p>Chạy xong, không in gì.</p>";
        if (r.loi) h += `<p class="sai"><b>${r.loi.dong ? "Lỗi ở dòng " + r.loi.dong : "Lỗi"}.</b> ${chu(LOI[r.loi.loai] || "Python báo lỗi " + r.loi.loai + ".")}</p>${r.loi.chu ? `<p class="nho"><code>${esc(r.loi.loai + ": " + r.loi.chu)}</code></p>` : ""}`;
        else if (r.dat === false) h += `<p class="sai"><b>Chưa đúng.</b> ${chu(r.chu || "Xem lại yêu cầu.")}</p>`;
        else if (r.dat) { h += '<p class="dung"><b>✓ Đúng rồi.</b></p>'; k.xong[n] = 1; giu(); e.querySelector(".h-cd span").textContent = "✓ Đã đúng"; }
        kq.innerHTML = h;
      } catch { kq.innerHTML = '<p class="sai"><b>Chưa tải được Python.</b> Phần này cần mạng. Bạn vẫn học tiếp được, hoặc chạy code trên máy.</p>'; }
      nut.disabled = false;
    });
  }

  // ---------- Câu hỏi ----------
  function veHoi(q, xong, cho1Lan, so) {
    const e = document.createElement("div"); e.className = "h-hoi"; let sai = false;
    e.innerHTML = `<p class="h-ch">${so ? `<span>Câu ${so}</span> ` : ""}${chu(q.hoi)}</p><div class="h-lua">${tron(q.chon).map(c => `<button data-c="${q.chon.indexOf(c)}">${chu(c.chu)}</button>`).join("")}</div><div class="h-vi" aria-live="polite"></div>`;
    const vi = e.querySelector(".h-vi");
    e.dapAn = () => { const i = q.chon.findIndex(c => c.dung); e.querySelectorAll("button").forEach(b => { b.disabled = true; if (+b.dataset.c === i) b.className = "dung"; }); vi.innerHTML = `<p class="dung">✓ ${chu(q.chon[i].vi)}</p>`; };
    e.addEventListener("click", v => {
      const b = v.target.closest("button"); if (!b || b.disabled) return;
      const c = q.chon[+b.dataset.c];
      if (c.dung) { e.dapAn(); if (!cho1Lan || !sai) xong(!sai); return; }
      b.className = "sai"; b.disabled = true;
      if (cho1Lan) { const v1 = c.vi; e.dapAn(); b.className = "sai"; vi.innerHTML = `<p class="sai">✗ ${chu(v1)}</p>` + vi.innerHTML; sai = true; return xong(false); }
      sai = true; vi.innerHTML = `<p class="sai">✗ ${chu(c.vi)} Chọn lại nhé.</p>`;
    });
    return e;
  }
  const henOn = (id, n) => { on[id + ":" + n] = { ngay: ngay(1), lan: 0 }; giu(); };

  // ---------- Mô phỏng ----------
  const tien = x => (x < 0.01 ? x.toFixed(4) : x.toFixed(2)) + " USD", nghin = x => Math.round(x).toLocaleString("vi-VN");
  const softmax = (d, t) => { const m = Math.max(...d), e = d.map(x => Math.exp((x - m) / t)), s = e.reduce((a, b) => a + b); return e.map(x => x / s); };
  const boc = p => { let r = Math.random(); for (let i = 0; i < p.length; i++) if ((r -= p[i]) < 0) return i; return p.length - 1; };
  const thanh = (t, p, x = "") => `<div class="h-th ${x}"><span>${esc(t)}</span><em>${p < 0.001 ? "gần 0" : (p * 100).toFixed(p < 0.1 ? 1 : 0) + "%"}</em><i><b style="width:${Math.max(p * 100, 0.5)}%"></b></i></div>`;
  const MP = {
    token: e => {
      const C = [["Tiếng Anh", "How| much| is| this| invoice|?"], ["Tiếng Việt", "Ho|á| đơn| n|ày| bao| nhi|êu| ti|ền|?"], ["Số tiền", "1|.|250|.|000| đ|ồng"], ["Code", "for| x| in| ds|:\n|   | print|(|x|)"]]; let k = 0;
      const ve = () => { const p = C[k][1].split("|"); e.innerHTML = `<div class="h-chonj">${C.map((c, i) => `<button data-i="${i}" aria-pressed="${i === k}">${c[0]}</button>`).join("")}</div><p class="h-tk">${p.map(x => `<span>${esc(x).replace(/ /g, "·").replace(/\n/, "↵")}</span>`).join("")}</p><p><b>${p.length} token</b> cho ${p.join("").length} ký tự. Dấu · là khoảng trắng.</p>`; };
      e.onclick = v => { if (v.target.dataset.i) { k = +v.target.dataset.i; ve(); e.querySelectorAll("button")[k].focus(); } }; ve();
    },
    tien: e => {
      e.innerHTML = `<label>Chữ gửi vào: <b data-v></b> token<input type="range" min="200" max="20000" step="200" value="3000" data-a></label><label>Chữ model viết ra: <b data-r></b> token<input type="range" min="50" max="4000" step="50" value="500" data-b></label><label>Số lần gọi mỗi ngày: <b data-n></b><input type="range" min="1" max="2000" value="100" data-c></label><div data-kq aria-live="polite"></div>`;
      const g = s => e.querySelector(s), ve = () => { const a = +g("[data-a]").value, b = +g("[data-b]").value, n = +g("[data-c]").value, v = a * 2 / 1e6, r = b * 10 / 1e6; g("[data-v]").textContent = nghin(a); g("[data-r]").textContent = nghin(b); g("[data-n]").textContent = nghin(n);
        g("[data-kq]").innerHTML = `${thanh("Tiền chữ vào", v / (v + r))}${thanh("Tiền chữ ra", r / (v + r))}<p>Mỗi lần gọi: <b>${tien(v + r)}</b>. Một tháng: <b>${tien((v + r) * n * 30)}</b>.</p>`; };
      e.oninput = ve; ve();
    },
    doan: e => {
      const B = { 0: [["là", 3.2], ["có", 2], ["nổi tiếng", 1.1], ["hôm nay", .6]], 1: [["thủ đô", 3], ["thành phố", 2.4], ["nơi", 1.3], ["một", 1]], 2: [["của Việt Nam", 4], ["lâu đời", 1.4], ["nghìn năm tuổi", 1.2], ["đông đúc", .6]] };
      let cau = ["Hà Nội"], p, ds;
      const ve = m => { const x = cau.length; ds = B[x - 1]; p = ds && softmax(ds.map(d => d[1]), 1);
        e.innerHTML = `<p class="h-cau">${cau.map(esc).join(" ")}${ds ? ' <span class="tro">▁</span>' : "."}</p>${ds ? `<p class="nho">Khả năng của chữ tiếp theo:</p>${ds.map((d, i) => thanh(d[0], p[i])).join("")}` : "<p>Xong câu. Model chưa hề “nghĩ” trọn câu từ đầu, nó chỉ chọn từng chữ một.</p>"}<div class="h-nt">${ds ? '<button class="chinh" data-a="t">Viết chữ tiếp theo</button>' : ""}<button data-a="l">Làm lại</button></div>`; if (m) e.querySelector("button").focus(); };
      e.onclick = v => { const a = v.target.dataset.a; if (a === "t") cau.push(ds[boc(p)][0]); if (a === "l") cau = ["Hà Nội"]; if (a) ve(1); }; ve();
    },
    nhiet: e => {
      const D = [["phở", 3], ["bún chả", 2.4], ["bánh mì", 1.8], ["cơm tấm", 1.2], ["pizza", 0], ["đá cuội", -3]]; let ra = [];
      e.innerHTML = `<p class="h-cau">Trưa nay nên ăn <span class="tro">▁</span></p><label>Temperature: <b data-t></b><input type="range" min="0" max="20" value="10"></label><div data-b></div><div class="h-nt"><button class="chinh" data-a="5">Hỏi 5 lần</button></div><p data-kq aria-live="polite"></p>`;
      const i = e.querySelector("input"), P = () => { const t = i.value / 10; return t ? softmax(D.map(d => d[1]), t) : D.map((d, k) => +!k); };
      const ve = () => { e.querySelector("[data-t]").textContent = (i.value / 10).toLocaleString("vi-VN"); e.querySelector("[data-b]").innerHTML = P().map((x, k) => thanh(D[k][0], x)).join(""); e.querySelector("[data-kq]").innerHTML = ra.length ? "Năm câu trả lời: " + ra.map(x => `<b>${x}</b>`).join(", ") + "." : ""; };
      i.oninput = () => { ra = []; ve(); }; e.querySelector("button").onclick = () => { const p = P(); ra = Array.from({ length: 5 }, () => D[boc(p)][0]); ve(); }; ve();
    },
    nho: e => {
      const T = [["Bạn", "Mình tên An, làm kế toán.", 12], ["AI", "Chào An!", 6], ["Bạn", "Giải thích thuế GTGT giúp mình.", 14], ["AI", "Một đoạn giải thích dài…", 45], ["Bạn", "Cho ví dụ với hoá đơn 2 triệu.", 15], ["AI", "Một ví dụ dài có bảng số…", 50], ["Bạn", "Mình tên gì?", 6]];
      e.innerHTML = `<label>Bộ nhớ của model: <b data-m></b> token<input type="range" min="20" max="160" step="5" value="160"></label><div data-b class="h-ls"></div><p data-kq aria-live="polite"></p>`;
      const i = e.querySelector("input"), ve = () => { let con = +i.value; const giu = T.map(() => false); for (let k = T.length - 1; k >= 0; k--) { if ((con -= T[k][2]) < 0) break; giu[k] = true; }
        e.querySelector("[data-m]").textContent = i.value; e.querySelector("[data-b]").innerHTML = T.map((t, k) => `<p class="${t[0] === "Bạn" ? "toi" : ""} ${giu[k] ? "" : "roi"}"><b>${t[0]}</b> ${t[1]} <em>${t[2]} token${giu[k] ? "" : ", bị bỏ"}</em></p>`).join("");
        e.querySelector("[data-kq]").innerHTML = giu[0] ? "AI trả lời: <b>“Bạn tên An.”</b>" : "AI trả lời: <b>“Mình không biết tên bạn.”</b> Câu giới thiệu đã rơi ra khỏi bộ nhớ."; };
      i.oninput = ve; ve();
    },
    "gui-lai": e => {
      e.innerHTML = `<label>Số lượt đã chat: <b data-n></b><input type="range" min="1" max="30" value="1"></label><div data-b></div><p data-kq aria-live="polite"></p>`;
      const i = e.querySelector("input"), ve = () => { const n = +i.value, moi = 100, tl = 300, vao = k => k * moi + (k - 1) * tl, tong = Array.from({ length: n }, (_, k) => vao(k + 1)).reduce((a, b) => a + b);
        e.querySelector("[data-n]").textContent = n; e.querySelector("[data-b]").innerHTML = `<div class="h-th"><span>Câu mới của bạn</span><em>${moi} token</em><i><b style="width:${moi / vao(30) * 100}%"></b></i></div><div class="h-th"><span>Lịch sử phải gửi lại</span><em>${nghin(vao(n) - moi)} token</em><i><b style="width:${(vao(n) - moi) / vao(30) * 100}%"></b></i></div>`;
        e.querySelector("[data-kq]").innerHTML = `Lượt ${n} gửi <b>${nghin(vao(n))} token</b>. Cộng cả cuộc trò chuyện: <b>${nghin(tong)} token</b> gửi vào.`; };
      i.oninput = ve; ve();
    }
  };

  // ---------- Vẽ một bước ----------
  const lop = document.createElement("div"); lop.id = "hoc"; lop.hidden = true; lop.setAttribute("role", "dialog"); lop.setAttribute("aria-modal", "true"); lop.setAttribute("aria-labelledby", "hoc-ten"); document.body.append(lop);
  let nay = null, buoc = 0, luot = 0;
  function than(d, id, b, el) {
    el.innerHTML = window.marked.parse(b.md.replace(/^```hoi\n[\s\S]*?^```/gm, () => "\n<div data-hoi></div>\n"));
    el.querySelectorAll("a[href^=http]").forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
    el.querySelectorAll("table").forEach(t => { const w = document.createElement("div"); w.className = "tb"; t.replaceWith(w); w.append(t); });
    let c = 0;
    el.querySelectorAll("pre>code[class^=language-]").forEach(x => {
      const l = x.className.slice(9), s = x.textContent.replace(/\n$/, ""), p = x.parentElement;
      if (l === "chay") veChay(p, s, id, b.chay[c++]);
      if (l === "python") x.innerHTML = to(s);
      if (l === "javapy") { const [a, z] = s.split("\n---\n"), e = document.createElement("div"); e.className = "h-jp"; e.innerHTML = `<div><b>Java</b><pre><code>${to(a, "java")}</code></pre></div><div><b>Python</b><pre><code>${to(z)}</code></pre></div>`; p.replaceWith(e); }
      if (l === "mophong") { const e = document.createElement("div"), [k, ...t] = s.split("\n"); e.className = "h-mp"; e.innerHTML = `<p class="h-mt"><b>Thử ngay</b> ${chu(t.join(" "))}</p><div></div>`; p.replaceWith(e); MP[k](e.lastChild); }
      if (l === "tuluan") { const [q, m] = s.split("\n---\n"), e = document.createElement("div"), k = cua(id); e.className = "h-hoi"; e.innerHTML = `<p class="h-ch">${chu(q)}</p><textarea rows="5" aria-label="Câu trả lời của bạn" placeholder="Viết bằng lời của bạn"></textarea><div class="h-nt"><button data-a="c">Chép để nhờ Claude chấm</button><button data-a="m">Xem bài mẫu</button></div><div class="h-vi" aria-live="polite"></div>`; p.replaceWith(e);
        const t = e.querySelector("textarea"), v = e.querySelector(".h-vi"); t.value = k.viet || ""; t.oninput = () => { k.viet = t.value; giu(); };
        e.onclick = async z => { const a = z.target.dataset.a; if (a === "m") v.innerHTML = `<p class="dung">${chu(m)}</p>`; if (a !== "c") return;
          if (!t.value.trim()) { v.innerHTML = "<p>Viết vài dòng trước đã.</p>"; return; }
          try { await navigator.clipboard.writeText(`Tôi đang học: ${ctx.ten(id)}.\nCâu hỏi: ${q}\nCâu trả lời của tôi: ${t.value}\nÝ cần có: ${m}\nChấm giúp tôi trên thang 10. Nói rõ ý nào đúng, ý nào thiếu hoặc sai, rồi hỏi tôi thêm một câu. Dùng tiếng Việt dễ hiểu.`); v.innerHTML = '<p class="dung">Đã chép. <a href="https://claude.ai/new" target="_blank" rel="noopener">Mở Claude ↗</a> rồi dán vào.</p>'; } catch { v.innerHTML = '<p class="sai">Trình duyệt không cho chép. Hãy tự chọn và chép phần chữ.</p>'; } }; }
    });
    window.HINH?.ve(el);
  }
  function khungHoc(ten, i, n, chan) {
    lop.innerHTML = `<div class="h-dau"><button data-a="dong" aria-label="Đóng bài học">✕</button><div><span id="hoc-ten">${esc(ten)}</span><div class="h-tt" role="progressbar" aria-label="Tiến độ bài học" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}"><i style="width:${(i + 1) / n * 100}%"></i></div></div><em>${i + 1}/${n}</em></div><div class="h-cuon"><div class="h-than note body"></div></div><div class="h-duoi">${chan}</div>`;
    lop.hidden = false; document.documentElement.style.overflow = "hidden";
    return lop.querySelector(".h-than");
  }
  function sua(id, b) { const h = "#" + id + "/" + (b + 1); if (location.hash !== h) history.replaceState(history.state, "", h); }
  async function ve() {
    const id = nay, me = ++luot; let d;
    try { d = await nap(id); } catch { if (me !== luot) return; khungHoc(ctx.ten(id), 0, 1, "").innerHTML = "<p>Chưa mở được bài học. Kiểm tra mạng rồi tải lại trang.</p>"; return; }
    if (me !== luot) return;
    buoc = Math.max(0, Math.min(buoc, d.buoc.length - 1));
    const b = d.buoc[buoc], k = cua(id), n = d.buoc.length; k.b = buoc; giu(); sua(id, buoc);
    const el = khungHoc(ctx.ten(id), buoc, n, `<button data-a="lui" ${buoc ? "" : "disabled"}>← Quay lại</button><button class="chinh" data-a="toi">${buoc === n - 1 ? "Kết thúc" : "Tiếp →"}</button>`);
    const toi = lop.querySelector("[data-a=toi]"), cho = [...el.querySelectorAll("[data-hoi]")];
    than(d, id, b, el); el.insertAdjacentHTML("afterbegin", `<h2 tabindex="-1">${esc(b.ten)}</h2>`);
    if (b.kt) kiemTra(d, id, b, el, toi);
    else {
      const khoa = () => { const thieu = b.hoi.some(q => !k.dung[q.n]); toi.disabled = thieu; toi.textContent = thieu ? "Trả lời câu hỏi để đi tiếp" : buoc === n - 1 ? "Kết thúc" : "Tiếp →"; };
      [...el.querySelectorAll("[data-hoi]")].forEach((x, i) => { const q = b.hoi[i], h = veHoi(q, ngayDau => { k.dung[q.n] = 1; giu(); if (!ngayDau) henOn(id, q.n); khoa(); }); x.replaceWith(h); if (k.dung[q.n]) h.dapAn(); });
      khoa();
    }
    el.querySelector("h2").focus({ preventScroll: true });
  }
  function kiemTra(d, id, b, el, toi) {
    let xong = 0, dung = 0; toi.disabled = true; toi.textContent = "Trả lời hết để xem điểm";
    [...el.querySelectorAll("[data-hoi]")].forEach((x, i) => { const q = b.hoi[i]; x.replaceWith(veHoi(q, ok => {
      xong++; if (ok) dung++; else henOn(id, q.n);
      if (xong < b.hoi.length) return;
      const dat = dung / b.hoi.length >= 0.8, s = document.createElement("div"); s.className = "h-diem"; const sp = id[1] === "p"; if (dat && !sp) ctx.xong(id);
      s.innerHTML = `<b>${dung}/${b.hoi.length} câu đúng</b><p>${dat ? sp ? "Bạn đã nắm cách làm. Làm xong sản phẩm thật thì tự bấm Đã xong ở mục này." : "Đạt. Mục này đã được đánh dấu xong." : "Cần đúng từ 80%. Xem lại phần giải thích ở câu sai rồi làm lại."}${dung < b.hoi.length ? " Câu sai sẽ được hỏi lại từ ngày mai." : ""}</p>${dat ? "" : '<button class="chinh" data-a="lam-lai">Làm lại bài kiểm tra</button>'}`;
      el.append(s); s.scrollIntoView({ block: "center" }); toi.disabled = false; toi.textContent = "Kết thúc";
    }, true, i + 1)); });
  }
  function mo(id, b) { ctx.batDau?.(id); nay = id; buoc = b ?? cua(id).b; const h = "#" + id + "/" + (buoc + 1); if (location.hash !== h) history.pushState(null, "", h); ve(); }
  function dong(giuUrl) { luot++; nay = null; lop.hidden = true; lop.innerHTML = ""; document.documentElement.style.overflow = ""; if (!giuUrl && location.hash) history.replaceState(null, "", location.pathname + location.search); veOn(); ctx.veLai?.(); }
  lop.addEventListener("click", e => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "dong") dong(); if (a === "lui") { buoc--; ve(); } if (a === "lam-lai") ve();
    if (a === "toi") { nap(nay).then(d => { if (buoc < d.buoc.length - 1) { buoc++; ve(); } else { cua(nay).b = 0; giu(); dong(); } }); }
  });
  document.addEventListener("keydown", e => {
    if (lop.hidden) return;
    if (e.key === "Escape") return dong();
    if (e.key === "Tab") { const f = [...lop.querySelectorAll("button:not(:disabled),a[href],input,textarea")].filter(x => x.offsetParent), d = document.activeElement; if (e.defaultPrevented) return; if (e.shiftKey && (d === f[0] || !lop.contains(d))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (d === f[f.length - 1] || !lop.contains(d))) { e.preventDefault(); f[0].focus(); } }
  });

  // ---------- Ôn lại câu sai: 1, 3, 7 ngày ----------
  const hop = document.getElementById("on-lai"), denHan = () => Object.keys(on).filter(k => on[k].ngay <= ngay() && ctx.co(k.split(":")[0]));
  function veOn() { const n = denHan().length; hop.hidden = !n; hop.innerHTML = n ? `<div class="w"><p><b>Ôn lại hôm nay: ${n} câu</b><span>Những câu bạn từng trả lời sai.</span></p><button class="go">Ôn ngay</button></div>` : ""; }
  hop.addEventListener("click", e => { if (e.target.closest("button")) onLai(denHan(), 0); });
  async function onLai(ds, i) {
    const me = ++luot; nay = null; if (i >= ds.length) return dong();
    const [id, n] = ds[i].split(":"); let q; try { q = (await nap(id)).hoi[+n]; } catch { return dong(); } if (me !== luot) return;
    if (!q) { delete on[ds[i]]; giu(); return onLai(ds, i + 1); }
    const el = khungHoc("Ôn lại: " + ctx.ten(id), i, ds.length, '<button class="chinh" data-on>Trả lời để đi tiếp</button>'), t = lop.querySelector("[data-on]"); t.disabled = true; t.onclick = () => onLai(ds, i + 1);
    el.append(veHoi(q, ok => { const o = on[ds[i]]; if (!ok) on[ds[i]] = { ngay: ngay(1), lan: 0 }; else if (o.lan >= 2) delete on[ds[i]]; else on[ds[i]] = { ngay: ngay([3, 7][o.lan]), lan: o.lan + 1 }; giu(); t.disabled = false; t.textContent = i === ds.length - 1 ? "Xong" : "Câu tiếp →"; }, true));
  }

  const theoUrl = () => { const m = location.hash.match(/^#(\d[a-z])(?:\/(\d+))?$/); if (m && ctx.co(m[1])) { if (nay !== m[1] || (m[2] && +m[2] - 1 !== buoc)) { nay = m[1]; buoc = m[2] ? m[2] - 1 : cua(nay).b; ctx.dongKhung?.(); ve(); } } else if (nay) dong(true); };
  window.addEventListener("hashchange", theoUrl); veOn(); theoUrl();

  const css = document.createElement("style"); css.textContent = `
#hoc{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);--text:var(--ink);--muted:var(--mut);--chip:var(--ok);--accent:var(--line)}#hoc[hidden]{display:none}
#hoc .hinh{--line:var(--hair)}
#hoc button{min-height:44px;padding:8px 16px;border:1.5px solid var(--hair);border-radius:12px;background:var(--card);font-weight:500}#hoc button:hover:not(:disabled){border-color:var(--line)}
#hoc button.chinh{background:var(--line);border-color:var(--line);color:var(--bg)}#hoc button.chinh:disabled{background:var(--off);border-color:var(--hair);color:var(--mut);cursor:default}#hoc button:disabled{cursor:default}
.h-dau{display:flex;align-items:center;gap:14px;padding:10px 16px;border-bottom:1px solid var(--hair)}.h-dau>div{flex:1}.h-dau em{font-style:normal;color:var(--mut);font-size:14px}#hoc .h-dau button{width:44px;padding:0}#hoc-ten{font-weight:600}
.h-tt{height:8px;margin-top:6px;border-radius:9px;background:var(--off);overflow:hidden}.h-tt i{display:block;height:100%;border-radius:9px;background:var(--line);transition:width .3s}
.h-cuon{flex:1;overflow-y:auto;overscroll-behavior:contain}.h-than{max-width:800px;margin:auto;padding:22px 18px 48px;font-size:17px;line-height:1.65}
#hoc .h-than h2{margin:0 0 12px;font-size:clamp(24px,4vw,32px);outline:0}.h-than>p,.h-than li{max-width:68ch}
.h-duoi{display:flex;gap:10px;justify-content:space-between;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--hair);background:var(--card)}.h-duoi .chinh{flex:1;max-width:420px;margin-left:auto}
.h-hoi,.h-chay,.h-mp,.h-diem{margin:22px 0;padding:16px 18px;border:1.5px solid var(--hair);border-radius:16px;background:var(--card)}
#hoc .h-ch{margin:0 0 12px;font-weight:600}.h-ch span{color:var(--mut)}.h-lua{display:grid;gap:8px}#hoc .h-lua button{text-align:left;background:var(--bg);font-weight:400;line-height:1.45}
#hoc .h-lua .dung{border-color:var(--line);background:var(--ok);font-weight:600}#hoc .h-lua .sai{border-color:#c0392b;opacity:1}
#hoc p.dung{color:var(--line)}#hoc p.sai{color:light-dark(#a8172c,#ff9d98)}.nho,.h-chay .nho{font-size:14px;color:var(--mut)}
.h-cd{display:flex;justify-content:space-between;gap:10px;margin-bottom:8px}.h-cd span{font-size:14px;color:var(--mut)}
#hoc textarea{display:block;width:100%;padding:12px 14px;border:1.5px solid var(--hair);border-radius:12px;background:var(--bg);color:var(--ink);font:16px/1.55 inherit;resize:vertical}.h-ed{position:relative;border-radius:12px;background:var(--bg)}#hoc .h-ed textarea,#hoc .h-ed pre{margin:0;padding:12px 14px;border:1.5px solid var(--hair);border-radius:12px;font:15px/1.55 ui-monospace,Consolas,monospace;letter-spacing:0;white-space:pre;tab-size:4}
#hoc .h-ed textarea{position:relative;overflow-x:auto;overflow-y:hidden;resize:none;background:transparent;color:transparent;caret-color:var(--ink)}#hoc .h-ed textarea::selection{background:light-dark(#9ccfa580,#5a9a6580)}
#hoc .h-ed pre{position:absolute;inset:0;overflow:hidden;border-color:transparent;background:none;color:var(--ink);pointer-events:none}
.m-ct{color:light-dark(#5f6f63,#9db09f)}.m-ch{color:light-dark(#9a4a00,#ffbe7d)}.m-so{color:light-dark(#1b5fa8,#8fc3ff)}.m-tk{color:light-dark(#8a2a8f,#e6a5ea)}.m-ha{color:light-dark(#12695f,#7fd8c9)}
@media(max-width:680px){#hoc .h-ed textarea,#hoc .h-ed pre{font-size:16px}.h-than{padding-inline:16px}.h-hoi,.h-chay,.h-mp,.h-diem{padding:14px}}
.h-nt,.h-chonj{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.h-chonj{margin:0 0 12px}#hoc .h-chonj [aria-pressed=true]{background:var(--ok);border-color:var(--line);font-weight:600}
.h-gy{margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--ok)}.h-kq{margin-top:12px}.h-kq pre{margin:0;padding:12px 14px;border-radius:12px;background:light-dark(#22302a,#0d120e)!important;color:#e6f0e4;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 ui-monospace,Consolas,monospace}
.h-jp{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}.h-jp>div{min-width:0}.h-jp pre{margin:4px 0 0}@media(max-width:760px){.h-jp{grid-template-columns:1fr}}
.h-mt{margin:0 0 12px!important}.h-mt b{display:block;color:var(--line)}.h-mp label{display:block;margin:8px 0}.h-mp input{display:block;width:100%;height:40px;accent-color:var(--line)}
.h-tk{display:flex;flex-wrap:wrap;gap:5px}.h-tk span{padding:5px 8px;border-radius:7px;background:var(--ok);font:16px ui-monospace,Consolas,monospace}.h-tk span:nth-child(even){background:var(--prod)}
.h-th{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:5px 0}.h-th em{font-style:normal;color:var(--mut)}.h-th i{grid-column:1/-1;height:10px;border-radius:6px;background:var(--off);overflow:hidden}.h-th i b{display:block;height:100%;background:var(--line);transition:width .2s}
.h-cau{font-size:22px;font-weight:600}.h-cau .tro{color:var(--line)}.h-ls p{margin:6px 0;padding:8px 12px;border-radius:12px;background:var(--bg);width:fit-content;max-width:92%}.h-ls .toi{margin-left:auto;background:var(--ok)}.h-ls .roi{opacity:.55;text-decoration:line-through}.h-ls em{font-style:normal;font-size:13px;color:var(--mut)}
.h-diem{border-color:var(--line);background:var(--ok)}.h-diem>b{font-size:24px}
#on-lai .w{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-block:16px 0;padding-block:12px;border:1.5px solid var(--oke);border-radius:16px;background:var(--ok)}#on-lai span{display:block;font-size:14px;color:var(--mut)}#on-lai[hidden]{display:none}`;
  document.head.append(css);
  return { mo, dang: id => kho[id]?.b || 0 };
};
