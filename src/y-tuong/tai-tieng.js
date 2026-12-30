/* Tải MP3 từ link và tách từng tiếng (SFX).
   Máy chủ /api/tai-tieng chỉ lấy MP3 từ link. Nghe, tách, đổi tên, nén MP3 đều làm trong trình duyệt. */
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
  /* Lúc đổi cảnh, tính bằng giây. `doi` là độ thay đổi giữa hai khung hình liền nhau, `nhip` là số khung mỗi giây */
  function doiCanh(doi, nhip, muc = 12) {
    const ra = [], xa = Math.round(nhip * .3);
    doi.forEach((x, i) => {
      if (i < 2 || x < muc) return;
      const gan = doi.slice(Math.max(1, i - xa), i + xa + 1);
      if (x < Math.max(...gan) || x < 2.5 * [...gan].sort((a, b) => a - b)[gan.length >> 1]) return;
      if (!ra.length || i / nhip - ra[ra.length - 1] > .3) ra.push(i / nhip);
    });
    return ra;
  }
  /* Mỗi cảnh một tiếng: chỉnh mốc đổi cảnh về chỗ lặng nhất ngay cạnh, rồi bỏ khoảng lặng hai đầu */
  function theoCanh(db, canh, nguong = -45) {
    const moc = [0, ...canh.map(t => {
      const g = Math.round(t * 100); let tot = g, thap = Infinity;
      for (let i = Math.max(1, g - 20); i <= Math.min(db.length - 2, g + 8); i++) { const x = db[i - 1] + db[i] + db[i + 1]; if (x < thap) { thap = x; tot = i; } }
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

  function docGio(s) {
    const p = String(s).trim().replace(",", ".").split(":");
    if (!p[0] || p.some(x => !/^\d+(\.\d+)?$/.test(x.trim()))) return NaN;
    return p.reduce((t, x) => t * 60 + Number(x), 0);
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

  /* ----- khung hình ----- */
  const moAnh = src => new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = src; });
  async function hinhTuMay(d) {
    const i = await moAnh("data:image/jpeg;base64," + d.anh);
    return { url: i.src, nhip: d.nhip, so: d.so, cot: d.cot, hang: Math.ceil(d.so / d.cot), ti: (i.naturalHeight / Math.ceil(d.so / d.cot)) / (i.naturalWidth / d.cot), doi: d.doi, nhipDoi: 30 };
  }
  // File chọn trên máy: tua video lấy từng khung
  async function hinhTuFile(file) {
    const v = document.createElement("video"), url = URL.createObjectURL(file);
    v.muted = v.playsInline = true; v.preload = "auto";
    const doi1 = (ten, ms) => new Promise((ok, hong) => { const h = setTimeout(hong, ms); v.addEventListener(ten, () => { clearTimeout(h); ok(); }, { once: true }); v.addEventListener("error", hong, { once: true }); });
    try {
      const cho = doi1("loadeddata", 15000); v.src = url; await cho;
      if (!v.videoWidth) return null;
      const nhip = Math.min(10, 200 / v.duration), so = Math.max(1, Math.floor(v.duration * nhip)), cot = 20, w = 144, h = Math.round(w * v.videoHeight / v.videoWidth), hang = Math.ceil(so / cot);
      const c = Object.assign(document.createElement("canvas"), { width: w * cot, height: h * hang }), g = c.getContext("2d", { willReadFrequently: true }), doi = [];
      let truoc;
      for (let i = 0; i < so; i++) {
        const xong = doi1("seeked", 5000); v.currentTime = (i + .01) / nhip; await xong;
        const x = i % cot * w, y = (i / cot | 0) * h; g.drawImage(v, x, y, w, h);
        const p = g.getImageData(x, y, w, h).data; let t = 0;
        if (truoc) for (let j = 1; j < p.length; j += 16) t += Math.abs(p[j] - truoc[j]);
        doi.push(truoc ? t / (p.length / 16) : 0); truoc = p;
      }
      const b = await new Promise(k => c.toBlob(k, "image/jpeg", .8));
      return { url: URL.createObjectURL(b), nhip, so, cot, hang, ti: h / w, doi, nhipDoi: nhip };
    } catch { return null; } finally { URL.revokeObjectURL(url); }
  }

  /* ----- giao diện ----- */
  function gan(e) {
    e.innerHTML = `<h2>Tải MP3 từ link</h2><p>Dán link reel hoặc video công khai: Facebook, TikTok, Instagram, YouTube. Tối đa 5 phút.</p>
      <form class="tt-f"><input type="url" name="link" required placeholder="https://www.facebook.com/share/r/…" aria-label="Link reel hoặc video" autocomplete="off"><button class="tai">Lấy MP3</button></form>
      <label class="tt-file">Hoặc chọn file có sẵn trên máy <input type="file" accept="audio/*,video/*"></label>
      <p class="tt-bao" role="status" aria-live="polite"></p><div class="tt-kq" hidden></div>`;
    const bao = e.querySelector(".tt-bao"), kq = e.querySelector(".tt-kq"), f = e.querySelector("form"), nut = f.querySelector("button");
    let kenh, db, ds = [], ten = "", loa, nguon, ctx, ban = {}, tho, hinh, cach = "tieng", luot = 0;
    const noi = (t, loi) => { bao.textContent = t; bao.classList.toggle("loi", !!loi); };

    const khung = (t, rong) => { const i = Math.max(0, Math.min(hinh.so - 1, Math.floor(t * hinh.nhip))); return `<i class="tt-kh" style="width:${rong}px;height:${Math.round(rong * hinh.ti)}px;background-image:url(${hinh.url});background-size:${rong * hinh.cot}px auto;background-position:-${i % hinh.cot * rong}px -${(i / hinh.cot | 0) * Math.round(rong * hinh.ti)}px"></i>`; };
    // Hình lấy riêng, có sau tiếng vài giây. Không lấy được thì vẫn cắt theo tiếng như thường
    async function layHinh(viec) {
      const l = ++luot; hinh = null; cach = "tieng";
      const h = await viec.catch(() => null);
      if (l !== luot) return;
      hinh = h; const n = kq.querySelector(".tt-cho"); if (n) n.textContent = h ? "" : "Không lấy được hình của video này, chỉ cắt theo tiếng.";
      if (h && kenh && !kq.hidden) { if (doiCanh(h.doi, h.nhipDoi).length) cach = "hinh"; veCat(); }
    }

    async function mo(blob, tenGoc, laMp3) {
      noi("Đang đọc âm thanh…");
      let b;
      try { b = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, RATE).decodeAudioData(await blob.arrayBuffer()); }
      catch { return noi("Trình duyệt không đọc được tiếng trong file này. Thử file MP3 hoặc MP4 khác.", true); }
      if (b.duration > 900) return noi("File dài quá 15 phút, hãy cắt ngắn trước.", true);
      kenh = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i));
      ten = tenFile(tenGoc); ban = { goc: { kenh, blob, laMp3 } }; tho?.terminate(); tho = null; noi("");
      hien("goc");
    }
    const TEN_BAN = { goc: "Bản gốc", sfx: "Chỉ hiệu ứng", nhac: "Nhạc", noi: "Giọng nói" };

    /* Bỏ nhạc nền bằng AI, chạy trong worker để trang không bị đứng */
    function boNhac(moHinh) {
      const goc = ban.goc.kenh, t0 = Date.now(), nut = [...kq.querySelectorAll("[data-ai]")];
      let buoc = "Đang chuẩn bị, lần đầu phải tải mô hình khoảng 45 MB";
      const dongHo = setInterval(() => noi(`${buoc}… ${Math.round((Date.now() - t0) / 1000)} giây`), 1000);
      const xong = (t, loi) => { clearInterval(dongHo); tho?.terminate(); tho = null; dung.remove(); nut.forEach(n => n.disabled = false); noi(t, loi); };
      const dung = Object.assign(document.createElement("button"), { className: "tt-dung", textContent: "Dừng", onclick: () => xong("Đã dừng.") });
      nut.forEach(n => n.disabled = true); nut[0].after(dung); noi(buoc + "…"); tho?.terminate();
      try { tho = new Worker("vendor/tach-ai.js", { type: "module" }); } catch { return xong("Trình duyệt này không chạy được AI. Thử Chrome hoặc Edge trên máy tính.", true); }
      const cua = tho;
      cua.onerror = () => cua === tho && xong("Máy không đủ sức chạy AI hoặc không tải được mô hình. Thử lại trên máy tính.", true);
      cua.onmessage = ({ data: d }) => {
        if (cua !== tho) return clearInterval(dongHo);
        if (d.tong) { buoc = `AI đang bỏ nhạc nền, phần ${d.phan}/${d.tong}`; return; }
        if (d.loi) { console.warn("tach-ai:", d.loi); return xong(/fetch|network|load failed/i.test(d.loi) ? "Không tải được mô hình AI. Kiểm tra mạng rồi thử lại." : "AI không xử lý được file này. Thử lại trên máy tính.", true); }
        for (const [k, v] of Object.entries(d.ra)) ban[k] = { kenh: v };
        xong(`Xong sau ${Math.round((Date.now() - t0) / 1000)} giây. Đang xem bản chỉ còn hiệu ứng.`); hien("sfx");
      };
      cua.postMessage({ kenh: goc, moHinh });
    }

    function hien(b) {
      const x = ban[b], { laMp3 } = x; kenh = x.kenh; db = doTo(kenh);
      const blob = x.blob || (x.blob = mp3(kenh)), duoi = b === "goc" ? "" : " - " + TEN_BAN[b].toLowerCase(), san = laMp3 || b !== "goc", co = Object.keys(ban).length > 1;
      if (loa) URL.revokeObjectURL(loa); loa = URL.createObjectURL(blob);
      kq.hidden = false;
      kq.innerHTML = `<h3></h3><audio controls></audio><div class="tt-hang"><button class="tai" data-a="goc">⬇ Tải MP3 cả bài</button></div>
        <h3>Bỏ nhạc nền bằng AI</h3>${co ? `<div class="tt-hang" role="group" aria-label="Chọn bản để nghe và cắt">${Object.keys(ban).map(k => `<button data-ban="${k}" aria-pressed="${k === b}">${TEN_BAN[k]}</button>`).join("")}</div>`
          : `<p class="tt-ai">Reel có nhạc hoặc giọng nói đè lên thì bấm nút này trước khi tách. AI chạy ngay trên máy bạn, không gửi file đi đâu. Nên dùng máy tính, điện thoại dễ thiếu bộ nhớ.</p>`}
        <div class="tt-hang">${co ? `<button data-ai="tiger">Còn lẫn nhạc? Làm kỹ hơn, có thể mất hơn 20 phút</button>` : `<button class="tai" data-ai="mrx">✨ Bỏ nhạc nền</button>`}</div>
        <h3>Tách từng tiếng</h3><p class="tt-cho">${hinh || !luot ? "" : "Đang lấy hình của video…"}</p><div class="tt-hang tt-cach" role="group" aria-label="Cách cắt"></div>
        <canvas class="tt-song" height="72" aria-hidden="true"></canvas>
        <label class="tt-nhay">Độ nhạy <input type="range" step="1"><span></span></label>
        <p class="tt-goi"></p>
        <ul class="tt-ds"></ul><div class="tt-dai"></div>
        <form class="tt-them"><span>Tự thêm đoạn, tính bằng giây:</span><input name="a" inputmode="decimal" placeholder="từ 1,2" aria-label="Từ giây" required><input name="b" inputmode="decimal" placeholder="đến 1,9" aria-label="Đến giây" required><button>Thêm</button></form>
        <div class="tt-hang"><button class="tai" data-a="zip">⬇ Tải các tiếng đã chọn (.zip)</button></div>`;
      kq.querySelector("h3").textContent = ten + duoi; kq.querySelectorAll("[data-ai]").forEach(n => n.onclick = () => boNhac(n.dataset.ai)); kq.querySelectorAll("[data-ban]").forEach(n => n.onclick = () => hien(n.dataset.ban)); kq.querySelector("audio").src = loa;
      kq.querySelector('[data-a="goc"]').onclick = async () => { if (san) taiVe(blob, ten + duoi + ".mp3"); else { noi("Đang đổi sang MP3…"); await new Promise(r => setTimeout(r, 30)); taiVe(mp3(kenh), ten + ".mp3"); noi(""); } };
      const keo = kq.querySelector('[type="range"]'); keo.oninput = () => { cat1(+keo.value); ve(); };
      const th = kq.querySelector(".tt-them"); th.onsubmit = v => {
        v.preventDefault(); const a = docGio(th.a.value), z = docGio(th.b.value), dai = kenh[0].length / RATE;
        if (!(z > a) || a >= dai) return noi(`Mốc giờ chưa đúng. File dài ${so(dai)} giây.`, true);
        noi(""); ds.push([a, Math.min(z, dai)]); ds.sort((x, y) => x[0] - y[0]); th.reset(); ve();
      };
      kq.querySelector('[data-a="zip"]').onclick = async v => {
        const li = [...kq.querySelectorAll(".tt-ds li")].filter(l => l.querySelector('[type="checkbox"]').checked);
        if (!li.length) return noi("Chưa chọn tiếng nào.", true);
        const nz = v.currentTarget; nz.disabled = true; noi(`Đang cắt ${li.length} tiếng…`); await new Promise(r => setTimeout(r, 30));
        const dung = new Set(), files = [];
        for (const l of li) { let t = tenFile(l.querySelector('[type="text"]').value), g = t, i = 2; while (dung.has(t.toLowerCase())) t = g + "-" + i++; dung.add(t.toLowerCase()); files.push([t + ".mp3", new Uint8Array(await mp3(cat(kenh, ds[l.dataset.i])).arrayBuffer())]); }
        taiVe(zip(files), ten + " - sfx.zip"); nz.disabled = false; noi(`Xong ${files.length} tiếng.`);
      };
      veCat();
    }

    const cat1 = n => { ds = cach === "hinh" ? theoCanh(db, doiCanh(hinh.doi, hinh.nhipDoi, -n)) : timDoan(db, n); };
    function veCat() {
      const keo = kq.querySelector('[type="range"]'), hc = cach === "hinh", n = hc ? -12 : tuDong(db);
      [keo.min, keo.max, keo.value] = hc ? [-40, -3, n] : [-60, -10, n];
      const c = kq.querySelector(".tt-cach"); c.hidden = !hinh;
      c.innerHTML = hinh ? [["hinh", "Theo hình"], ["tieng", "Theo tiếng"]].map(([k, t]) => `<button data-cach="${k}" aria-pressed="${k === cach}">${t}</button>`).join("") : "";
      c.querySelectorAll("button").forEach(b => b.onclick = () => { cach = b.dataset.cach; veCat(); });
      const d = kq.querySelector(".tt-dai");
      d.innerHTML = hinh ? `<p>Tự cắt theo hình: chạm khung đầu rồi chạm khung cuối, bấm Thêm.</p><div class="tt-cuon" tabindex="0">${Array.from({ length: hinh.so }, (_, i) => `<button type="button" data-k="${i}" aria-label="Giây ${so(i / hinh.nhip)}">${khung((i + .5) / hinh.nhip, 60)}<small>${so(i / hinh.nhip)}</small></button>`).join("")}</div>` : "";
      let dau = null;
      d.onclick = v => {
        const b = v.target.closest("[data-k]"); if (!b) return;
        const i = +b.dataset.k, th = kq.querySelector(".tt-them");
        const tu = dau === null || i < dau ? i : dau;
        th.a.value = so(tu / hinh.nhip); th.b.value = tu === i && dau !== i ? "" : so((i + 1) / hinh.nhip);
        dau = th.b.value ? null : i;
        d.querySelectorAll("[data-k]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.k >= tu && +x.dataset.k <= i));
      };
      cat1(n); ve();
    }

    function ve() {
      const dai = kenh[0].length / RATE, keo = kq.querySelector('[type="range"]');
      kq.querySelector(".tt-nhay span").textContent = `${ds.length} tiếng`;
      kq.querySelector(".tt-goi").textContent = cach === "hinh" ? "Mỗi lần đổi cảnh là một tiếng. Thiếu tiếng: kéo sang phải. Bị cắt vụn: kéo sang trái." : ds.length > 1 ? "Tiếng dính vào nhau: kéo sang phải. Bị cắt vụn: kéo sang trái." : "Chỉ thấy một đoạn dài: có nhạc nền hoặc giọng nói liên tục. Bỏ nhạc nền bằng AI trước, kéo Độ nhạy sang phải, hoặc nghe rồi tự thêm đoạn bên dưới.";
      kq.querySelector(".tt-ds").innerHTML = ds.map((d, i) => `<li data-i="${i}"><input type="checkbox" checked aria-label="Chọn tiếng ${i + 1}"><button type="button" class="tt-nghe" aria-label="Nghe tiếng ${i + 1}">▶</button><input type="text" value="sfx-${String(i + 1).padStart(2, "0")}" aria-label="Tên file" maxlength="50"><small>${so(d[0])} s, dài ${so(d[1] - d[0])} s</small>${hinh ? `<span class="tt-anh">${[.1, .5, .9].map(p => khung(d[0] + (d[1] - d[0]) * p, 60)).join("")}</span>` : ""}<button type="button" class="tt-tai1" aria-label="Tải tiếng ${i + 1}">⬇</button></li>`).join("");
      const c = kq.querySelector("canvas"), W = c.width = Math.max(280, c.clientWidth) * 2, H = c.height = 144, g = c.getContext("2d"), mau = getComputedStyle(e);
      g.fillStyle = mau.getPropertyValue("--chip"); for (const [a, b] of ds) g.fillRect(a / dai * W, 0, Math.max(2, (b - a) / dai * W), H);
      g.fillStyle = mau.color; const m = Math.max(1, W / db.length);
      db.forEach((x, i) => { const h = Math.max(2, (x + 60) / 60 * H); g.fillRect(i / db.length * W, (H - h) / 2, m, h); });
      keo.setAttribute("aria-valuetext", `${ds.length} tiếng`);
    }
    kq.addEventListener("click", v => {
      const li = v.target.closest(".tt-ds li"); if (!li) return;
      if (v.target.closest(".tt-nghe")) {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); try { nguon?.stop(); } catch {}
        const k = cat(kenh, ds[li.dataset.i]), b = ctx.createBuffer(k.length, k[0].length, RATE); k.forEach((x, i) => b.copyToChannel(x, i));
        nguon = ctx.createBufferSource(); nguon.buffer = b; nguon.connect(ctx.destination); nguon.start();
      }
      if (v.target.closest(".tt-tai1")) taiVe(mp3(cat(kenh, ds[li.dataset.i])), tenFile(li.querySelector('[type="text"]').value) + ".mp3");
    });
    f.onsubmit = async v => {
      v.preventDefault(); nut.disabled = true; kq.hidden = true; noi("Đang lấy tiếng từ link, thường mất vài giây…");
      try {
        const r = await fetch(`${API}?link=${encodeURIComponent(f.link.value.trim())}`);
        if (!r.ok) { const l = await r.json().catch(() => ({})); throw Error(l.loi || "Máy chủ đang bận, thử lại sau ít phút."); }
        layHinh(fetch(`${API}?hinh=1&link=${encodeURIComponent(f.link.value.trim())}`).then(x => x.ok ? x.json() : Promise.reject()).then(hinhTuMay));
        await mo(await r.blob(), decodeURIComponent(r.headers.get("X-Ten") || ""), true);
      } catch (x) { noi(x instanceof TypeError ? "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại." : x.message, true); }
      nut.disabled = false;
    };
    e.querySelector('[type="file"]').onchange = v => { const x = v.target.files[0]; if (x) { kq.hidden = true; layHinh(/^audio/.test(x.type) ? Promise.reject() : hinhTuFile(x)); mo(x, x.name.replace(/\.[^.]+$/, ""), /\.mp3$/i.test(x.name)); } };
  }
  return { gan, doiCanh, theoCanh, doTo, timDoan, tuDong, docGio, cat, zip, tenFile, crc };
})();
if (typeof module !== "undefined") module.exports = TAI_TIENG;
