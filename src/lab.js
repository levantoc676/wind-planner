/* Lab thực hành: mỗi bài toán là một file data/lab/<id>.md, chia thành nhiều trường hợp (TH) để tự gây lỗi rồi sửa.
   Cách viết: docs/cach-viet-lab.md. gop.js gọi WindLab(ctx). */
// Tách file .md: thông tin đầu file và các phần. "# " là tên nhóm, "## THn. Tên" là trường hợp, "## Tên khác" là phần đọc.
window.LAB_DOC = md => {
  const m = md.replace(/\r/g, "").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/), d = { phan: [] };
  if (!m) return d;
  m[1].split("\n").forEach(l => { const i = l.indexOf(":"); if (i > 0) d[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  let nhom = "", p = null, code = false;
  for (const l of m[2].split("\n")) {
    if (/^\s*```/.test(l)) code = !code;
    const h = !code && l.match(/^(##?) (.+)$/);
    if (h && h[1] === "#") { nhom = h[2]; p = null; }
    else if (h) { const t = h[2].match(/^TH(\d+)\. (.+)$/); d.phan.push(p = { so: t ? +t[1] : 0, ten: t ? t[2] : h[2], nhom, md: "" }); }
    else if (p) { p.md += l + "\n"; if (!code && l === "### Kết quả") p.coKq = true; }
  }
  // Mỗi TH: hướng giải quyết, và vấn đề của hướng đó (được sửa ở TH sau)
  d.phan.filter(p => p.so).forEach(p => p.md = p.md.replace(/^```huong\n([\s\S]*?)\n---\n([\s\S]*?)\n```\n/m, (_, h, v) => { p.huong = h; p.vanDe = v; return ""; }));
  return d;
};

window.WindLab = ctx => {
  "use strict";
  const { main, esc, H1, doc, ghi, toast } = ctx, KHOA = "wind-lab";
  let muc = [], daTai = false, loi = false, id = "";
  const bai = {}, moRa = new Set(); // bai[id]: null là không tải được
  const goc = location.protocol.startsWith("http") && !ctx.isTauri() ? ["data/"] : [ctx.WEB, "data/"]; // bản .exe lấy từ web để có bài mới
  const lay = async f => { for (const g of goc) try { const r = await fetch(g + "lab/" + f, { cache: "no-cache" }); if (r.ok) return await r.text(); } catch (e) { /* thử nguồn sau */ } return null; };
  const nap = src => new Promise((ok, hong) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = hong; document.head.append(s); });
  const veLai = () => { if (["lab", "home"].includes(ctx.view())) ctx.veLai(); };
  async function tai() {
    const t = await lay("muc.json");
    try { muc = JSON.parse(t) || []; loi = false; } catch (e) { loi = true; }
    daTai = true; veLai();
  }
  let thuVien = null;
  async function taiBai(k) {
    if (bai[k]) return;
    try {
      const [md] = await Promise.all([lay(k + ".md"), thuVien ||= Promise.all([nap("y-tuong/vendor/marked.js"), nap("lo-trinh/to-mau.js")])]);
      bai[k] = md ? window.LAB_DOC(md) : null;
    } catch (e) { thuVien = null; bai[k] = null; }
    veLai();
  }

  // ---------- Tiến độ: { "<id>": [số TH đã xong] } ----------
  const tien = k => doc(KHOA, {})[k] || [];
  const demXong = b => b.th.filter(t => tien(b.id).includes(t[0])).length;
  const tong = () => muc.reduce((n, b) => n + b.th.length, 0), xong = () => muc.reduce((n, b) => n + demXong(b), 0);
  const thTiep = b => b.th.find(t => !tien(b.id).includes(t[0]));
  function tiep() { const b = muc.find(b => demXong(b) && thTiep(b)) || muc.find(thTiep); return b ? `Tiếp theo: TH${thTiep(b)[0]}. ${thTiep(b)[1]}` : "Đã làm hết"; }
  const thanh = b => `<span class="bar"><i style="width:${b.th.length ? demXong(b) / b.th.length * 100 : 0}%"></i></span>`;

  // ---------- Vẽ ----------
  function noiDung(md) {
    const h = document.createElement("div");
    h.innerHTML = window.marked.parse(md);
    h.querySelectorAll("a[href]").forEach(a => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
    h.querySelectorAll("table").forEach(t => { const o = document.createElement("div"); o.className = "lab-bang"; t.replaceWith(o); o.append(t); });
    h.querySelectorAll("pre").forEach(p => {
      const c = p.querySelector("code"); if (c.className === "language-java") c.innerHTML = window.TO_MAU(c.textContent, "java");
      const o = document.createElement("div"); o.className = "lab-code"; p.replaceWith(o); p.tabIndex = 0;
      o.innerHTML = `<button class="btn tiny" data-act="labCopy">Copy</button>`; o.append(p);
    });
    return h.innerHTML;
  }
  const deBai = t => `<div class="lab-de"><div class="lab-de-dau"><b>Đề bài</b><button class="btn tiny" data-act="labCopy">Copy đề</button></div><pre>${esc(t).replace(/^(Vấn đề cần giải quyết|Hướng giải quyết|Công nghệ|Bối cảnh|Yêu cầu|Đạt khi):/gm, "<b>$1:</b>")}</pre></div>`;
  const moKhoa = (k, dau, than, lop = "") => `<details class="gap ${lop}" data-lab="${esc(k)}" ${moRa.has(k) ? "open" : ""}><summary>${dau}</summary>${than}</details>`;
  main.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.lab; if (k) moRa[e.target.open ? "add" : "delete"](k); }, true);
  function than(p, k, truoc, sau) {
    if (!p.coKq) return noiDung(p.md);
    const [a, b] = p.md.split("### Kết quả\n"), de = a.match(/^```de\n([\s\S]*?)\n```\n/m);
    return (de ? deBai((truoc ? "Vấn đề cần giải quyết: " + truoc.vanDe + "\n\n" : "") + "Hướng giải quyết: " + p.huong + "\n\n" + de[1]) + moKhoa(k + "/mau", "<b>Xem code mẫu và cách chạy</b><span>Tự làm theo đề trước, bí thì mở</span>", noiDung(a.replace(de[0], "")), "lab-kq") : noiDung(a)) + moKhoa(k + "/kq", "<b>Xem kết quả mong đợi</b><span>Tự đoán và chạy thử trước khi mở</span>", noiDung(b), "lab-kq")
      + `<div class="lab-vd"><b>Vấn đề của hướng này</b><p>${esc(p.vanDe)}</p>${sau ? `<button class="btn" data-act="labSau" data-id="${sau.so}">TH${sau.so} sẽ sửa: ${esc(sau.ten)} →</button>` : ""}</div>`;
  }
  // Toàn cảnh: hướng nào, vấn đề gì, TH nào sửa
  const toanCanh = th => `<ol class="lab-chuoi">${th.map(p => `<li><b>TH${p.so}. ${esc(p.ten)}</b><p>${esc(p.huong)}</p><p class="vd"><b>Vấn đề:</b> ${esc(p.vanDe)}</p></li>`).join("")}</ol>`;
  function ve() {
    if (id) return veBai();
    const nhom = [...new Set(muc.map(b => b.nhom))];
    main.innerHTML = `<div class="page lab" data-keep-scroll="lab">${H1("Lab thực hành", "Mỗi hướng giải quyết lộ ra một vấn đề, trường hợp sau sẽ sửa vấn đề đó")}
      ${nhom.map(n => `<section class="panel"><h3>${esc(n)}</h3>${muc.filter(b => b.nhom === n).map(b => `<button class="hom-mon" data-act="labMo" data-id="${esc(b.id)}"><span class="hom-dong"><b>${esc(b.ten)}</b><span>${demXong(b)}/${b.th.length} trường hợp</span></span>${thanh(b)}<small>${esc(b.mo)}</small></button>`).join("")}</section>`).join("")
      || `<p class="muted">${!daTai ? "Đang tải…" : loi ? "Chưa tải được danh sách bài. Kiểm tra mạng rồi mở lại." : "Chưa có bài nào."}</p>`}</div>`;
  }
  function veBai() {
    const d = bai[id], b = muc.find(x => x.id === id), ve = `<button class="btn" data-act="labVe">← Các bài toán</button>`;
    if (!d) {
      const chu = d === null ? "Chưa tải được bài này. Kiểm tra mạng rồi mở lại." : daTai && !loi && !b ? "Không có bài này." : "Đang tải…";
      main.innerHTML = `<div class="page lab">${H1("Lab thực hành", chu, ve)}</div>`;
      if (d === undefined && chu === "Đang tải…") taiBai(id);
      return;
    }
    const x = tien(id); let nhom = "";
    const th = d.phan.filter(p => p.so);
    main.innerHTML = `<div class="page lab" data-keep-scroll="lab-${esc(id)}">${H1(esc(d.ten), `Đã xong ${th.filter(p => x.includes(p.so)).length}/${th.length} trường hợp`, ve)}
      <section class="panel"><p class="lab-mo">${esc(d.mo)}</p><div class="lab-th">${moKhoa(id + "/tc", "<b>Toàn cảnh: từng hướng và vấn đề của nó</b>", `<div class="lab-nd">${toanCanh(th)}</div>`)}</div>${d.phan.map((p, i) => {
        const k = id + "/" + (p.so || "p" + i), dau = p.nhom !== nhom ? `<h3>${esc(nhom = p.nhom)}</h3>` : "", ok = x.includes(p.so);
        return dau + `<div class="lab-th ${ok ? "xong" : ""}">${p.so ? `<button class="hom-so" data-act="labTick" data-id="${p.so}" aria-pressed="${ok}" aria-label="Đánh dấu xong TH${p.so}: ${esc(p.ten)}">${ok ? "✓" : p.so}</button>` : ""}${moKhoa(k, `<b>${p.so ? `TH${p.so}. ` : ""}${esc(p.ten)}</b>`, `<div class="lab-nd">${than(p, k, th[th.indexOf(p) - 1], p.so && th[th.indexOf(p) + 1])}</div>`)}</div>`;
      }).join("")}</section></div>`;
  }
  const chuyen = k => { ctx.suaUrl(); id = k; ctx.themUrl(); ctx.render(); if (!k) return; const p = main.querySelector(".page"); if (p) p.scrollTop = 0; main.scrollTop = 0; };
  const act = {
    labMo: el => chuyen(el.dataset.id), labVe: () => chuyen(""),
    labSau: el => { const k = id + "/" + el.dataset.id; moRa.add(k); ctx.render(); const o = [...main.querySelectorAll("[data-lab]")].find(x => x.dataset.lab === k); if (o) o.scrollIntoView({ block: "start" }); },
    labTick: el => { const t = doc(KHOA, {}), n = +el.dataset.id, l = t[id] || []; t[id] = l.includes(n) ? l.filter(v => v !== n) : [...l, n]; ghi(KHOA, t); ctx.render(); },
    labCopy: async el => { try { await navigator.clipboard.writeText(el.closest(".lab-code, .lab-de").querySelector("pre").textContent.replace(/\n$/, "")); toast("Đã copy"); } catch (e) { toast("Không copy được", "Hãy bôi đen đoạn code rồi copy"); } },
  };
  return { ve, act, tai, tong, xong, tiep, hash: () => id ? "#" + id : "", mo: k => { id = /^[a-z0-9-]*$/.test(k) ? k : ""; if (bai[id] === null) delete bai[id]; } };
};
