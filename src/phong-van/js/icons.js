/* Icon tự vẽ: nét dùng currentColor, mảng màu dùng biến --pk của giao diện */
const ICONS={
cup:'<path class="f" d="M4 10h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M17 11h1.500a2.500 2.500 0 0 1 0 5H17M8 7V4M12.500 7V4"/>',
cal:'<rect class="f" x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8.500 15l2.200 2 4.300-4"/>',
chat:'<path class="f" d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5l-4.500 4v-4H7a3 3 0 0 1-3-3z"/><path d="M10 8.500a2 2 0 1 1 2.600 1.900c-.4.200-.6.500-.6 1M12 13.500v.1"/>',
mic:'<rect class="f" x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>',
note:'<rect class="f" x="6" y="3.500" width="13" height="17" rx="2.500"/><path d="M4 8h4M4 12h4M4 16h4M11.500 8.500h4.500M11.500 12.500h4.500"/>',
star:'<path style="fill:#fbd35f" d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
code:'<rect class="f" x="3.500" y="5" width="17" height="12" rx="2.500"/><path d="M10 9l-2.300 2L10 13M14 9l2.300 2L14 13M8.500 20.500h7"/>',
clock:'<circle class="f" cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.700 1.800M5 4.500L3 6.500M19 4.500l2 2"/>',
plant:'<path class="f" d="M7 15h10l-1.200 6H8.200z"/><path style="fill:#a5dcae" d="M12 11c0-3.500-2.500-5.500-6.500-5.500C5.500 9.500 8 11 12 11zM12 9.500c0-3.300 2.300-5.500 6.500-5.500 0 4-2.500 5.500-6.500 5.500z"/><path d="M12 9.500V15"/>',
book:'<path class="f" d="M12 7c-2-1.700-5-2-8.500-1.500v13C7 18 10 18.300 12 20c2-1.700 5-2 8.500-1.500v-13C17 5 14 5.300 12 7z"/><path d="M12 7v13"/>',
layers:'<path class="f" d="M12 3.500l8.500 4.500L12 12.500 3.500 8z"/><path d="M3.500 12l8.500 4.500 8.500-4.500M3.500 16l8.500 4.500 8.500-4.500"/>',
chip:'<rect class="f" x="6.500" y="6.500" width="11" height="11" rx="2"/><path d="M10 3.500v3M14 3.500v3M10 17.500v3M14 17.500v3M3.500 10h3M3.500 14h3M17.500 10h3M17.500 14h3"/>',
leaf:'<path style="fill:#a5dcae" d="M19.500 4.500C9 4 4.500 8.500 5.500 17c8.500 1.500 14-3.500 14-12.500z"/><path d="M4 20.500c2-5 5.500-8.500 10-10.500"/>',
db:'<path class="f" d="M5 6.500v11c0 1.700 3.100 3 7 3s7-1.300 7-3v-11"/><ellipse class="f" cx="12" cy="6.500" rx="7" ry="3"/><path d="M5 12c0 1.700 3.100 3 7 3s7-1.300 7-3"/>',
lock:'<rect class="f" x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>',
box:'<path class="f" d="M12 3.500l8 4v9l-8 4-8-4v-9z"/><path d="M4 7.500l8 4 8-4M12 11.500v9"/>',
mail:'<rect class="f" x="3.500" y="6" width="17" height="12.500" rx="2.500"/><path d="M4.500 8l7.500 5.500L19.500 8"/>',
nodes:'<path d="M12 8v4M12 12l-6 4M12 12l6 4"/><circle class="f" cx="12" cy="6" r="2.700"/><circle class="f" cx="5.500" cy="17.500" r="2.700"/><circle class="f" cx="18.500" cy="17.500" r="2.700"/>',
gem:'<path class="f" d="M7 4.500h10l4 5.500-9 10-9-10z"/><path d="M3 10h18M9 10l3 10 3-10"/>',
plug:'<path class="f" d="M7 9h10v3.500a5 5 0 0 1-10 0z"/><path d="M9.500 9V4.500M14.500 9V4.500M12 17.500V21"/>'};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]||ICONS.book}</svg>`;
const TOPIC_ICON={core:'cup',java8:'layers',conc:'layers',jvm:'chip',spring:'leaf',jpa:'db',sql:'db',rest:'lock',test:'box',mq:'mail',micro:'nodes',solid:'gem',design:'nodes',prod:'clock',work:'note',ext:'plug',star:'note',hr:'chat',other:'note',backend:'book',mock1:'mic',mock2:'mic',weak1:'star',all:'book',last:'plant'};
/* mặt cảm xúc cho mức tự chấm: 1 không biết, 2 ấp úng, 3 tốt */
const FACE={1:['#a9cdf0','<path d="M8.500 16.500c1.800-2 5.200-2 7 0M8.500 10v.8M15.500 10v.8"/>'],2:['#ffd98a','<path d="M8.500 15.500c1.200-1 2.200.8 3.500 0s2.300-.8 3.500 0M8.500 10v.8M15.500 10v.8"/>'],3:['#a5dcae','<path d="M8 14c1.800 3 6.200 3 8 0M7.500 10.500c.5-1 1.700-1 2.200 0M14.300 10.500c.5-1 1.700-1 2.200 0"/>']};
const face=r=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" style="fill:${FACE[r][0]}"/>${FACE[r][1]}</svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const EDIT_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z"/><path d="M14 6.500l3.500 3.500"/></svg>';
const STAR_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/></svg>';
