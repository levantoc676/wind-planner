/* Các trang của web gộp: Hôm nay, Tin tức, mục "Thêm" (điện thoại), khung cho Phỏng vấn Java, System Design, Ý tưởng.
   app.js gọi WindGop(ctx) một lần rồi dùng các hàm trả về. */
window.WindGop = ctx => {
  "use strict";
  const { main, esc, icon, today, vnDate, switchView, save, render, toast } = ctx;
  const Core = window.WindCore;
  const $ = s => document.querySelector(s);
  const S = () => ctx.state();
  const doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ đầy */ } };
  const H1 = (t, sub, extra = "") => `<div class="page-head"><div><h1>${t}</h1><div class="sub">${sub}</div></div><div class="spacer"></div>${extra}</div>`;

  // ---------- Khung chứa ba trang con ----------
  // Tên file là trang.html (không phải index.html) để đường dẫn tương đối vẫn đúng khi Vercel bỏ đuôi .html
  const KHUNG = { java: ["Phỏng vấn Java", "phong-van/trang.html"], sd: ["System Design", "system-design/trang.html"], road: ["Lộ trình AIE", "lo-trinh/trang.html"], ideas: ["Ý tưởng", "y-tuong/trang.html"] };
  const khung = {}, muon = {}; // muon: chỗ cần mở trong trang con ở lần hiện tới ("#telegram/bot-nhac-viec")
  // Phần "#..." đang mở trong trang con. null: trang con chưa tải xong hoặc đang ở file khác
  function hashCon(k) {
    try { const l = khung[k].contentWindow.location; return l.pathname.replace(/\.html$/, "").endsWith(KHUNG[k][1].replace(/\.html$/, "")) ? l.hash : null; } catch (e) { return null; }
  }
  // Trang con tự đổi chỗ (bấm link, sang bước khác, Quay lại): ghi vào địa chỉ của trang ngoài
  function theoDoiCon(k, f) {
    const w = f.contentWindow, bao = () => { if (ctx.view() === k) ctx.suaUrl(); };
    w.addEventListener("hashchange", bao);
    for (const h of ["pushState", "replaceState"]) { const goc = w.history[h].bind(w.history); w.history[h] = (...a) => { goc(...a); bao(); }; }
    bao();
  }
  function moKhung(k, hash) {
    let f = khung[k];
    if (!f) {
      f = khung[k] = document.createElement("iframe");
      f.className = "khung"; f.title = KHUNG[k][0]; f.hidden = true;
      f.allow = "microphone; clipboard-write; screen-wake-lock";
      f.src = KHUNG[k][1] + (hash || "");
      f.addEventListener("load", () => { try { theoDoiCon(k, f); } catch (e) { /* mở bằng file:// */ } mauKhung(f); if (k === "java") javaDoi(); });
      main.after(f);
    } else if (hash != null) {
      // replace: không thêm bước vào lịch sử, vì trang ngoài đã thêm rồi
      const nay = hashCon(k);
      if (nay == null) f.src = KHUNG[k][1] + hash; else if (nay !== hash) { const l = f.contentWindow.location; l.replace(l.href.split("#")[0] + (hash || "#")); } // địa chỉ đầy đủ, vì "#..." sẽ tính theo trang ngoài
    }
    return f;
  }
  function mauKhung(f) {
    try {
      const toi = document.documentElement.dataset.theme === "dark", r = f.contentDocument.documentElement;
      if (r.classList.contains("w-lt")) r.dataset.theme = toi ? "dark" : "light";
      if (r.classList.contains("w-yt")) r.classList.toggle("toi", toi);
      if (r.classList.contains("w-sd")) { const m = toi ? "toi" : "sang"; if (r.dataset.mau !== m) { r.dataset.mau = m; f.contentWindow.eval("Scene.mau()"); } }
    } catch (e) { /* trang chưa sẵn sàng */ }
  }
  function hien(view) {
    const la = !!KHUNG[view];
    if (la) { const f = moKhung(view, muon[view]); delete muon[view]; if (view === "java" && !doc("wind-java", 0)) ghi("wind-java", 1); mauKhung(f); }
    Object.entries(khung).forEach(([k, f]) => { f.hidden = k !== view; });
    main.hidden = la;
    return la;
  }

  const Lab = window.WindLab(Object.assign(Object.create(ctx), { H1, doc, ghi, WEB: "https://wind-planner.vercel.app/app/data/" })); // lab.js. Không dùng {...ctx}: sẽ gọi getter prog khi app.js chưa sẵn sàng

  // ---------- Nối lịch Phỏng vấn Java với Planner ----------
  // Trang Java ở cùng địa chỉ nên đọc thẳng, không cần folder. Bản .exe đã nối folder thì vẫn dùng cách cũ.
  let hen = null, ban = false;
  function javaDoi() { if (ban) return; clearTimeout(hen); hen = setTimeout(noiJava, 400); }
  function noiJava() {
    const w = khung.java && khung.java.contentWindow;
    if (!S() || !w || !w.SYNC || ctx.ivDir()) return;
    ban = true;
    try {
      const gop = t => {
        const iv = Core.parseInterview(JSON.stringify(w.SYNC.lich(t)));
        if (!iv) return null;
        iv.topics.forEach(x => { ctx.prog["iv-s-" + x.k] = { n: x.n, total: x.total }; });
        return Core.applyInterview(S(), iv);
      };
      const a = gop({}); if (!a) return;
      w.SYNC.applyTicks(a.ticks);
      const b = gop(a.ticks);
      if (a.changed || b.changed) { save(); if (["home", "plan", "study"].includes(ctx.view())) ctx.veLai(); }
    } catch (e) { console.error(e); } finally { ban = false; }
  }

  // ---------- Tin tức ----------
  // Hai tác vụ buổi sáng ghi data/tin-ai.json và data/tin-tiktok.json. Bản .exe lấy từ web để có tin mới mà không cần cập nhật app.
  const NGUON = ["tin-ai.json", "tin-tiktok.json"], WEB = "https://wind-planner.vercel.app/app/data/";
  const MUC = [["all", "Tất cả"], ["claude", "Claude"], ["chatgpt", "ChatGPT"], ["ai", "AI chung"], ["blog", "Blog chuyên gia"], ["youtube", "Video YouTube"], ["tiktok", "Video TikTok"]];
  const Tin = { ngay: {}, ds: [], loi: false, xong: false, muc: "all", xem: "", kho: { nguon: [] }, loiNguon: false, mo: false, ra: new Set() }; // ra: các mục đang mở rộng, mặc định thu gọn hết
  main.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.gap; if (k) Tin.ra[e.target.open ? "add" : "delete"](k); }, true);
  const gap = (k, dau, than, lop = "") => `<details class="gap ${lop}" data-gap="${esc(k)}" ${Tin.ra.has(k) ? "open" : ""}><summary>${dau}</summary>${than}</details>`;
  const linkOk = u => /^https:\/\/[^\s"'<>]+$/.test(u || "");
  async function layTin() {
    const goc = location.protocol.startsWith("http") && !ctx.isTauri() ? ["data/"] : [WEB, "data/"];
    const kq = await Promise.all(NGUON.map(async f => {
      for (const g of goc) try { const r = await fetch(g + f, { cache: "no-cache" }); if (r.ok) return await r.json(); } catch (e) { /* thử nguồn sau */ }
      return null;
    }));
    Tin.loiNguon = true;
    for (const g of goc) try { const r = await fetch(g + "nguon-tin.json", { cache: "no-cache" }); if (r.ok) { const o = await r.json(); Tin.kho = { ...o, nguon: (Array.isArray(o.nguon) ? o.nguon : []).filter(b => b && b.ten && linkOk(b.link)) }; Tin.loiNguon = false; break; } } catch (e) { /* mạng lỗi hoặc file sai cú pháp */ }
    Tin.loi = kq.every(x => !x); Tin.xong = true; Tin.ngay = {};
    kq.filter(Boolean).forEach(o => (Array.isArray(o.ngay) ? o.ngay : []).forEach(d => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.ngay) || !Array.isArray(d.tin)) return;
      (Tin.ngay[d.ngay] ||= []).push(...d.tin.filter(t => t && t.tieuDe && linkOk(t.link)));
    }));
    Tin.ds = Object.keys(Tin.ngay).filter(d => Tin.ngay[d].length).sort().reverse();
    if (!Tin.ngay[Tin.xem] && Tin.xem !== "luu") Tin.xem = Tin.ds[0] || "";
    dauMoi(); if (["home", "news"].includes(ctx.view())) ctx.veLai();
  }
  const moiNhat = () => Tin.ds[0] || "", tinMoi = () => Tin.ngay[moiNhat()] || [], daDoc = () => !!moiNhat() && doc("wind-tin-doc", "") >= moiNhat();
  function dauMoi() { const e = $("#navTin"); if (e) e.textContent = tinMoi().length && !daDoc() ? tinMoi().length + " mới" : ""; }
  const ngayGon = d => d ? d.slice(8) + "/" + d.slice(5, 7) : "";
  const luu = () => doc("wind-tin-luu", []);
  const dam = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const mang = v => (Array.isArray(v) ? v : []).filter(x => typeof x === "string" && x);
  // Nguồn tin: src/data/nguon-tin.json là bản gốc. Web chỉ đọc; nút Sửa mở file đó trên GitHub
  const SUA = "https://github.com/levantoc676/wind-planner/edit/main/src/data/nguon-tin.json";
  const LOAI = [["web", "Trang tin và blog", "Đọc được cả bài"], ["youtube", "Kênh YouTube", "Lấy tiêu đề, mô tả video mới"], ["tiktok", "Kênh TikTok", "Lấy tiêu đề, mô tả; cần máy tính đang bật"], ["facebook", "Facebook", "Chỉ lưu link để tự mở, vì Facebook chặn đọc tự động"]];
  const doanLoai = u => /^https:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//.test(u) ? "youtube" : /^https:\/\/([\w-]+\.)*tiktok\.com\//.test(u) ? "tiktok" : /^https:\/\/([\w-]+\.)*(facebook\.com|fb\.com|fb\.watch)\//.test(u) ? "facebook" : "web";
  const tenMuc = k => (MUC.find(m => m[0] === k) || ["", "Blog chuyên gia"])[1];
  function nguonTin() {
    const k = Tin.kho, tt = k.tiktok || {}, chuoi = v => (Array.isArray(v) ? v : []).filter(x => typeof x === "string");
    const THU = [["moiNgay", "Mỗi ngày"], ["thu2", "Thứ 2"], ["thu3", "Thứ 3"], ["thu4", "Thứ 4"], ["thu5", "Thứ 5"], ["thu6", "Thứ 6"], ["thu7", "Thứ 7"], ["chuNhat", "Chủ nhật"]];
    main.innerHTML = `<div class="page tin nguon">${H1("Nguồn tin", "Mỗi sáng tin được lấy từ danh sách này", `<button class="btn" data-act="tinVe">← Về tin tức</button>`)}
      ${Tin.loiNguon ? `<p class="nguon-loi">Chưa đọc được danh sách. Nếu vừa sửa file, hãy kiểm tra dấu phẩy và dấu ngoặc rồi lưu lại.</p>` : ""}
      <div class="tin-cot"><section class="panel">${LOAI.map(([l, ten, ghi]) => { const ds = k.nguon.filter(x => x.loai === l); return gap("nguon-" + l, `<h3>${ten} <span class="muted">${ds.length}</span></h3><span>${ghi}</span>`, `${ds.map(x => `<div class="nguon-1 ${x.tat ? "tat" : ""}"><div><a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(x.ten)}</a>${x.moTa ? `<small>${esc(x.moTa)}</small>` : ""}</div><span>${l === "web" ? esc(tenMuc(x.muc)) + "<br>" : ""}${x.tat ? "Đang tắt" : l === "facebook" ? "Tự mở" : x.nhip === "tuan" ? "Chủ nhật" : "Hằng ngày"}</span></div>`).join("") || `<p class="tin-trong">Chưa có nguồn nào.</p>`}`); }).join("")}
        ${gap("nguon-tim", `<h3>Tìm trên mạng <span class="muted">${chuoi(k.timKiem).length}</span></h3><span>Chủ đề được tìm mỗi sáng</span>`, `<ul class="tin-y">${chuoi(k.timKiem).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`)}
        ${gap("nguon-tu", `<h3>Từ khóa TikTok</h3><span>Mỗi ngày trong tuần một từ khác nhau</span>`, THU.map(([m, n]) => chuoi(tt[m]).length ? `<div class="nguon-1"><div>${esc(chuoi(tt[m]).join(", "))}</div><span>${n}</span></div>` : "").join(""))}</section>
      <aside class="panel"><h3>Thêm nguồn</h3>
        <label>Link<input class="in" id="ngLink" type="url" placeholder="https://…" autocomplete="off"></label>
        <label>Tên<input class="in" id="ngTen" maxlength="80" placeholder="Ví dụ: Tên blog, tên kênh" autocomplete="off"></label>
        <label>Mục <select class="in" id="ngMuc">${MUC.slice(1, 5).map(([m, n]) => `<option value="${m}" ${m === "blog" ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>Xem khi nào<select class="in" id="ngNhip"><option value="ngay">Hằng ngày</option><option value="tuan">Chủ nhật</option></select></label>
        <button class="btn primary" data-act="nguonThem">Copy dòng này và mở GitHub</button>
        <textarea class="in" id="ngDong" readonly hidden rows="5" aria-label="Dòng cần dán"></textarea>
        <ol><li>Dán vào <b>ngay dưới</b> dòng <code>"nguon": [</code></li><li>Bấm <b>Commit changes</b></li><li>Danh sách trên web đổi sau khoảng một phút, tin mới có từ sáng hôm sau</li></ol>
        <button class="btn" data-act="gLinkOpen" data-url="${SUA}">Sửa hoặc xóa trên GitHub</button>
        <p class="muted">Tạm tắt một nguồn: thêm <code>"tat": true</code> vào dòng đó. Danh sách này ai mở web cũng xem được.</p></aside></div></div>`;
  }
  function news() {
    if (Tin.mo) return nguonTin();
    if (moiNhat()) { ghi("wind-tin-doc", moiNhat()); dauMoi(); }
    const l = luu(), daLuu = new Set(l.map(t => t.link)), nguon = Tin.xem === "luu" ? l : Tin.ngay[Tin.xem] || [];
    const ds = nguon.filter(t => Tin.muc === "all" || t.muc === Tin.muc);
    const nut = (d, ten, n) => `<button data-act="tinNgay" data-id="${d}" class="${Tin.xem === d ? "on" : ""}" aria-pressed="${Tin.xem === d}"><span>${ten}</span><small>${n} tin</small></button>`;
    main.innerHTML = `<div class="page tin">${H1("Tin tức", moiNhat() ? `Cập nhật khoảng 6 giờ mỗi sáng. Bản mới nhất: ${ngayGon(moiNhat())}` : "Cập nhật khoảng 6 giờ mỗi sáng", `<button class="btn" data-act="tinNguon">Nguồn tin</button>`)}
      <div class="chips" role="group" aria-label="Lọc tin">${MUC.map(([k, t]) => `<button data-act="tinMuc" data-id="${k}" class="${Tin.muc === k ? "on" : ""}" aria-pressed="${Tin.muc === k}">${t} ${k === "all" ? nguon.length : nguon.filter(x => x.muc === k).length}</button>`).join("")}</div>
      <div class="tin-cot"><section class="panel"><h3>${Tin.xem === "luu" ? "Tin đã lưu" : Tin.xem === today() ? "Sáng nay" : Tin.xem ? "Ngày " + ngayGon(Tin.xem) : "Tin mới"}</h3>
        ${ds.map(t => `<article class="tin-1">${gap(t.link, `<small class="tin-ng">${esc(t.nguon || "")}${t.ngayDang ? ", " + esc(ngayGon(t.ngayDang)) : ""}</small><b>${esc(t.tieuDe)}</b>${t.tomTat ? `<span>${esc(t.tomTat)}</span>` : ""}`,
          `${mang(t.yChinh).length ? `<ul class="tin-y">${mang(t.yChinh).map(y => `<li>${dam(y)}</li>`).join("")}</ul>` : ""}${mang(t.tuKho).length ? `<p class="tin-tu"><b>Từ khó</b>${mang(t.tuKho).map(k => `<span>${dam(k)}</span>`).join("")}</p>` : ""}${t.voiBan ? `<p class="tin-ban"><b>Với bạn:</b> ${esc(t.voiBan)}</p>` : ""}${t.docTu ? `<p class="muted tin-doc">${esc(t.docTu)}</p>` : ""}<p><a class="tin-goc" href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${["tiktok", "youtube"].includes(t.muc) ? "Xem video" : "Đọc bản gốc"} ↗</a></p>`)}
          <button class="btn ${daLuu.has(t.link) ? "on" : ""}" data-act="tinLuu" data-id="${esc(t.link)}" aria-pressed="${daLuu.has(t.link)}">${daLuu.has(t.link) ? "Đã lưu" : "Lưu"}</button></article>`).join("")
        || `<p class="tin-trong">${!Tin.xong ? "Đang tải tin…" : Tin.loi ? "Chưa tải được tin. Kiểm tra mạng rồi mở lại." : Tin.xem === "luu" ? "Bạn chưa lưu tin nào." : "Không có tin mới ở mục này."}</p>`}${Tin.muc === "blog" && Tin.kho.nguon.length ? `<p class="theo-doi"><span>Đang theo dõi:</span>${Tin.kho.nguon.filter(b => b.loai === "web" && b.muc === "blog" && !b.tat).map(b => `<a href="${esc(b.link)}" target="_blank" rel="noopener noreferrer" title="${esc(b.moTa || "")}">${esc(b.ten)}</a>`).join("")}</p>` : ""}</section>
      <aside class="panel tin-ngay"><h3>Xem lại</h3>${Tin.ds.slice(0, 30).map((d, i) => nut(d, d === today() ? "Hôm nay, " + ngayGon(d) : ngayGon(d), Tin.ngay[d].length)).join("")}${nut("luu", "Đã lưu", l.length)}<p class="muted">Tin giữ trong 30 ngày. Tin đã lưu được giữ lại trên máy này.</p></aside></div></div>`;
  }
  // Trang Hôm nay: mỗi mục một tin trước, thiếu thì lấy thêm theo thứ tự
  const baTin = () => { const l = tinMoi(), da = new Set(), dau = ["claude", "chatgpt", "ai", "tiktok", "blog"].map(k => l.find(t => t.muc === k)).filter(Boolean); return [...dau, ...l].filter(t => !da.has(t) && da.add(t)).slice(0, 3); };
  const moNguon = mo => { ctx.suaUrl(); Tin.mo = mo; ctx.themUrl(); render(); main.scrollTop = 0; };
  const act = {
    ...Lab.act,
    tinNguon: () => moNguon(true), tinVe: () => moNguon(false),
    nguonThem: async () => {
      const link = $("#ngLink").value.trim(), ten = $("#ngTen").value.trim(), loai = doanLoai(link), o = $("#ngDong");
      if (!linkOk(link)) return toast("Link chưa đúng", "Link cần bắt đầu bằng https://");
      if (!ten) return toast("Chưa có tên nguồn");
      const goc = u => u.replace(/\/+$/, "").toLowerCase();
      if (Tin.kho.nguon.some(x => goc(x.link) === goc(link))) return toast("Nguồn này đã có trong danh sách");
      const v = { loai, ...(loai === "web" && { muc: $("#ngMuc").value }), ten, link, nhip: $("#ngNhip").value };
      o.value = "    { " + Object.entries(v).map(([k, x]) => `"${k}": ${JSON.stringify(x)}`).join(", ") + " },"; o.hidden = false;
      let ok = true; try { await navigator.clipboard.writeText(o.value); } catch (e) { ok = false; o.select(); }
      toast(ok ? "Đã copy" : "Hãy tự copy dòng trong ô", "Dán vào ngay dưới dòng \"nguon\": ["); ctx.moNgoai(SUA);
    },
    tinMuc: el => { Tin.muc = el.dataset.id; render(); },
    tinNgay: el => { Tin.xem = el.dataset.id; Tin.muc = "all"; render(); },
    tinLuu: el => {
      const l = luu(), i = l.findIndex(t => t.link === el.dataset.id);
      if (i >= 0) l.splice(i, 1); else { const t = Object.values(Tin.ngay).flat().find(t => t.link === el.dataset.id); if (t) l.unshift(t); }
      ghi("wind-tin-luu", l); render();
    },
    moTrang: el => { const [v, h] = el.dataset.id.split("|"); if (h && KHUNG[v]) muon[v] = h; switchView(v); },
    homTick: el => ctx.tickViec(el.dataset.id),
    homTin: () => { ghi("wind-tin-doc", daDoc() ? "" : moiNhat()); dauMoi(); render(); },
  };

  // ---------- Hôm nay ----------
  let bai = [], buoc = [];
  const layBai = async () => {
    try { const r = await fetch("lo-trinh/muc.json"); if (r.ok) buoc = await r.json(); } catch (e) { /* mở bằng file:// */ }
    try { const r = await fetch("system-design/muc.json"); if (r.ok) { bai = await r.json(); if (ctx.view() === "home") ctx.veLai(); } } catch (e) { /* mở bằng file:// */ } };
  function sd() { const t = doc("wsd-tien", {}), xong = bai.filter(b => (t[b[0]] || []).length >= b[2]).length, sau = bai.find(b => (t[b[0]] || []).length < b[2]); return { xong, sau, tong: bai.length }; }
  // Lộ trình AIE: tiến độ do trang con lưu ở localStorage
  function aie() { const t = doc("aie-progress", {}), xong = buoc.filter(b => ["done", "skip"].includes(t[b[0]])).length, sau = buoc.find(b => t[b[0]] === "now") || buoc.find(b => !t[b[0]]); return { xong, sau, tong: buoc.length }; }
  function home() {
    const td = today(), viec = [], s = sd(), l = aie(), st = S();
    if (tinMoi().length) viec.push({ ten: "Đọc tin sáng", phu: `${tinMoi().length} tin, bản ${ngayGon(moiNhat())}`, xong: daDoc(), act: "homTin", id: "", mo: "news" });
    ctx.viecHomNay().forEach(v => viec.push({ ...v, act: "homTick" }));
    const xong = viec.filter(v => v.xong).length;
    const iv = st.sessions.filter(x => x.courseId === Core.IV_COURSE), ivX = iv.filter(x => x.done).length;
    const tien = (ten, dem, p, phu, mo) => `<button class="hom-mon" data-act="moTrang" data-id="${mo}"><span class="hom-dong"><b>${ten}</b><span>${dem}</span></span><span class="bar"><i style="width:${p}%"></i></span><small>${esc(phu)}</small></button>`;
    main.innerHTML = `<div class="page hom">${H1("Mỗi ngày một chút", `${["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][new Date(td + "T00:00").getDay()]}, ${vnDate(td)}. ${viec.length ? (xong === viec.length ? "Hôm nay xong hết rồi." : `Còn ${viec.length - xong} việc, làm lần lượt từ trên xuống.`) : "Hôm nay chưa có việc nào."}`, `<button class="btn primary" data-act="addTask">+ Thêm việc</button>`)}
      <div class="hom-cot"><section class="panel"><h3>Việc hôm nay <span class="muted">${xong}/${viec.length}</span></h3>
        ${viec.map((v, i) => `<div class="hom-viec ${v.xong ? "xong" : ""}"><button class="hom-so" data-act="${v.act}" data-id="${esc(v.id)}" aria-pressed="${v.xong}" aria-label="Đánh dấu xong: ${esc(v.ten)}">${v.xong ? "✓" : i + 1}</button><div><b>${esc(v.ten)}</b><small>${esc(v.phu || "")}</small></div><button class="btn" data-act="moTrang" data-id="${v.mo}">Mở</button></div>`).join("")
        || `<p class="tin-trong">Thêm việc, hoặc mở Phỏng vấn Java để lịch học tự hiện ở đây.</p>`}</section>
      <section class="panel"><h3>Đang học tới đâu</h3>
        ${iv.length ? tien("Phỏng vấn Java", `${ivX}/${iv.length} chủ đề`, ivX / iv.length * 100, (n => n ? "Tiếp theo: " + n.what : "Đã học hết")(iv.filter(x => !x.done).sort((a, b) => (a.fixed || "").localeCompare(b.fixed || "")).find(x => (x.fixed || "") >= td) || iv.find(x => !x.done)), "java|#lich") : tien("Phỏng vấn Java", "", 0, "Mở để lấy lịch học", "java|#lich")}
        ${tien("Lộ trình AIE", l.tong ? `${l.xong}/${l.tong} mục` : "", l.tong ? l.xong / l.tong * 100 : 0, l.sau ? `Tuần ${l.sau[2]}: ${l.sau[1]}` : l.tong ? "Đã học hết" : "Mở lộ trình", "road")}
        ${tien("System Design", s.tong ? `${s.xong}/${s.tong} bài` : "", s.tong ? s.xong / s.tong * 100 : 0, s.sau ? "Tiếp theo: " + s.sau[1] : s.tong ? "Đã học hết" : "Mở khóa học", "sd|" + (s.sau ? `#${s.sau[0]}-1` : ""))}
        ${Lab.tong() ? tien("Lab thực hành", `${Lab.xong()}/${Lab.tong()} trường hợp`, Lab.xong() / Lab.tong() * 100, Lab.tiep(), "lab") : ""}</section></div>
      <section class="panel"><h3>Tin mới <button class="btn tiny" data-act="moTrang" data-id="news">Xem tất cả</button></h3>
        <div class="hom-tin">${baTin().map(t => `<div><small class="tin-ng">${esc(t.nguon || "")}${t.ngayDang ? ", " + esc(ngayGon(t.ngayDang)) : ""}</small><a href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${esc(t.tieuDe)}</a></div>`).join("") || `<p class="tin-trong">${Tin.xong ? "Chưa có tin." : "Đang tải tin…"}</p>`}</div></section></div>`;
  }

  // ---------- Mục "Học tập" trên điện thoại: mọi trang không có trong thanh dưới ----------
  function hub() {
    const o = (v, t, p) => `<button class="hub-o" data-act="moTrang" data-id="${v}">${icon(v)}<span><b>${t}</b><small>${p}</small></span></button>`;
    main.innerHTML = `<div class="page">${H1("Học tập", "Môn học và công cụ")}<div class="hub">
      ${o("java", "Phỏng vấn Java", "Lịch học, câu hỏi, thi thử")}<button class="hub-o" data-act="gLinkOpen" data-url="${esc($('.sidebar [data-view="hoi"]').dataset.url)}">${icon("hoi")}<span><b>Phỏng vấn thử Java ↗</b><small>Claude hỏi từng câu, chấm điểm, ghi lỗi sai</small></span></button>${o("sd", "System Design", "Bài học từng bước và khóa Git")}${o("road", "Lộ trình AIE", "24 tuần, 7 chặng, có ghi chú tiếng Việt")}${o("lab", "Lab thực hành", "Tự gây lỗi rồi sửa, từng trường hợp")}${o("study", "Môn học", "Môn tự tạo, nhiệm vụ, buổi học")}
      ${o("notes", "Ghi chú", "Ghi nhanh và tìm lại")}${o("habits", "Thói quen", "Tick mỗi ngày")}${o("focus", "Tập trung", "Pomodoro")}${o("money", "Chi tiêu", "Thu chi trong tháng")}${o("settings", "Cài đặt", "Giao diện, sao lưu, tài khoản")}</div></div>`;
  }

  function batDau() {
    layTin(); layBai(); Lab.tai();
    setInterval(() => { if (!document.hidden) layTin(); }, 30 * 60 * 1000);
    // Đã từng mở Phỏng vấn Java: tải ngầm để lịch hôm nay có sẵn
    if (doc("wind-java", 0)) setTimeout(() => moKhung("java"), 600);
  }
  return { home, news, hub, lab: Lab.ve, hien, act, javaDoi, batDau, laKhung: v => !!KHUNG[v], moTai: (v, h) => { if (KHUNG[v]) muon[v] = h; Tin.mo = v === "news" && h === "#nguon"; if (v === "lab") Lab.mo(h.slice(1)); }, veDau: v => { if (v === "news") Tin.mo = false; if (v === "lab") Lab.mo(""); }, hashCon: v => v === "lab" ? Lab.hash() : v === "news" ? (Tin.mo ? "#nguon" : "") : KHUNG[v] ? muon[v] ?? hashCon(v) ?? "" : "", doiMau: () => Object.values(khung).forEach(mauKhung) };
};
