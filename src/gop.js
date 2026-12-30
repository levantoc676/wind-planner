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

  // ---------- Khóa bằng tài khoản Google (chỉ bản web) ----------
  // Tin tức, Phỏng vấn Java, System Design mở tự do; các trang còn lại cần đăng nhập. Nội dung Ý tưởng do máy chủ giữ (api/rieng.js).
  // Bản .exe chạy trên máy của mình nên không khóa Planner; mở thử ở localhost cũng vậy.
  const MO = ["home", "news", "hub", "java", "sd", "road"];
  const Khoa = { can: location.protocol.startsWith("http") && !ctx.isTauri() && !["localhost", "127.0.0.1"].includes(location.hostname), ok: false, xong: false, loi: "", email: "", clientId: "" };
  const dangKhoa = () => Khoa.can && !Khoa.ok, biKhoa = v => dangKhoa() && !MO.includes(v);
  const veKhoa = () => { document.documentElement.classList.toggle("khoa", dangKhoa()); const e = $("#dangXuat"); if (e) e.hidden = !(Khoa.can && Khoa.ok); };
  veKhoa();
  async function hoiKhoa() {
    if (!Khoa.can) return;
    try {
      const r = await fetch("/api/dang-nhap", { cache: "no-store" }), o = await r.json();
      Object.assign(Khoa, { ok: r.ok && o.ok === true, email: o.email || "", clientId: o.clientId || "", loi: r.ok ? "" : "Phần đăng nhập chưa được cài trên máy chủ." });
    } catch (e) { Khoa.loi = "Chưa kiểm tra được đăng nhập. Xem lại mạng rồi tải lại trang."; }
    Khoa.xong = true; veKhoa(); render();
  }
  let gsi = null;
  const napGsi = () => gsi ||= new Promise((ok, no) => { const e = document.createElement("script"); e.src = "https://accounts.google.com/gsi/client"; e.onload = ok; e.onerror = () => { gsi = null; no(new Error("gsi")); }; document.head.append(e); });
  async function nhanGoogle({ credential }) {
    const bao = t => { const e = $("#khoaLoi"); if (e) e.textContent = t; };
    bao("Đang kiểm tra…");
    try {
      const r = await fetch("/api/dang-nhap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential }) }), o = await r.json();
      if (r.ok && o.ok) { Object.assign(Khoa, { ok: true, email: o.email, loi: "" }); veKhoa(); return render(); }
      bao(o.loi === "email" ? "Tài khoản này không có quyền xem. Hãy chọn đúng tài khoản Google của bạn." : "Google chưa xác nhận được. Hãy thử lại.");
    } catch (e) { bao("Không gửi được. Xem lại mạng rồi thử lại."); }
  }
  const theKhoa = (ten, mo) => `<section class="panel khoa-the"><h3>${ten}</h3><p>${mo}</p><div id="nutGoogle"></div><p id="khoaLoi" role="status">${esc(Khoa.loi || (Khoa.xong ? "" : "Đang kiểm tra đăng nhập…"))}</p></section>`;
  async function ganNut() {
    if (!Khoa.xong || !Khoa.clientId || !$("#nutGoogle")) return;
    try {
      await napGsi();
      const o = $("#nutGoogle"); if (!o || o.childElementCount) return;
      if (!Khoa.da) { google.accounts.id.initialize({ client_id: Khoa.clientId, callback: nhanGoogle }); Khoa.da = true; }
      google.accounts.id.renderButton(o, { theme: "outline", size: "large", shape: "pill", text: "signin_with", locale: "vi" });
    } catch (e) { const l = $("#khoaLoi"); if (l) l.textContent = "Không tải được nút đăng nhập của Google. Xem lại mạng hoặc tiện ích chặn quảng cáo."; }
  }
  function trangKhoa() {
    main.innerHTML = `<div class="page">${H1("Cần đăng nhập", "Phần này chỉ chủ web xem được")}${theKhoa("Đăng nhập bằng Google", "Tin tức, Phỏng vấn Java và System Design vẫn xem được mà không cần đăng nhập.")}</div>`;
    ganNut();
  }
  async function dangXuat() {
    try { await fetch("/api/dang-nhap", { method: "DELETE" }); } catch (e) { return toast("Chưa đăng xuất được", "Xem lại mạng rồi thử lại"); }
    try { google.accounts.id.disableAutoSelect(); } catch (e) { /* chưa tải nút Google */ }
    location.reload(); // bỏ hết nội dung riêng đang nằm trong trang
  }

  // ---------- Khung chứa ba trang con ----------
  // Tên file là trang.html (không phải index.html) để đường dẫn tương đối vẫn đúng khi Vercel bỏ đuôi .html
  const KHUNG = { java: ["Phỏng vấn Java", "phong-van/trang.html"], sd: ["System Design", "system-design/trang.html"], road: ["Lộ trình AIE", "lo-trinh/trang.html"], ideas: ["Ý tưởng", "y-tuong/trang.html"] };
  const khung = {};
  function moKhung(k, hash) {
    let f = khung[k];
    if (!f) {
      f = khung[k] = document.createElement("iframe");
      f.className = "khung"; f.title = KHUNG[k][0]; f.hidden = true;
      f.allow = "microphone; clipboard-write; screen-wake-lock";
      f.src = KHUNG[k][1] + (hash || "");
      f.addEventListener("load", () => { mauKhung(f); if (k === "java") javaDoi(); });
      main.after(f);
    } else if (hash) try { f.contentWindow.location.hash = hash; } catch (e) { /* chưa tải xong */ }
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
    const la = !!KHUNG[view] && !biKhoa(view) && !(view === "ideas" && ctx.isTauri());
    if (la) { const f = moKhung(view); if (view === "java" && !doc("wind-java", 0)) ghi("wind-java", 1); mauKhung(f); }
    Object.entries(khung).forEach(([k, f]) => { f.hidden = k !== view; });
    main.hidden = la;
    if (la) return true;
    if (biKhoa(view)) { trangKhoa(); return true; }
    if (view === "ideas") { main.innerHTML = `<div class="page">${H1("Ý tưởng", "Mục này được khóa bằng tài khoản Google nên chỉ xem trên web")}<section class="panel"><p>Mở trong trình duyệt: <a href="https://wind-planner.vercel.app/app" target="_blank" rel="noopener noreferrer">wind-planner.vercel.app/app</a></p></section></div>`; return true; }
    return false;
  }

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
  const MUC = [["all", "Tất cả"], ["claude", "Claude"], ["chatgpt", "ChatGPT"], ["ai", "AI chung"], ["blog", "Blog chuyên gia"], ["tiktok", "Video TikTok"]];
  const Tin = { ngay: {}, ds: [], loi: false, xong: false, muc: "all", xem: "", blog: [] };
  const linkOk = u => /^https:\/\/[^\s"'<>]+$/.test(u || "");
  async function layTin() {
    const goc = location.protocol.startsWith("http") && !ctx.isTauri() ? ["data/"] : [WEB, "data/"];
    const kq = await Promise.all(NGUON.map(async f => {
      for (const g of goc) try { const r = await fetch(g + f, { cache: "no-cache" }); if (r.ok) return await r.json(); } catch (e) { /* thử nguồn sau */ }
      return null;
    }));
    for (const g of goc) try { const r = await fetch(g + "nguon-blog.json", { cache: "no-cache" }); if (r.ok) { Tin.blog = (await r.json()).filter(b => b && b.ten && linkOk(b.link)); break; } } catch (e) { /* bỏ qua */ }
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
  function news() {
    if (moiNhat()) { ghi("wind-tin-doc", moiNhat()); dauMoi(); }
    const l = luu(), daLuu = new Set(l.map(t => t.link)), nguon = Tin.xem === "luu" ? l : Tin.ngay[Tin.xem] || [];
    const ds = nguon.filter(t => Tin.muc === "all" || t.muc === Tin.muc);
    const nut = (d, ten, n) => `<button data-act="tinNgay" data-id="${d}" class="${Tin.xem === d ? "on" : ""}" aria-pressed="${Tin.xem === d}"><span>${ten}</span><small>${n} tin</small></button>`;
    main.innerHTML = `<div class="page tin">${H1("Tin tức", moiNhat() ? `Cập nhật khoảng 6 giờ mỗi sáng. Bản mới nhất: ${ngayGon(moiNhat())}` : "Cập nhật khoảng 6 giờ mỗi sáng")}
      <div class="chips" role="group" aria-label="Lọc tin">${MUC.map(([k, t]) => `<button data-act="tinMuc" data-id="${k}" class="${Tin.muc === k ? "on" : ""}" aria-pressed="${Tin.muc === k}">${t} ${k === "all" ? nguon.length : nguon.filter(x => x.muc === k).length}</button>`).join("")}</div>
      <div class="tin-cot"><section class="panel"><h3>${Tin.xem === "luu" ? "Tin đã lưu" : Tin.xem === today() ? "Sáng nay" : Tin.xem ? "Ngày " + ngayGon(Tin.xem) : "Tin mới"}</h3>
        ${ds.map(t => `<article class="tin-1"><div><small class="tin-ng">${esc(t.nguon || "")}${t.ngayDang ? ", " + esc(ngayGon(t.ngayDang)) : ""}</small>
          <a href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${esc(t.tieuDe)}</a>${t.tomTat ? `<p>${esc(t.tomTat)}</p>` : ""}${t.voiBan ? `<p class="muted">Với bạn: ${esc(t.voiBan)}</p>` : ""}</div>
          <button class="btn ${daLuu.has(t.link) ? "on" : ""}" data-act="tinLuu" data-id="${esc(t.link)}" aria-pressed="${daLuu.has(t.link)}">${daLuu.has(t.link) ? "Đã lưu" : "Lưu"}</button></article>`).join("")
        || `<p class="tin-trong">${!Tin.xong ? "Đang tải tin…" : Tin.loi ? "Chưa tải được tin. Kiểm tra mạng rồi mở lại." : Tin.xem === "luu" ? "Bạn chưa lưu tin nào." : "Không có tin mới ở mục này."}</p>`}${Tin.muc === "blog" && Tin.blog.length ? `<p class="theo-doi"><span>Đang theo dõi:</span>${Tin.blog.map(b => `<a href="${esc(b.link)}" target="_blank" rel="noopener noreferrer" title="${esc(b.moTa || "")}">${esc(b.ten)}</a>`).join("")}</p>` : ""}</section>
      <aside class="panel tin-ngay"><h3>Xem lại</h3>${Tin.ds.slice(0, 30).map((d, i) => nut(d, d === today() ? "Hôm nay, " + ngayGon(d) : ngayGon(d), Tin.ngay[d].length)).join("")}${nut("luu", "Đã lưu", l.length)}<p class="muted">Tin giữ trong 30 ngày. Tin đã lưu được giữ lại trên máy này.</p></aside></div></div>`;
  }
  // Trang Hôm nay: mỗi mục một tin trước, thiếu thì lấy thêm theo thứ tự
  const baTin = () => { const l = tinMoi(), da = new Set(), dau = ["claude", "chatgpt", "ai", "tiktok", "blog"].map(k => l.find(t => t.muc === k)).filter(Boolean); return [...dau, ...l].filter(t => !da.has(t) && da.add(t)).slice(0, 3); };
  const act = {
    tinMuc: el => { Tin.muc = el.dataset.id; render(); },
    tinNgay: el => { Tin.xem = el.dataset.id; Tin.muc = "all"; render(); },
    tinLuu: el => {
      const l = luu(), i = l.findIndex(t => t.link === el.dataset.id);
      if (i >= 0) l.splice(i, 1); else { const t = Object.values(Tin.ngay).flat().find(t => t.link === el.dataset.id); if (t) l.unshift(t); }
      ghi("wind-tin-luu", l); render();
    },
    moTrang: el => { const [v, h] = el.dataset.id.split("|"); switchView(v); if (h && KHUNG[v]) moKhung(v, h); },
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
<<<<<<< HEAD
    const td = today(), viec = [], s = sd(), st = S(), kh = dangKhoa();
=======
    const td = today(), viec = [], s = sd(), l = aie(), st = S();
>>>>>>> main
    if (tinMoi().length) viec.push({ ten: "Đọc tin sáng", phu: `${tinMoi().length} tin, bản ${ngayGon(moiNhat())}`, xong: daDoc(), act: "homTin", id: "", mo: "news" });
    if (!kh) ctx.viecHomNay().forEach(v => viec.push({ ...v, act: "homTick" }));
    const xong = viec.filter(v => v.xong).length;
    const iv = kh ? [] : st.sessions.filter(x => x.courseId === Core.IV_COURSE), ivX = iv.filter(x => x.done).length;
    const tien = (ten, dem, p, phu, mo) => `<button class="hom-mon" data-act="moTrang" data-id="${mo}"><span class="hom-dong"><b>${ten}</b><span>${dem}</span></span><span class="bar"><i style="width:${p}%"></i></span><small>${esc(phu)}</small></button>`;
    main.innerHTML = `<div class="page hom">${H1("Mỗi ngày một chút", `${["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][new Date(td + "T00:00").getDay()]}, ${vnDate(td)}. ${kh ? "Đăng nhập để xem việc hôm nay." : viec.length ? (xong === viec.length ? "Hôm nay xong hết rồi." : `Còn ${viec.length - xong} việc, làm lần lượt từ trên xuống.`) : "Hôm nay chưa có việc nào."}`, kh ? "" : `<button class="btn primary" data-act="addTask">+ Thêm việc</button>`)}
      <div class="hom-cot">${kh ? theKhoa("Việc hôm nay", "Planner, Ghi chú, Chi tiêu và Ý tưởng cần đăng nhập. Tin tức và bài học thì không.") : `<section class="panel"><h3>Việc hôm nay <span class="muted">${xong}/${viec.length}</span></h3>
        ${viec.map((v, i) => `<div class="hom-viec ${v.xong ? "xong" : ""}"><button class="hom-so" data-act="${v.act}" data-id="${esc(v.id)}" aria-pressed="${v.xong}" aria-label="Đánh dấu xong: ${esc(v.ten)}">${v.xong ? "✓" : i + 1}</button><div><b>${esc(v.ten)}</b><small>${esc(v.phu || "")}</small></div><button class="btn" data-act="moTrang" data-id="${v.mo}">Mở</button></div>`).join("")
        || `<p class="tin-trong">Thêm việc, hoặc mở Phỏng vấn Java để lịch học tự hiện ở đây.</p>`}</section>`}
      <section class="panel"><h3>Đang học tới đâu</h3>
        ${iv.length ? tien("Phỏng vấn Java", `${ivX}/${iv.length} chủ đề`, ivX / iv.length * 100, (n => n ? "Tiếp theo: " + n.what : "Đã học hết")(iv.filter(x => !x.done).sort((a, b) => (a.fixed || "").localeCompare(b.fixed || "")).find(x => (x.fixed || "") >= td) || iv.find(x => !x.done)), "java|#lich") : tien("Phỏng vấn Java", "", 0, "Mở để lấy lịch học", "java|#lich")}
        ${tien("Lộ trình AIE", l.tong ? `${l.xong}/${l.tong} mục` : "", l.tong ? l.xong / l.tong * 100 : 0, l.sau ? `Tuần ${l.sau[2]}: ${l.sau[1]}` : l.tong ? "Đã học hết" : "Mở lộ trình", "road")}
        ${tien("System Design", s.tong ? `${s.xong}/${s.tong} bài` : "", s.tong ? s.xong / s.tong * 100 : 0, s.sau ? "Tiếp theo: " + s.sau[1] : s.tong ? "Đã học hết" : "Mở khóa học", "sd|" + (s.sau ? `#${s.sau[0]}-1` : ""))}</section></div>
      <section class="panel"><h3>Tin mới <button class="btn tiny" data-act="moTrang" data-id="news">Xem tất cả</button></h3>
        <div class="hom-tin">${baTin().map(t => `<div><small class="tin-ng">${esc(t.nguon || "")}${t.ngayDang ? ", " + esc(ngayGon(t.ngayDang)) : ""}</small><a href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${esc(t.tieuDe)}</a></div>`).join("") || `<p class="tin-trong">${Tin.xong ? "Chưa có tin." : "Đang tải tin…"}</p>`}</div></section></div>`;
    if (kh) ganNut();
  }

  // ---------- Mục "Học tập" trên điện thoại: mọi trang không có trong thanh dưới ----------
  function hub() {
    const o = (v, t, p) => `<button class="hub-o" data-act="moTrang" data-id="${v}">${icon(v)}<span><b>${t}</b><small>${p}</small></span></button>`;
    main.innerHTML = `<div class="page">${H1("Học tập", "Môn học và công cụ")}<div class="hub">
      ${o("java", "Phỏng vấn Java", "Lịch học, câu hỏi, thi thử")}${o("sd", "System Design", "Bài học từng bước và khóa Git")}${o("road", "Lộ trình AIE", "24 tuần, 7 chặng, có ghi chú tiếng Việt")}${o("study", "Môn học", "Môn tự tạo, nhiệm vụ, buổi học")}
      ${o("notes", "Ghi chú", "Ghi nhanh và tìm lại")}${o("habits", "Thói quen", "Tick mỗi ngày")}${o("focus", "Tập trung", "Pomodoro")}${o("money", "Chi tiêu", "Thu chi trong tháng")}${o("settings", "Cài đặt", "Giao diện, sao lưu, tài khoản")}</div></div>`;
  }

  function batDau() {
    layTin(); layBai(); hoiKhoa();
    setInterval(() => { if (!document.hidden) layTin(); }, 30 * 60 * 1000);
    // Đã từng mở Phỏng vấn Java: tải ngầm để lịch hôm nay có sẵn
    if (doc("wind-java", 0)) setTimeout(() => moKhung("java"), 600);
  }
  return { home, news, hub, hien, act, javaDoi, batDau, dangKhoa, dangXuat, doiMau: () => Object.values(khung).forEach(mauKhung) };
};
