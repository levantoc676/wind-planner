/* Cắt SFX từ video: lấy video từ link, chọn đoạn trên dải thời gian, tạo video từng tiếng, chuyển sang MP3.
   Máy chủ /api/tai-tieng chỉ lấy video từ link. Cắt, gộp, bỏ nhạc nền, nén đều làm trong trình duyệt. */
const TAI_TIENG = (() => {
  const RATE = 44100, KHUNG = 441;   // mỗi khung 10 ms
  const API = /(^|\.)vercel\.app$/.test(location.hostname) ? "/api/tai-tieng" : "https://wind-planner.vercel.app/api/tai-tieng";
  const so = n => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

  /* ----- tính toán, không đụng tới giao diện ----- */
  // Độ to từng khung 10 ms, tính bằng dB so với chỗ to nhất
  function doTo(kenh) {
    const n = Math.ceil(kenh[0].length / KHUNG), r = new Float32Array(n);
    let max = 1e-9;
    for (let i = 0; i < n; i++) {
      let t = 0, d = 0;
      for (const k of kenh) for (let j = i * KHUNG; j < Math.min(k.length, (i + 1) * KHUNG); j++) { t += k[j] * k[j]; d++; }
      r[i] = Math.sqrt(t / Math.max(1, d)); if (r[i] > max) max = r[i];
    }
    return r.map(x => 20 * Math.log10(Math.max(x, 1e-9) / max));
  }
  // Các đoạn có tiếng [giây đầu, giây cuối]. Chỗ lặng ngắn hơn `lang` giây thì coi như cùng một tiếng
  function timDoan(db, nguong, lang = .12) {
    const ds = []; let bd = -1, cuoi = -1;
    db.forEach((x, i) => {
      if (x < nguong) return;
      if (bd >= 0 && (i - cuoi) / 100 > lang) { ds.push([bd / 100, (cuoi + 1) / 100]); bd = i; }
      if (bd < 0) bd = i;
      cuoi = i;
    });
    if (bd >= 0) ds.push([bd / 100, (cuoi + 1) / 100]);
    return ds.filter(d => d[1] - d[0] >= .05);
  }
  // Thử nhiều mức, lấy mức ra nhiều tiếng ngắn nhất
  function tuDong(db) {
    let tot = -40, diem = -1;
    for (const n of [-40, -35, -45, -30, -50, -25, -20]) {
      const d = timDoan(db, n).filter(x => x[1] - x[0] <= 6).length;
      if (d > diem) { diem = d; tot = n; }
    }
    return tot;
  }
  /* Độ đổi của hình ở từng khung. `khac[i][k]` là khung i khác khung trước bao nhiêu ở ô k, mỗi hàng có `cot` ô.
     Mỗi hàng so với chính nó lúc bình thường: dòng chữ nhỏ đổi tên vẫn thấy, còn dải sóng âm chạy ngang suốt thì bỏ qua */
  function doDoi(khac, cot) {
    const diem = khac.map(() => 0), so = khac[0]?.length || 0, giua = (x, p) => x.sort((a, b) => a - b)[Math.floor(x.length * p)] || 0;
    for (let dau = 0; dau < so; dau += cot) {
      const dem = khac.map(() => 0);
      for (let k = dau; k < dau + cot; k++) { const nguong = 5 + 4 * giua(khac.map(x => x[k]), .5); khac.forEach((x, i) => { if (i && x[k] > nguong) dem[i]++; }); }
      const quen = 2 * giua([...dem], .75);
      dem.forEach((x, i) => { diem[i] += Math.max(0, x - quen); });
    }
    return diem;
  }
  /* Các mốc hình đổi, tính bằng giây. `it` là số ô ít nhất phải đổi cùng lúc */
  function doiCanh(diem, nhip, it = 3) {
    const nen = 3 * ([...diem].sort((a, b) => a - b)[diem.length >> 1] || 0), ra = [];
    let dinh = -1, cuoi = -99;
    const chot = () => { if (dinh > 0) ra.push(dinh / nhip); dinh = -1; };
    diem.forEach((x, i) => {
      if (x < it || x <= nen) return;
      if (i - cuoi > Math.max(1, nhip * .25)) { chot(); dinh = i; } else if (x > diem[dinh]) dinh = i;
      cuoi = i;
    });
    chot(); return ra;
  }
  /* Mỗi cảnh một tiếng: chỉnh mốc đổi cảnh về chỗ lặng nhất ngay cạnh, rồi bỏ khoảng lặng hai đầu */
  function theoCanh(db, canh, nguong = -45) {
    const moc = [0, ...canh.map(t => {
      const g = Math.round(t * 100); let tot = g, thap = Infinity;
      for (let i = Math.max(1, g - 20); i <= Math.min(db.length - 2, g + 12); i++) { const x = db[i - 1] + db[i] + db[i + 1]; if (x < thap) { thap = x; tot = i; } }
      return tot;
    }), db.length], ra = [];
    for (let i = 1; i < moc.length; i++) {
      let a = moc[i - 1], b = moc[i];
      while (a < b && db[a] < nguong) a++;
      while (b > a && db[b - 1] < nguong) b--;
      if (b - a >= 5) ra.push([a / 100, b / 100]);
    }
    return ra;
  }

  function cat(kenh, [a, b]) {
    const dau = Math.max(0, Math.round((a - .02) * RATE)), het = Math.min(kenh[0].length, Math.round((b + .05) * RATE));
    return kenh.map(k => {
      const x = k.slice(dau, het), v = Math.min(220, x.length >> 2), r = Math.min(880, x.length >> 2);
      for (let i = 0; i < v; i++) x[i] *= i / v;
      for (let i = 0; i < r; i++) x[x.length - 1 - i] *= i / r;
      return x;
    });
  }
  function mp3(kenh) {
    const enc = new lamejs.Mp3Encoder(kenh.length, RATE, 320), ra = [];
    const s16 = kenh.map(k => Int16Array.from(k, x => Math.max(-1, Math.min(1, x)) * 32767));
    for (let i = 0; i < s16[0].length; i += 1152) { const o = enc.encodeBuffer(...s16.map(k => k.subarray(i, i + 1152))); if (o.length) ra.push(new Uint8Array(o)); }
    const o = enc.flush(); if (o.length) ra.push(new Uint8Array(o));
    return new Blob(ra, { type: "audio/mpeg" });
  }
  const BANG = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = BANG[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  // Gói nhiều file vào một .zip, không nén vì MP3 đã nén sẵn
  function zip(files) {
    const p = [], tt = []; let vt = 0;
    for (const [ten, b] of files) {
      const t = new TextEncoder().encode(ten), chung = [20, 0x800, 0, 0, 0x5C21], c = crc(b);
      const h = (ky, them, dv) => { const v = new DataView(new ArrayBuffer(dv)); v.setUint32(0, ky, true); let i = 4; if (them) { v.setUint16(i, 20, true); i += 2; } for (const x of chung) { v.setUint16(i, x, true); i += 2; } for (const x of [c, b.length, b.length]) { v.setUint32(i, x, true); i += 4; } v.setUint16(i, t.length, true); if (them) v.setUint32(42, vt, true); return new Uint8Array(v.buffer); };
      tt.push(h(0x02014b50, true, 46), t);
      const d = h(0x04034b50, false, 30); p.push(d, t, b); vt += d.length + t.length + b.length;
    }
    const dai = tt.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dai, true); e.setUint32(16, vt, true);
    return new Blob([...p, ...tt, new Uint8Array(e.buffer)], { type: "application/zip" });
  }
  const tenFile = t => String(t || "").replace(/^.*?\|\s*/, m => /shares|comments|views|reactions/i.test(m) ? "" : m).normalize("NFC").replace(/[^\p{L}\p{N} _-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 50).trim() || "am-thanh";
  function taiVe(blob, ten) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* ----- link đã dán ----- */
  // Bỏ phần theo dõi (mibextid, igsh, fbclid…), chỉ giữ mã video của YouTube và Facebook watch
  function sachLink(l) {
    try { const u = new URL(l.trim()); if (!/^https?:$/.test(u.protocol)) return ""; const v = u.searchParams.get("v"); return u.origin + u.pathname + (v ? "?v=" + encodeURIComponent(v) : ""); } catch { return ""; }
  }
  const KHO = "wind-link-mp3";
  const docLink = () => { try { const x = JSON.parse(localStorage.getItem(KHO)); return Array.isArray(x) ? x : []; } catch { return []; } };
  const ghiLink = x => { try { localStorage.setItem(KHO, JSON.stringify(x.slice(0, 200))); } catch {} };

  /* ----- khung hình ----- */
  // So một khung với khung trước nó, theo từng ô 8x8 điểm ảnh
  function soKhung() {
    let truoc;
    return ({ data: p, width: w, height: h }) => {
      const cot = Math.ceil(w / 8), o = new Array(cot * Math.ceil(h / 8)).fill(0), nay = new Uint8Array(w * h);
      for (let j = 0; j < nay.length; j++) { nay[j] = (p[j * 4] + 2 * p[j * 4 + 1] + p[j * 4 + 2]) >> 2; if (truoc) o[(j / w >> 3) * cot + (j % w >> 3)] += Math.abs(nay[j] - truoc[j]) / 64; }
      truoc = nay; return o;
    };
  }
  // Tua video lấy từng khung, ghép vào một tấm ảnh
  async function hinhTuFile(file) {
    const v = document.createElement("video"), url = URL.createObjectURL(file);
    v.muted = v.playsInline = true; v.preload = "auto";
    const doi1 = (ten, ms) => new Promise((ok, hong) => { const h = setTimeout(hong, ms); v.addEventListener(ten, () => { clearTimeout(h); ok(); }, { once: true }); v.addEventListener("error", hong, { once: true }); });
    try {
      const cho = doi1("loadeddata", 15000); v.src = url; v.load(); v.play().catch(() => {}); await cho; v.pause();
      if (!v.videoWidth) return null;
      const nhip = Math.min(10, 300 / v.duration), so = Math.max(1, Math.floor(v.duration * nhip)), cot = 20, w = 144, h = Math.round(w * v.videoHeight / v.videoWidth), hang = Math.ceil(so / cot);
      const c = Object.assign(document.createElement("canvas"), { width: w * cot, height: h * hang }), g = c.getContext("2d", { willReadFrequently: true }), khac = [], so1 = soKhung();
      for (let i = 0; i < so; i++) {
        const xong = doi1("seeked", 5000); v.currentTime = (i + .01) / nhip; await xong;
        const x = i % cot * w, y = (i / cot | 0) * h; g.drawImage(v, x, y, w, h);
        khac.push(so1(g.getImageData(x, y, w, h)));
      }
      const b = await new Promise(k => c.toBlob(k, "image/jpeg", .8));
      return { url: URL.createObjectURL(b), anh: c, nhip, so, cot, hang, ti: h / w, diem: doDoi(khac, 18) };
    } catch { return null; } finally { URL.revokeObjectURL(url); }
  }

  /* ----- giao diện ----- */
  const TEN_BAN = { goc: "Bản gốc", sfx: "Chỉ hiệu ứng", nhac: "Nhạc", noi: "Giọng nói" };
  const gio2 = t => t.toFixed(2).replace(".", ",") + " s";
  const gio = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0").replace(".", ",")}`;

  // Gộp các đoạn đã chọn thành một đoạn liền, từ đầu đoạn sớm nhất đến cuối đoạn muộn nhất
  function gop(ds) {
    const x = ds.filter(d => d.chon && !d.khoa); if (x.length < 2) return ds;
    const a = Math.min(...x.map(d => d.a)), b = Math.max(...x.map(d => d.b));
    if (ds.some(d => d.khoa && d.b > a && d.a < b)) return null;   // có đoạn đã khoá nằm giữa
    return [...ds.filter(d => d.b <= a || d.a >= b), { a, b, ten: x.find(d => d.ten)?.ten || "", chon: false }].sort((m, n) => m.a - n.a);
  }
  // Cắt đôi đoạn đang nằm dưới vạch
  function catDoi(ds, t) {
    const i = ds.findIndex(d => !d.khoa && t > d.a + .04 && t < d.b - .04); if (i < 0) return null;
    return [...ds.slice(0, i), { ...ds[i], b: t }, { ...ds[i], a: t, ten: "" }, ...ds.slice(i + 1)];
  }

  // Đổi sang danh sách mới nhưng giữ nguyên các đoạn đã khoá, bỏ đoạn mới nào đè lên chúng
  function giuKhoa(cu, moi) {
    const k = cu.filter(d => d.khoa); if (!k.length) return moi;
    return [...k, ...moi.filter(m => !k.some(d => m.b > d.a + .001 && m.a < d.b - .001)).map(m => ({ ...m, khoa: false }))].sort((x, y) => x.a - y.a);
  }

  function gan(e) {
    e.innerHTML = `<h2>Cắt SFX từ video</h2><p>Dán link reel hoặc video công khai (Facebook, TikTok, Instagram, YouTube), tối đa 3 phút. Chọn đoạn rồi tạo MP3 từng tiếng.</p>
      <form class="tt-f"><input type="url" name="link" required placeholder="https://www.facebook.com/share/r/…" aria-label="Link reel hoặc video" autocomplete="off"><button class="tai">Lấy video</button></form>
      <label class="tt-file">Hoặc chọn file có sẵn trên máy <input type="file" accept="audio/*,video/*"></label>
      <p class="tt-bao" role="status" aria-live="polite"></p>
      <div class="tt-kq" hidden>
        <h3 data-o="ten"></h3><div data-o="xem"></div>
        <div class="tt-hang"><button data-l="taimp3">⬇ Tải MP3 cả bài</button><button data-l="hien" aria-pressed="false">Xem video</button><button data-l="taivideo">⬇ Tải video</button></div>
        <h3>1. Chọn đoạn</h3>
        <div class="tt-hang tt-lenh"><button data-l="phat">▶ Phát</button><button data-l="cat">✂ Cắt tại vạch</button><button data-l="them">＋ Thêm đoạn</button><button data-l="gop">Gộp</button><button data-l="xoa">Xoá</button><button data-l="lui">↶ Hoàn tác</button><button data-l="khoa">🔓 Khoá hết</button><button data-l="nho" aria-label="Thu nhỏ dải thời gian">−</button><button data-l="to" aria-label="Phóng to dải thời gian">＋</button><output></output></div>
        <div class="tt-cuon"><div class="tt-dai"><div class="tt-thuoc" aria-hidden="true"></div><canvas class="tt-phim"></canvas><canvas class="tt-song"></canvas><div class="tt-doan"></div><i class="tt-vach"></i></div></div>
        <div class="tt-sua" hidden></div>
        <p class="tt-goi">Vuốt ngang để xem hết dải. Chạm một đoạn để sửa đoạn đó: lúc này hai mép mới kéo được. Chạm số để tick, tick nhiều đoạn rồi bấm Gộp. Bấm 🔓 để khoá đoạn đã ưng.</p>
        <div class="tt-hang tt-cach"><span>Tự tách lại:</span><button data-l="hinh">Theo hình</button><button data-l="tieng">Theo tiếng</button><label class="tt-nhay">Ít <input type="range" step="1" aria-label="Độ nhạy khi tự tách"> Nhiều</label></div>
        <label class="tt-het"><input type="checkbox"> Chọn hết</label><ul class="tt-ds"></ul>
        <h3>2. Bỏ nhạc nền (nếu có)</h3><div data-o="ai"></div>
        <h3>3. Tạo MP3</h3><div class="tt-hang"><button class="tai" data-l="tao"></button></div><div data-o="clip"></div>
      </div>
      <details class="tt-link"><summary></summary><ul></ul></details>`;
    const q = s => e.querySelector(s), bao = q(".tt-bao"), kq = q(".tt-kq"), f = q("form"), nut = f.querySelector("button"), o = t => q(`[data-o=${t}]`), l = t => q(`[data-l=${t}]`);
    let kenh, db, ds = [], cu = [], sua = -1, ten = "", ban = {}, chon = "goc", tho, hinh = null, cach = "tieng", luot = 0, pxs = 40, dai = 0, media, goc, coHinh = false, den = null, ctx, nguon, clips = [];
    const noi = (t, loi) => { bao.textContent = t; bao.classList.toggle("loi", !!loi); };
    const nghi = () => new Promise(r => setTimeout(r, 30));

    /* --- link đã lưu: danh sách chung trong data/link-da-luu.json, cộng với link dán trên máy này --- */
    let chung = [];
    function veLink() {
      const co = new Set(), rieng = docLink(), x = [...rieng, ...chung].filter(y => y && sachLink(y.link || "") && !co.has(y.link) && co.add(y.link)), d = q(".tt-link"); d.hidden = !x.length;
      d.querySelector("summary").textContent = `Link đã lưu (${x.length})`;
      d.querySelector("ul").replaceChildren(...x.map(y => {
        const li = document.createElement("li"), a = Object.assign(document.createElement("a"), { href: y.link, target: "_blank", rel: "noopener", textContent: y.ten || chung.find(c => c.link === y.link)?.ten || y.link }), n = document.createElement("small");
        n.textContent = [new URL(y.link).hostname.replace(/^www\./, ""), y.ngay && y.ngay.split("-").reverse().join("/")].filter(Boolean).join(" · ");
        li.append(a, n, Object.assign(document.createElement("button"), { type: "button", textContent: "Mở để cắt", onclick: () => { f.link.value = y.link; f.requestSubmit(); e.scrollIntoView({ block: "start" }); } }));
        if (rieng.some(c => c.link === y.link) && !chung.some(c => c.link === y.link)) li.append(Object.assign(document.createElement("button"), { type: "button", textContent: "Xoá", onclick: () => { ghiLink(docLink().filter(c => c.link !== y.link)); veLink(); } }));
        return li;
      }));
    }
    function luuLink(link, tenVideo) {
      const k = sachLink(link); if (!k) return;
      const c = docLink(), cu = c.find(x => x.link === k), n = new Date();
      ghiLink([{ link: k, ten: tenVideo || cu?.ten || "", ngay: cu?.ngay || [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, "0")).join("-") }, ...c.filter(x => x.link !== k)]); veLink();
    }
    fetch("data/link-da-luu.json").then(x => x.json()).then(x => { if (Array.isArray(x)) chung = x; veLink(); }).catch(() => {});
    veLink();

    /* --- mở một video hoặc file tiếng --- */
    async function mo(blob, tenGoc) {
      const luotNay = ++luot; dungPhat(); tho?.terminate(); tho = null; kq.hidden = true; noi("Đang đọc âm thanh…");
      let b;
      try { b = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, RATE).decodeAudioData(await blob.arrayBuffer()); }
      catch { return noi("Trình duyệt không đọc được tiếng trong file này. Thử file MP4 hoặc MP3 khác.", true); }
      if (b.duration > 900) return noi("File dài quá 15 phút, hãy cắt ngắn trước.", true);
      goc = blob; ten = tenFile(tenGoc); dai = b.duration; hinh = null; cach = "tieng"; cu = []; ds = []; sua = -1; xoaClip();
      ban = { goc: Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i)) };
      coHinh = !/^audio/.test(blob.type);
      if (media) URL.revokeObjectURL(media.src);
      media = Object.assign(document.createElement(coHinh ? "video" : "audio"), { controls: true, playsInline: true, preload: "auto", src: URL.createObjectURL(blob) });
      o("xem").replaceChildren(media); o("ten").textContent = ten; l("taivideo").hidden = l("hien").hidden = !coHinh; anVideo(true);
      media.addEventListener("play", chay); media.addEventListener("playing", phatTieng); media.addEventListener("pause", () => { nguon && dungTieng(); veVach(); }); media.addEventListener("seeked", veVach);
      kq.hidden = false; pxs = Math.max(matchMedia("(pointer: coarse)").matches ? 100 : 40, q(".tt-cuon").clientWidth / dai);
      dungBan("goc"); tuTach(); veAi();
      if (!coHinh) return noi("");
      noi("Đang đọc hình để gợi ý chỗ cắt…");
      const h = await hinhTuFile(blob); if (luotNay !== luot) return;
      if (!h) { noi("Không đọc được hình của video này, chỉ gợi ý theo tiếng.", true); coHinh = false; ve(); return; }
      hinh = h; noi("");
      if (!cu.length && doiCanh(h.diem, h.nhip).length) { cach = "hinh"; tuTach(); } else ve();
    }
    // Video giấu đi nhưng vẫn phát được tiếng
    function anVideo(an) { o("xem").classList.toggle("tt-an", an && coHinh); l("hien").setAttribute("aria-pressed", !an); l("hien").textContent = an ? "Xem video" : "Ẩn video"; }
    function dungBan(b) { chon = b; kenh = ban[b]; db = doTo(kenh); }

    /* --- phát thử. Bản đã bỏ nhạc nền thì tắt tiếng video, phát tiếng riêng cùng lúc --- */
    const dungTieng = () => { try { nguon?.stop(); } catch {} nguon = null; };
    function dungPhat() { den = null; dungTieng(); media?.pause(); }
    const moLoa = () => { if (chon === "goc") return; ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); };
    function phatTieng() {
      dungTieng(); media.muted = chon !== "goc"; if (chon === "goc") return;
      moLoa();
      const b = ctx.createBuffer(kenh.length, kenh[0].length, RATE); kenh.forEach((x, i) => b.copyToChannel(x, i));
      nguon = ctx.createBufferSource(); nguon.buffer = b; nguon.connect(ctx.destination); nguon.start(0, media.currentTime);
    }
    function chay() {
      media.muted = chon !== "goc"; l("phat").textContent = "⏸ Dừng";
      const buoc = () => {
        if (media.paused) return;
        if (den !== null && media.currentTime >= den) { den = null; media.pause(); return; }
        veVach(true); requestAnimationFrame(buoc);
      };
      requestAnimationFrame(buoc);
    }
    // Gọi play ngay trong lần chạm, vì iPhone không cho phát sau khi chờ
    function phatDoan(d) { dungPhat(); moLoa(); media.currentTime = d.a; den = d.b; media.play().catch(() => {}); }

    /* --- sửa danh sách đoạn --- */
    const luu = () => { cu.push(JSON.stringify(ds)); if (cu.length > 50) cu.shift(); };
    const doi = moi => { luu(); ds = moi; sua = -1; ve(); };
    const khoaHet = () => ds.length > 0 && ds.every(d => d.khoa);
    function tuTach(n) {
      const hc = cach === "hinh", keo = q(".tt-nhay input");
      if (n === undefined) { n = hc ? -3 : tuDong(db);[keo.min, keo.max, keo.value] = hc ? [-30, -1, n] : [-60, -10, n]; }
      sua = -1; ds = giuKhoa(ds, (hc ? theoCanh(db, doiCanh(hinh.diem, hinh.nhip, -n)) : timDoan(db, n)).map(([a, b]) => ({ a, b, ten: "", chon: false }))); ve();
    }
    const tenDoan = i => ds[i].ten || `sfx-${String(i + 1).padStart(2, "0")}`;
    const daChon = () => ds.some(d => d.chon) ? ds.map((d, i) => i).filter(i => ds[i].chon) : ds.map((d, i) => i);

    /* --- vẽ --- */
    const anh = (t, rong) => { const i = Math.max(0, Math.min(hinh.so - 1, Math.floor(t * hinh.nhip))), h = Math.round(rong * hinh.ti); return `<i class="tt-kh" style="width:${rong}px;height:${h}px;background-image:url(${hinh.url});background-size:${rong * hinh.cot}px ${h * hinh.hang}px;background-position:-${i % hinh.cot * rong}px -${(i / hinh.cot | 0) * h}px"></i>`; };
    function veVach(theo) {
      const t = media.currentTime, x = t * pxs, c = q(".tt-cuon"); q(".tt-vach").style.left = x + "px"; q(".tt-lenh output").textContent = `${gio(t)} / ${gio(dai)}`;
      if (media.paused) l("phat").textContent = "▶ Phát";
      if (theo === true && (x < c.scrollLeft || x > c.scrollLeft + c.clientWidth - 20)) c.scrollLeft = x - 40;
    }
    function veDai() {
      const W = Math.round(dai * pxs), ti = Math.min(2, 8000 / W), mau = getComputedStyle(e), p = q(".tt-phim"), s = q(".tt-song"); q(".tt-dai").style.width = W + "px";
      p.hidden = !hinh;
      if (hinh) {
        const h = 72, w = h / hinh.ti; p.width = W * ti; p.height = h * ti; p.style.height = h + "px"; const g = p.getContext("2d"), aw = hinh.anh.width / hinh.cot, ah = hinh.anh.height / hinh.hang;
        for (let x = 0; x < W; x += w) { const i = Math.min(hinh.so - 1, Math.floor((x + w / 2) / pxs * hinh.nhip)); g.drawImage(hinh.anh, i % hinh.cot * aw, (i / hinh.cot | 0) * ah, aw, ah, x * ti, 0, w * ti, h * ti); }
      }
      const buoc = [.5, 1, 2, 5, 10, 30].find(x => x * pxs >= 56) || 60;
      q(".tt-thuoc").innerHTML = Array.from({ length: Math.floor(dai / buoc) + 1 }, (_, i) => `<i style="left:${i * buoc * pxs}px">${so(i * buoc)}</i>`).join("");
      const H = s.height = 128; s.width = W * ti; const g = s.getContext("2d"); g.fillStyle = mau.color;
      const m = Math.max(1, s.width / db.length); db.forEach((x, i) => { const h = Math.max(2, (x + 60) / 60 * H); g.fillRect(i / db.length * s.width, (H - h) / 2, m, h); });
    }
    function veDoan() {
      q(".tt-doan").innerHTML = ds.map((d, i) => `<div class="tt-d" data-i="${i}" data-chon="${d.chon}" data-khoa="${!!d.khoa}" data-sua="${i === sua}" style="left:${d.a * pxs}px;width:${Math.max(6, (d.b - d.a) * pxs)}px"><button data-n="${i}" aria-pressed="${d.chon}" aria-label="Tick đoạn ${i + 1}">${d.chon ? "✓" : ""}${d.khoa ? "🔒" : ""}${i + 1}</button>${i === sua ? ["a", "b"].map(m => `<button data-m="${m}" aria-label="Mép ${m === "a" ? "đầu" : "cuối"} đoạn ${i + 1}, dùng phím mũi tên để chỉnh"></button>`).join("") : ""}</div>`).join("");
      const s = q(".tt-sua"), d = ds[sua]; s.hidden = !d;
      if (d) s.innerHTML = `<b>Đang sửa đoạn ${sua + 1}</b><span>Đầu <button data-x="a" data-v="-.05" aria-label="Đầu đoạn sớm hơn">◀</button><output>${gio2(d.a)}</output><button data-x="a" data-v=".05" aria-label="Đầu đoạn muộn hơn">▶</button></span><span>Cuối <button data-x="b" data-v="-.05" aria-label="Cuối đoạn sớm hơn">◀</button><output>${gio2(d.b)}</output><button data-x="b" data-v=".05" aria-label="Cuối đoạn muộn hơn">▶</button></span><button data-x="xong">Xong</button>`;
    }
    function ve() {
      veDai(); veDoan(); veVach();
      q(".tt-ds").innerHTML = ds.map((d, i) => `<li data-i="${i}"><input type="checkbox" ${d.chon ? "checked" : ""} aria-label="Chọn đoạn ${i + 1}"><button type="button" class="tt-nghe" aria-label="Phát đoạn ${i + 1}">▶</button><input type="text" placeholder="sfx-${String(i + 1).padStart(2, "0")}" aria-label="Tên đoạn ${i + 1}" maxlength="50" ${d.khoa ? "readonly" : ""}><button type="button" class="tt-khoa" aria-pressed="${!!d.khoa}" aria-label="${d.khoa ? "Mở khoá" : "Khoá"} đoạn ${i + 1}">${d.khoa ? "🔒" : "🔓"}</button><small>${gio(d.a)} đến ${gio(d.b)}, dài ${so(d.b - d.a)} giây</small>${hinh ? `<span class="tt-anh">${[.2, .7].map(p => anh(d.a + (d.b - d.a) * p, 96)).join("")}</span>` : ""}</li>`).join("");
      q(".tt-ds").querySelectorAll('[type="text"]').forEach((x, i) => { x.value = ds[i].ten; });
      veNut();
    }
    function veNut() {
      const n = ds.filter(d => d.chon).length, h = q(".tt-het input"), mo1 = ds.filter(d => d.chon && !d.khoa).length, het = khoaHet(); h.checked = n > 0 && n === ds.length; h.indeterminate = n > 0 && n < ds.length;
      l("gop").disabled = mo1 < 2; l("gop").textContent = mo1 > 1 ? `Gộp ${mo1} đoạn` : "Gộp"; l("xoa").disabled = !mo1; l("xoa").textContent = mo1 ? `Xoá ${mo1} đoạn` : "Xoá";
      l("lui").disabled = het || !cu.length; for (const k of ["cat", "them", "hinh", "tieng"]) l(k).disabled = het; q(".tt-nhay input").disabled = het;
      l("khoa").disabled = !ds.length; l("khoa").textContent = het ? "🔒 Mở khoá hết" : "🔓 Khoá hết"; l("khoa").setAttribute("aria-pressed", het);
      l("hinh").hidden = !hinh; l("hinh").setAttribute("aria-pressed", cach === "hinh"); l("tieng").setAttribute("aria-pressed", cach === "tieng");
      l("tao").disabled = !ds.length; l("tao").textContent = `Tạo ${n || ds.length} file MP3${n ? " đã chọn" : ""}`;
    }

    /* --- thao tác trên dải thời gian --- */
    const daiEl = q(".tt-dai"); let keo = null;
    const tai = v => Math.max(0, Math.min(dai, (v.clientX - daiEl.getBoundingClientRect().left) / pxs));
    const chinh = (i, m, t) => { const d = ds[i], tr = ds[i - 1], sa = ds[i + 1]; if (m === "a") d.a = Math.max(tr ? tr.b : 0, Math.min(t, d.b - .05)); else d.b = Math.min(sa ? sa.a : dai, Math.max(t, d.a + .05)); };
    daiEl.addEventListener("pointerdown", v => { const m = v.target.closest("[data-m]"); if (!m) return; v.preventDefault(); luu(); dungPhat(); keo = { i: +m.parentNode.dataset.i, m: m.dataset.m, el: m.parentNode }; m.setPointerCapture(v.pointerId); });
    daiEl.addEventListener("pointermove", v => { if (!keo) return; chinh(keo.i, keo.m, tai(v)); const d = ds[keo.i]; keo.el.style.left = d.a * pxs + "px"; keo.el.style.width = Math.max(6, (d.b - d.a) * pxs) + "px"; q(".tt-sua").querySelectorAll("output").forEach((x, k) => { x.textContent = gio2(k ? d.b : d.a); }); media.currentTime = d[keo.m]; });
    const tha = () => { if (keo) { keo = null; ve(); } };
    daiEl.addEventListener("pointerup", tha); daiEl.addEventListener("pointercancel", tha);
    daiEl.addEventListener("keydown", v => {
      const m = v.target.closest("[data-m]"), b = { ArrowLeft: -.05, ArrowRight: .05 }[v.key]; if (!m || !b) return;
      v.preventDefault(); const i = +m.parentNode.dataset.i, k = m.dataset.m; luu(); chinh(i, k, ds[i][k] + b); ve(); q(`.tt-d[data-i="${i}"] [data-m=${k}]`).focus();
    });
    daiEl.addEventListener("click", v => {
      if (v.target.closest("[data-m]")) return;
      const cham = v.target.closest(".tt-d");
      const s = v.target.closest("[data-n]"); if (s) { const x = ds[+s.dataset.n]; x.chon = !x.chon; ve(); return; }
      den = null; media.currentTime = tai(v); veVach(); if (nguon) phatTieng();
      const i = cham && !ds[+cham.dataset.i].khoa ? +cham.dataset.i : -1; if (i !== sua) { sua = i; veDoan(); }
    });

    /* --- bỏ nhạc nền bằng AI, chạy trong worker để trang không bị đứng --- */
    function veAi() {
      const co = Object.keys(ban).length > 1;
      o("ai").innerHTML = co ? `<div class="tt-hang" role="group" aria-label="Chọn tiếng dùng cho các đoạn">${Object.keys(ban).map(k => `<button data-ban="${k}" aria-pressed="${k === chon}">${TEN_BAN[k]}</button>`).join("")}</div><p>Bấm ▶ để nghe thử. Video và MP3 tạo ra sẽ dùng bản đang chọn.</p><div class="tt-hang"><button data-ai="tiger">Còn lẫn nhạc? Làm kỹ hơn, có thể mất hơn 20 phút</button></div>`
        : `<p>AI tách nhạc và giọng nói ra khỏi hiệu ứng, chạy ngay trên máy bạn. Nên dùng máy tính, điện thoại dễ thiếu bộ nhớ.</p><div class="tt-hang"><button class="tai" data-ai="mrx">✨ Bỏ nhạc nền</button></div>`;
      o("ai").querySelectorAll("[data-ban]").forEach(b => b.onclick = () => { dungPhat(); dungBan(b.dataset.ban); veAi(); ve(); xoaClip(); });
      o("ai").querySelectorAll("[data-ai]").forEach(b => b.onclick = () => boNhac(b));
    }
    function boNhac(nutAi) {
      const t0 = Date.now(); let buoc = "Đang chuẩn bị, lần đầu phải tải mô hình khoảng 45 MB";
      const p = document.createElement("p"), dung = Object.assign(document.createElement("button"), { textContent: "Dừng", onclick: () => xong("Đã dừng.") });
      const in1 = () => { p.textContent = `${buoc}… ${Math.round((Date.now() - t0) / 1000)} giây`; }, dongHo = setInterval(in1, 1000);
      const xong = (t, loi) => { clearInterval(dongHo); tho?.terminate(); tho = null; dung.remove(); p.remove(); nutAi.disabled = false; noi(t, loi); };
      tho?.terminate(); nutAi.disabled = true; nutAi.after(dung); o("ai").append(p); in1();
      try { tho = new Worker("vendor/tach-ai.js", { type: "module" }); } catch { return xong("Trình duyệt này không chạy được AI. Thử Chrome hoặc Edge trên máy tính.", true); }
      const cua = tho;
      cua.onerror = () => cua === tho && xong("Máy không đủ sức chạy AI hoặc không tải được mô hình. Thử lại trên máy tính.", true);
      cua.onmessage = ({ data: d }) => {
        if (cua !== tho) return clearInterval(dongHo);
        if (d.tong) { buoc = `AI đang bỏ nhạc nền, phần ${d.phan}/${d.tong}`; return; }
        if (d.loi) { console.warn("tach-ai:", d.loi); return xong(/fetch|network|load failed/i.test(d.loi) ? "Không tải được mô hình AI. Kiểm tra mạng rồi thử lại." : "AI không xử lý được file này. Thử lại trên máy tính.", true); }
        Object.assign(ban, d.ra); xong(`Đã bỏ nhạc nền sau ${Math.round((Date.now() - t0) / 1000)} giây.`); dungPhat(); dungBan("sfx"); veAi(); ve(); xoaClip();
      };
      cua.postMessage({ kenh: ban.goc, moHinh: nutAi.dataset.ai });
    }

    /* --- tạo video, rồi chuyển sang MP3 --- */
    function xoaClip() { clips.forEach(c => { URL.revokeObjectURL(c.url); c.url3 && URL.revokeObjectURL(c.url3); }); clips = []; o("clip").innerHTML = ""; }
    async function tao() {
      const chi = daChon(), b = l("tao"), dung = new Set(), luotNay = luot; dungPhat(); xoaClip(); b.disabled = true;
      const ra = chi.map(i => { let t = tenFile(tenDoan(i)), g = t, k = 2; while (dung.has(t.toLowerCase())) t = g + "-" + k++; dung.add(t.toLowerCase()); return { a: ds[i].a, b: ds[i].b, ten: t, tieng: cat(kenh, [ds[i].a, ds[i].b]) }; });
      try {
        for (const [i, c] of ra.entries()) { noi(`Đang tạo MP3 ${i + 1}/${ra.length}…`); await nghi(); if (luotNay !== luot) return; c.mp3 = mp3(c.tieng); c.url3 = URL.createObjectURL(c.mp3); }
        clips = ra; noi(`Xong ${ra.length} file MP3.`); veClip();
      } finally { veNut(); }
    }
    // Chỉ làm video khi bấm Lấy cả video
    async function raVideo(b) {
      const luotNay = luot, ds1 = clips; b.disabled = true; dungPhat();
      try {
        const { catVideo } = await import(new URL("vendor/cat-video/cat-video.js", document.baseURI).href);
        for (const [i, c] of ds1.entries()) {
          noi(`Đang tạo video ${i + 1}/${ds1.length}…`); await nghi();
          const v = await catVideo({ blob: goc, a: Math.max(0, c.a - .02), b: Math.min(dai, c.b + .05), kenh: c.tieng, rate: RATE });
          if (luotNay !== luot || clips !== ds1) return;
          c.video = v; c.url = URL.createObjectURL(v);
        }
        noi(`Xong ${ds1.length} video.`); veClip();
      } catch (x) { console.warn("cat-video:", x); noi("Trình duyệt này không tạo được video, dùng Chrome hoặc Edge bản mới. File MP3 vẫn tải được bình thường.", true); b.disabled = false; }
    }
    function veClip() {
      const k = o("clip"), v = clips.length && clips.every(c => c.video);
      k.innerHTML = `<ul class="tt-clip tt-mp3">${clips.map((c, i) => `<li><b></b><audio controls preload="metadata" src="${c.url3}"></audio><button data-t="mp3" data-i="${i}">⬇ MP3</button></li>`).join("")}</ul><div class="tt-hang"><button class="tai" data-t="zipmp3">⬇ Tải hết MP3 (.zip)</button>${coHinh && !v ? `<button data-t="video1">🎬 Lấy cả video</button>` : ""}</div>`
        + (v ? `<h3>Video từng tiếng</h3><ul class="tt-clip">${clips.map((c, i) => `<li><video controls playsinline preload="metadata" src="${c.url}"></video><b></b><button data-t="video" data-i="${i}">⬇ MP4</button></li>`).join("")}</ul><div class="tt-hang"><button data-t="zipvideo">⬇ Tải hết video (.zip)</button></div>` : "");
      k.querySelectorAll(".tt-clip").forEach(u => u.querySelectorAll("b").forEach((b, i) => { b.textContent = clips[i].ten; }));
    }
    const goi = async (loai, duoi) => zip(await Promise.all(clips.map(async c => [c.ten + duoi, new Uint8Array(await c[loai].arrayBuffer())])));

    kq.addEventListener("click", async v => {
      const c = v.target.closest("[data-t]"), b = v.target.closest("[data-l]"), n = v.target.closest(".tt-nghe");
      if (n) return phatDoan(ds[n.parentNode.dataset.i]);
      const kh = v.target.closest(".tt-khoa"), xs = v.target.closest("[data-x]");
      if (kh) { const d = ds[kh.parentNode.dataset.i]; d.khoa = !d.khoa; if (d.khoa) sua = -1; ve(); q(`.tt-ds li[data-i="${kh.parentNode.dataset.i}"] .tt-khoa`).focus(); return; }
      if (xs) {
        if (xs.dataset.x === "xong") { sua = -1; veDoan(); return; }
        const m = xs.dataset.x, h = xs.dataset.v; luu(); chinh(sua, m, ds[sua][m] + +h); dungPhat(); media.currentTime = ds[sua][m]; ve(); q(`.tt-sua [data-x=${m}][data-v="${h}"]`).focus(); return;
      }
      if (c) {
        const x = clips[c.dataset.i];
        if (c.dataset.t === "video") taiVe(x.video, x.ten + ".mp4"); else if (c.dataset.t === "mp3") taiVe(x.mp3, x.ten + ".mp3");
        else if (c.dataset.t === "video1") raVideo(c);
        else taiVe(await goi(...(c.dataset.t === "zipvideo" ? ["video", ".mp4"] : ["mp3", ".mp3"])), `${ten} - sfx ${c.dataset.t === "zipvideo" ? "video" : "mp3"}.zip`);
        return;
      }
      if (!b) return;
      const t = media.currentTime, k = b.dataset.l;
      if (k === "phat") { den = null; media.paused ? (moLoa(), media.play().catch(() => {})) : media.pause(); }
      if (k === "cat") { const m = catDoi(ds, t); if (m) { noi(""); doi(m); } else noi("Vạch chưa nằm trong đoạn nào. Đưa vạch vào giữa một đoạn xanh, hoặc bấm Thêm đoạn."); }
      if (k === "them") { const sau = ds.find(d => d.b > t + .001), het = sau ? sau.a : dai; if (het - t < .05) noi("Chỗ này đã có đoạn. Muốn chia nhỏ thì bấm Cắt tại vạch."); else { noi(""); doi([...ds, { a: t, b: Math.min(het, t + 1), ten: "", chon: false }].sort((x, y) => x.a - y.a)); } }
      if (k === "gop") { const m = gop(ds); if (m) { noi(""); doi(m); } else noi("Có đoạn đã khoá nằm giữa các đoạn đang tick. Mở khoá đoạn đó rồi gộp lại."); }
      if (k === "xoa") doi(ds.filter(d => !d.chon || d.khoa));
      if (k === "lui" && cu.length) { sua = -1; ds = giuKhoa(ds, JSON.parse(cu.pop())); ve(); }
      if (k === "khoa") { const m = !khoaHet(); ds.forEach(d => { d.khoa = m; }); sua = -1; ve(); }
      if (k === "hien") anVideo(!o("xem").classList.contains("tt-an"));
      if (k === "to" || k === "nho") { const cuon = q(".tt-cuon"), x = t * pxs - cuon.scrollLeft; pxs = Math.max(cuon.clientWidth / dai, Math.min(400, pxs * (k === "to" ? 1.6 : 1 / 1.6))); ve(); cuon.scrollLeft = t * pxs - x; }
      if (k === "hinh" || k === "tieng") { luu(); cach = k; tuTach(); }
      if (k === "taivideo") taiVe(goc, ten + (goc.type.includes("webm") ? ".webm" : ".mp4"));
      if (k === "taimp3") { noi("Đang đổi sang MP3…"); await nghi(); taiVe(mp3(kenh), ten + ".mp3"); noi(""); }
      if (k === "tao") tao();
    });
    let dauKeo = true; const nhay = q(".tt-nhay input");
    nhay.oninput = () => { if (dauKeo) { luu(); dauKeo = false; } tuTach(+nhay.value); }; nhay.onchange = () => { dauKeo = true; };
    q(".tt-het input").onchange = v => { ds.forEach(d => { d.chon = v.target.checked; }); ve(); };
    q(".tt-ds").addEventListener("input", v => { const i = v.target.closest("li")?.dataset.i; if (i === undefined) return; if (v.target.type === "checkbox") { ds[i].chon = v.target.checked; veDoan(); veNut(); } else ds[i].ten = v.target.value; });

    f.onsubmit = async v => {
      v.preventDefault(); nut.disabled = true; kq.hidden = true; dungPhat(); luuLink(f.link.value); noi("Đang tải video, thường mất 5 đến 20 giây…");
      const goiMay = async them => { const r = await fetch(`${API}?link=${encodeURIComponent(f.link.value.trim())}${them}`); if (!r.ok) throw Error((await r.json().catch(() => ({}))).loi || "Máy chủ đang bận, thử lại sau ít phút."); return r; };
      try {
        let r, chiTieng = "";
        try { r = await goiMay("&video=1"); } catch (x) { if (x instanceof TypeError) throw x; chiTieng = x.message; noi("Không lấy được video, đang thử lấy riêng tiếng…"); r = await goiMay(""); }
        const t = decodeURIComponent(r.headers.get("X-Ten") || ""); luuLink(f.link.value, tenFile(t)); await mo(await r.blob(), t);
        if (chiTieng) noi(`${chiTieng} Đã lấy riêng phần tiếng.`);
      } catch (x) { noi(x instanceof TypeError ? "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại." : x.message, true); }
      nut.disabled = false;
    };
    e.querySelector('[type="file"]').onchange = v => { const x = v.target.files[0]; if (x) mo(x, x.name.replace(/\.[^.]+$/, "")); };
  }

  return { gan, giuKhoa, gop, catDoi, sachLink, doDoi, doiCanh, theoCanh, doTo, timDoan, tuDong, cat, zip, tenFile, crc };
})();
if (typeof module !== "undefined") module.exports = TAI_TIENG;
