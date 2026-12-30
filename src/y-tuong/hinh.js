/* Hình minh hoạ và bản thử bấm được cho bài viết.
   Trong file Markdown, viết một khối ```<loại>. Dòng "= ..." là tiêu đề của hình. Cách viết từng loại: xem HINH.md */
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* chữ trong hình: `code`, **đậm**, " // " là xuống dòng */
  const chu = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/ \/\/ /g, "<br>");
  const cot = l => l.split(/(?:^|\s)\|(?=\s|$)/).map(x => x.trim());
  const nut = l => [...l.matchAll(/\[([^\]]+)\]/g)].map(m => `<span class="h-nut">${chu(m[1])}</span>`).join("");

  /* dòng trong màn hình phác hoạ:  # nhóm · [x]/[ ] việc | phải · ! cảnh báo · ~ thanh | % · > nút · - dòng thường */
  function dong(l) {
    let m;
    if (l.startsWith("# ")) return `<div class="h-nhom">${chu(l.slice(2))}</div>`;
    if (l.startsWith("> ")) return `<div class="h-hang-nut">${nut(l)}</div>`;
    if (l.startsWith("~ ")) { const [t, p, r] = cot(l.slice(2)); return `<div class="h-thanh"><span>${chu(t)}</span><span>${chu(r || p + "%")}</span><i><b style="width:${Math.min(100, +p || 0)}%"></b></i></div>`; }
    if ((m = l.match(/^\[([ x])\] (.*)$/))) { const [t, r] = cot(m[2]); return `<div class="h-dong ${m[1] === "x" ? "xong" : ""}"><span class="h-o" aria-label="${m[1] === "x" ? "đã xong" : "chưa xong"}">${m[1] === "x" ? "✓" : ""}</span><span>${chu(t)}</span>${r ? `<em>${chu(r)}</em>` : ""}</div>`; }
    const canh = l.startsWith("! "), [t, r] = cot(l.replace(/^[!-] /, ""));
    return `<div class="h-dong ${canh ? "canh" : ""}"><span>${chu(t)}</span>${r ? `<em>${chu(r)}</em>` : ""}</div>`;
  }

  const LOAI = {
    luong: d => `<ol class="h-luong" style="--n:${d.length > 5 ? 3 : d.length}${d.length > 5 ? ";padding-right:26px" : ""}">${d.map(l => { const [i, t, m] = cot(l); return `<li><span class="h-ic" aria-hidden="true">${esc(i)}</span><b>${chu(t)}</b>${m ? `<small>${chu(m)}</small>` : ""}</li>`; }).join("")}</ol>`,
    chat: d => `<div class="h-may"><div class="h-chat">${d.map(l => l.startsWith("# ") ? `<p class="h-gio">${chu(l.slice(2))}</p>` : l.startsWith("[") ? `<div class="h-hang-nut">${nut(l)}</div>` :
      `<p class="${l.startsWith("> ") ? "toi" : "bot"}"><span class="h-an">${l.startsWith("> ") ? "Bạn: " : "Bot: "}</span>${chu(l.slice(2))}</p>`).join("")}</div></div>`,
    dienthoai: d => `<div class="h-may"><div class="h-mh">${d.map(dong).join("")}</div></div>`,
    manhinh: (d, t) => `<div class="h-cua"><div class="h-cua-dau" aria-hidden="true"><i></i><i></i><i></i><span>${esc(t)}</span></div><div class="h-mh">${d.map(dong).join("")}</div></div>`,
    sosanh: d => { const [a, b] = cot(d[0]), r = d.slice(1).map(cot); return `<div class="h-ss"><div class="cu"><b>${chu(a)}</b><ul>${r.map(x => x[0] ? `<li>${chu(x[0])}</li>` : "").join("")}</ul></div><div class="moi"><b>${chu(b)}</b><ul>${r.map(x => x[1] ? `<li>${chu(x[1])}</li>` : "").join("")}</ul></div></div>`; },
    lotrinh: d => `<ol class="h-lt">${d.map(l => { const [a, t, m] = cot(l); return `<li><span>${chu(a)}</span><div><b>${chu(t)}</b>${m ? `<small>${chu(m)}</small>` : ""}</div></li>`; }).join("")}</ol>`,
    the: d => `<div class="h-the">${d.map(l => { const [i, t, m] = cot(l); return `<div><span class="h-ic" aria-hidden="true">${esc(i)}</span><b>${chu(t)}</b>${m ? `<small>${chu(m)}</small>` : ""}</div>`; }).join("")}</div>`,
    thu: d => `<div class="h-thu" data-thu="${esc(d[0])}"></div>`
  };

  /* ---------- bản thử bấm được ---------- */
  const tien = n => Math.round(n).toLocaleString("vi-VN") + "đ";
  /* "50k", "1tr2", "1.200.000" -> số tiền */
  function docTien(s) {
    let m;
    if ((m = s.match(/^(\d+)(?:tr|m)(\d{0,3})$/i))) return +m[1] * 1e6 + (m[2] ? +("0." + m[2]) * 1e6 : 0);
    if ((m = s.match(/^(\d+(?:[.,]\d+)?)k$/i))) return parseFloat(m[1].replace(",", ".")) * 1e3;
    if ((m = s.match(/^(\d+[.,]\d+)tr$/i))) return parseFloat(m[1].replace(",", ".")) * 1e6;
    if (/^\d{1,3}([.,]\d{3})+$/.test(s) || /^\d{4,}$/.test(s)) return +s.replace(/[.,]/g, "");
    return 0;
  }
  const NHOM = [["Ăn uống", /cafe|cà phê|cơm|phở|bún|trà|ăn|nhậu/i], ["Đi lại", /grab|xăng|taxi|xe|vé|gửi xe/i], ["Nhà ở, hoá đơn", /điện|nước|nhà|mạng|wifi/i], ["Mua sắm", /shopee|lazada|áo|giày|mua/i], ["Hiếu hỉ", /cưới|mừng|quà/i], ["Học tập", /sách|khoá|khóa|học/i]];
  const o = (nhan, gt, id) => `<label>${nhan}<input data-o="${id}" value="${esc(gt)}" autocomplete="off"></label>`;
  const THU = {
    "chi-tieu": h => { const ds = [];
      h.innerHTML = `${o("Nhắn cho bot", "50k cafe", "t")}<button type="button">Gửi</button><div data-kq aria-live="polite"></div>`;
      const q = h.querySelector("[data-kq]"), i = h.querySelector("input");
      const gui = () => { const w = i.value.trim().split(/\s+/), k = w.findIndex(x => docTien(x)); if (k < 0) { q.innerHTML = `<p>Chưa thấy số tiền. Thử <code>50k cafe</code>, <code>1tr2 tiền nhà</code> hoặc <code>280.000 shopee</code>.</p>`; return; }
        const t = w.filter((_, j) => j !== k).join(" ") || "không ghi"; ds.push([docTien(w[k]), t, (NHOM.find(n => n[1].test(t)) || ["Khác"])[0]]);
        const tong = {}; ds.forEach(d => tong[d[2]] = (tong[d[2]] || 0) + d[0]); const max = Math.max(...Object.values(tong));
        q.innerHTML = `<p>Đã ghi <b>${tien(ds.at(-1)[0])}</b> cho “${esc(t)}”, nhóm <b>${ds.at(-1)[2]}</b>.</p>${Object.entries(tong).map(([a, b]) => `<div class="h-thanh"><span>${a}</span><span>${tien(b)}</span><i><b style="width:${b / max * 100}%"></b></i></div>`).join("")}`; i.select(); };
      h.querySelector("button").onclick = gui; i.onkeydown = e => { if (e.key === "Enter") gui(); }; },
    "bao-thuc": h => { const N = [["Dậy sớm", ["05:00", "05:30", "06:00", "07:30"], 1], ["Đặt xe ra HN", ["13:00", "13:15"], 0], ["Về quê", ["08:30", "09:00", "09:15"], 0]];
      const ve = () => { h.innerHTML = N.map((n, i) => `<div class="h-nhombt ${n[2] ? "bat" : ""}"><button type="button" role="switch" aria-checked="${!!n[2]}" data-n="${i}"><b>${n[0]}</b><span>${n[2] ? "Đang bật" : "Đang tắt"}</span></button><p>${n[1].map(g => `<span>${g}</span>`).join("")}</p></div>`).join("") + `<p>Sẽ reo: <b>${N.filter(n => n[2]).flatMap(n => n[1]).sort().join(", ") || "không có giờ nào"}</b></p>`; };
      ve(); h.onclick = e => { const b = e.target.closest("[data-n]"); if (b) { N[b.dataset.n][2] ^= 1; ve(); h.querySelector(`[data-n="${b.dataset.n}"]`).focus(); } }; },
    "nhac": h => { h.innerHTML = `${o("Nhắn cho bot", "/nhac 30p tắt bếp", "t")}<div data-kq aria-live="polite"></div><p class="h-goi">Thử: <button type="button">/nhac 20:00 ra ngân hàng</button><button type="button">/nhac 2h gọi về nhà</button><button type="button">/nhac mỗi thứ 2 8:00 họp nhóm</button></p>`;
      const i = h.querySelector("input"), q = h.querySelector("[data-kq]"), hai = n => String(n).padStart(2, "0"), g = d => `${hai(d.getHours())}:${hai(d.getMinutes())}, ${["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
      const doc = () => { const s = i.value.replace(/^\/nhac\s*/i, "").trim(); let m, d = new Date(), lap = "", viec = "";
        if ((m = s.match(/^mỗi thứ ([2-7]) (\d{1,2}):(\d{2}) (.+)$/i))) { d.setHours(+m[2], +m[3], 0, 0); let c = (+m[1] - 1 - d.getDay() + 7) % 7; if (!c && d <= new Date()) c = 7; d.setDate(d.getDate() + c); lap = ", lặp mỗi tuần"; viec = m[4]; }
        else if ((m = s.match(/^(\d{1,2}):(\d{2}) (.+)$/)) && +m[1] < 24 && +m[2] < 60) { d.setHours(+m[1], +m[2], 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); viec = m[3]; }
        else if ((m = s.match(/^(\d{1,3})(p|h) (.+)$/i))) { d = new Date(+d + m[1] * (m[2].toLowerCase() === "h" ? 36e5 : 6e4)); viec = m[3]; }
        q.innerHTML = viec ? `<p>⏰ Sẽ nhắc “<b>${esc(viec)}</b>” lúc <b>${g(d)}</b>${lap}.</p>` : `<p>Bot chưa hiểu giờ này. Dùng một trong ba kiểu bên dưới.</p>`; };
      i.oninput = doc; h.querySelectorAll(".h-goi button").forEach(b => b.onclick = () => { i.value = b.textContent; doc(); }); doc(); },
    "canh-gioi": h => { const C = [["Luyện Khí", 0, 40, 4], ["Trúc Cơ", 40, 100, 6], ["Kim Đan", 100, 250, 15], ["Nguyên Anh", 250, 500, 25], ["Hoá Thần", 500, 1e9, 0]];
      h.innerHTML = `<label>Số giờ đã học: <b data-g></b><input type="range" min="0" max="520" value="54"></label><div data-kq aria-live="polite"></div>`;
      const i = h.querySelector("input"), ve = () => { const g = +i.value, c = C.find(x => g < x[2]); h.querySelector("[data-g]").textContent = g + " giờ";
        const p = c[3] ? (g - c[1]) / (c[2] - c[1]) * 100 : 100; h.querySelector("[data-kq]").innerHTML = `<p>Cảnh giới: <b>${c[0]}${c[3] ? ", tầng " + (Math.floor((g - c[1]) / c[3]) + 1) : ""}</b></p><div class="h-thanh"><span>${c[3] ? "Còn " + (c[2] - g) + " giờ để đột phá" : "Cảnh giới cao nhất"}</span><span></span><i><b style="width:${p}%"></b></i></div>`; };
      i.oninput = ve; ve(); }
  };

  const CSS = `
.hinh{margin:18px 0 22px;padding:16px 18px 18px;background:var(--card);border:1.5px solid var(--line);border-radius:18px;font-size:.95rem;line-height:1.45}
.hinh>figcaption{font-weight:700;margin-bottom:12px}
.body a,.body :not(pre)>code{overflow-wrap:anywhere}
.h-an{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.h-ic{font-size:1.5rem;line-height:1.2}
.hinh small{display:block;font-size:.86rem;color:var(--muted)}
.body .h-luong,.body .h-lt{list-style:none;margin:0;padding:0}
.h-luong{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px 30px}
.body .h-luong li{position:relative;margin:0;padding:12px;border-radius:14px;background:var(--chip);display:flex;flex-direction:column;gap:3px;min-width:0}
.h-luong small{color:var(--text)!important}
.h-luong li:not(:last-child)::after{content:"→";position:absolute;right:-24px;top:50%;transform:translateY(-50%);font-size:1.2rem;font-weight:700;color:var(--accent)}
.h-the{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px 22px}
.h-the>div{display:flex;flex-direction:column;gap:2px;border-top:2px solid var(--accent);padding-top:8px}
.h-may{max-width:340px;margin:0 auto;border:7px solid var(--text);border-radius:30px;overflow:hidden;background:var(--bg)}
.h-chat{display:flex;flex-direction:column;gap:8px;padding:18px 12px}
.h-chat p{margin:0;padding:8px 12px;border-radius:15px;max-width:86%;overflow-wrap:anywhere;position:relative}
.h-chat .toi{align-self:flex-end;background:var(--chip);border-bottom-right-radius:4px}
.h-chat .bot{align-self:flex-start;background:var(--card);border:1px solid var(--line);border-bottom-left-radius:4px}
.h-chat .h-gio{align-self:center;padding:0;font-size:.82rem;color:var(--muted)}
.h-hang-nut{display:flex;flex-wrap:wrap;gap:7px;padding:4px 0}
.h-nut{padding:5px 12px;border:1.5px solid var(--accent);border-radius:12px;font-weight:700;color:var(--accent);background:var(--card);font-size:.88rem}
.h-mh{padding:14px 16px}
.h-cua{border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}
.h-cua-dau{display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--chip);font-size:.86rem;font-weight:700}
.h-cua-dau i{width:10px;height:10px;border-radius:50%;background:var(--muted);opacity:.5}.h-cua-dau span{margin-left:6px}
.h-nhom{font-weight:700;margin:12px 0 4px}.h-nhom:first-child{margin-top:0}
.h-dong{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)}
.h-dong>span:not(.h-o){flex:1;min-width:0;overflow-wrap:anywhere}.h-dong em{font-style:normal;color:var(--muted);font-size:.88rem;text-align:right}
.h-dong.canh{color:#a8172c;font-weight:700}.h-dong.canh em{color:inherit}
.toi .h-dong.canh{color:#ff9d98}
.h-o{flex:none;width:20px;height:20px;border:2px solid var(--accent);border-radius:6px;display:grid;place-items:center;font-size:.8rem;font-weight:700;color:var(--accent)}
.h-thanh{display:grid;grid-template-columns:1fr auto;gap:3px 10px;padding:6px 0}.h-thanh i{grid-column:1/-1;height:9px;border-radius:5px;background:var(--chip);overflow:hidden}.h-thanh i b{display:block;height:100%;background:var(--accent)}
.h-ss{display:grid;grid-template-columns:1fr 1fr;gap:14px}.h-ss>div{padding:12px 16px;border-radius:14px;border:1.5px solid var(--line)}.h-ss .moi{background:var(--chip);border-color:var(--accent)}
.body .h-ss ul{margin:6px 0 0;padding-left:18px}
.body .h-lt li{display:grid;grid-template-columns:92px 1fr;gap:14px;margin:0;padding:0 0 14px}.h-lt li>span{font-weight:700;color:var(--accent)}.h-lt li>div{border-left:3px solid var(--accent);padding-left:14px}
.h-thu label{display:block;font-weight:700}.h-thu input:not([type=range]){display:block;width:100%;min-height:44px;margin:6px 0 10px;padding:8px 12px;font:inherit;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text)}
.h-thu input[type=range]{display:block;width:100%;height:44px;accent-color:var(--accent)}
.h-thu button{font:inherit;font-weight:700;min-height:44px;padding:6px 16px;border-radius:14px;border:1.5px solid var(--accent);background:var(--card);color:var(--accent);cursor:pointer}
.h-thu p{margin:10px 0 4px}.h-goi{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.h-nhombt{border-bottom:1px solid var(--line);padding:10px 0}.h-nhombt button{display:flex;justify-content:space-between;width:100%;text-align:left}.h-nhombt.bat button{background:var(--accent);color:var(--card)}
.h-nhombt p{display:flex;flex-wrap:wrap;gap:12px;opacity:.6}.h-nhombt.bat p{opacity:1;font-weight:700}
.body table{display:block;overflow-x:auto}
@media(max-width:900px){.h-luong{grid-template-columns:1fr;gap:26px;padding-right:0!important}.h-luong li:not(:last-child)::after{content:"↓";right:auto;left:50%;top:auto;bottom:-25px;transform:translateX(-50%)}}
@media(max-width:640px){.hinh{padding:14px}.h-ss{grid-template-columns:1fr}.body .h-lt li{grid-template-columns:1fr;gap:4px}}`;

  function ve(goc) {
    if (!document.getElementById("css-hinh")) { const s = document.createElement("style"); s.id = "css-hinh"; s.textContent = CSS; document.head.append(s); }
    goc.querySelectorAll("pre > code[class^=language-]").forEach(c => {
      const loai = c.className.slice(9); if (!LOAI[loai]) return;
      let d = c.textContent.split("\n").map(x => x.trim()).filter(Boolean), t = "";
      if (d[0]?.startsWith("= ")) t = d.shift().slice(2);
      const f = document.createElement("figure"); f.className = "hinh";
      f.innerHTML = (t && loai !== "manhinh" ? `<figcaption>${chu(t)}</figcaption>` : "") + LOAI[loai](d, t);
      c.parentElement.replaceWith(f);
      f.querySelectorAll("[data-thu]").forEach(h => THU[h.dataset.thu]?.(h));
    });
  }
  window.HINH = { ve, LOAI: Object.keys(LOAI), THU: Object.keys(THU), docTien };
})();
