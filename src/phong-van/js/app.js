{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const md=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const ans=a=>`<div class="ans">${a.split(' ¶ ').map(p=>`<p>${md(p)}</p>`).join('')}${termsIn(a).map(([w,m])=>`<p class="term"><b>${w}</b>: ${m}</p>`).join('')}</div>`;
const lines=t=>t.trim().split('\n');

/* dữ liệu */
const D=[],names={},Q=[];
for(const l of lines(PLAN)){
  const b=l.slice(2);
  if(l[0]==='@'){const [y,m,d]=b.split('-').map(Number),at=new Date(y,m-1,d);D.push({n:D.length,date:b.trim(),at,dd:d,dm:`${d}/${m}`,w:['CN','T2','T3','T4','T5','T6','T7'][at.getDay()],t:[]})}
  else{const d=D.at(-1);
    if(l.startsWith('##')){const m=l.slice(3).match(/^(\S+) (.+)$/);names[m[1]]=m[2];d.t.push({k:m[1],name:m[2],i:[]})}
    else{const t=d.t.at(-1),[x,to]=b.split(' => ');t.i.push({x,to:to?to.split(', ').map(s=>'q-'+s):[],hot:l[0]==='*',id:`i-${t.k}-${t.i.length}`})}}
}
{let k,n;for(const l of lines(BANK)){const b=l.slice(2);
  if(l[0]==='#'){k=b;n=0}else if(l[0]==='?'||l[0]==='*')Q.push({k,q:b,hot:l[0]==='*',id:`q-${k}-${n++}`});else Q.at(-1).a=b}}
/* câu hỏi xoáy gắn với từng câu: X['q-core-0']=[[hỏi,đáp],...] */
const X={};{let k;for(const l of lines(DEEP))if(l[0]==='#')X[k='q-'+l.slice(2)]=[];else X[k].push(l.slice(2).split(' => '))}
names.design='System design';names.prod='Tình huống production';names.work='Dự án và tình huống';names.ext='Gọi API hệ thống ngoài';names.hr='Câu hỏi nhân sự';names.other='Other';names.backend='Khái niệm Backend';
const qk=[...new Set(Q.map(q=>q.k))], byId=Object.fromEntries(Q.map(q=>[q.id,q]));
/* số câu để gọi tên: 1.2 là chủ đề 1 câu 2, 1.2.a là câu xoáy đầu tiên của nó. Chỉ để hiện, dữ liệu lưu vẫn theo id */
qk.forEach((k,i)=>Q.filter(q=>q.k===k).forEach((q,n)=>q.no=`${i+1}.${n+1}`));
const num=s=>`<span class="no">${s}</span> `,qh=q=>num(q.no)+md(q.q),xno=(q,i)=>`${q.no}.${String.fromCharCode(97+i)}`;
const RL=['Chưa chấm','Không biết','Ấp úng','Tốt'];
/* câu chưa thuộc mục nào thì gom vào một mục cuối, cũng có ô tròn */
D.forEach(d=>d.t.forEach(t=>{const has=new Set(t.i.flatMap(i=>i.to)),l=Q.filter(q=>q.k===t.k&&!has.has(q.id));
  if(l.length)t.i.push({x:'Câu khác trong chủ đề',to:l.map(q=>q.id),id:`i-${t.k}-khac`})}));
/* đơn vị tính xong: từng câu hỏi (d-core-1), hoặc cả dòng nếu dòng đó chỉ là việc cần làm */
const leaves=i=>i.to.length?i.to.map(x=>'d'+x.slice(1)):[i.id],units=l=>[...new Set(l.flatMap(leaves))].map(id=>({id}));
D.forEach(d=>{d.items=units(d.t.flatMap(t=>t.i));d.qn=d.items.filter(x=>x.id[0]==='d').length;d.q=Q.filter(q=>d.t.some(t=>t.k===q.k))});

/* lưu: bản trong trình duyệt + kho riêng của người xem */
let S={},P={},T={},put=null; /* T: lúc sửa gần nhất của từng mục, dùng khi gộp hai máy */
const chain={};
try{const o=JSON.parse(localStorage.getItem('onjava')||'{}');S=o.S||{};P=o.P||{};T=o.T||{}}catch(e){}
/* nhiều thay đổi liền nhau (tick cả mục) chỉ ghi một lần, ngay sau khi xử lý xong */
let kept=false;
const keep=()=>{if(kept)return;kept=true;queueMicrotask(()=>{kept=false;try{localStorage.setItem('onjava',JSON.stringify({S,P,T}))}catch(e){}window.SYNC?.touch()})};
const say=t=>$('saved').textContent=t;
const push=k=>{if(!put)return;
  chain[k]=(chain[k]||Promise.resolve()).then(async()=>{if(!(k in P))return;const v=P[k];
    try{await put(k,v);if(P[k]===v)delete P[k];keep();say(Object.keys(P).length?'Đang lưu':'Đã lưu')}
    catch(e){say('Chưa lưu được lên tài khoản, vẫn giữ trong trình duyệt này')}})};
const save=(k,v)=>{if(S[k]===v)return;S[k]=v;P[k]=v;T[k]=Date.now();keep();push(k)};
const done=a=>a.filter(x=>S[x.id]).length;
/* trước đây tích theo cả mục: chuyển sang từng câu, chỉ chạy một lần cho mỗi mục */
function migrate(){D.forEach(d=>d.t.forEach(t=>t.i.forEach(i=>{if(!i.to.length||!S[i.id])return;leaves(i).forEach(x=>{if(S[x]===undefined)save(x,1)});save(i.id,0)})))}
migrate();

/* dải ngày: n là thứ tự ngày trong lộ trình, tính từ 0. today: -1 là chưa bắt đầu, 99 là đã qua */
const now=new Date(),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()),LAST=D.length-1,A=D[0],Z=D[LAST];
const today=mid<A.at?-1:mid>Z.at?99:Math.max(0,D.findLastIndex(d=>d.at<=mid));
let view='',day=Math.min(LAST,Math.max(0,today));
const M1=Math.max(...D.map(d=>d.items.length));
$('b1').innerHTML=D.map(d=>`<button data-d="${d.n}" aria-label="${d.w} ngày ${d.dm}"><span class="bar" style="height:${d.items.length/M1*85}%"><i></i></span>${d.dd}</button>`).join('');
/* lịch: các tuần đủ từ thứ Hai, chứa trọn lộ trình; mỗi ô tô dần theo tiến độ */
const mon=new Date(A.at);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
const cells=Math.ceil((Math.round((Z.at-mon)/864e5)+1)/7)*7,my=d=>`${d.getMonth()+1}/${d.getFullYear()}`;
$('month').textContent=my(A.at)===my(Z.at)?`Tháng ${my(A.at)}`:`Tháng ${my(A.at)} - ${my(Z.at)}`;
$('cal').innerHTML=['T2','T3','T4','T5','T6','T7','CN'].map(w=>`<small>${w}</small>`).join('')+Array.from({length:cells},(_,i)=>{
  const c=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i),d=D.find(d=>+d.at===+c);return d?`<button data-d="${d.n}" class="${d.n===today?'now':''}">${d.dd}</button>`:`<span>${c.getDate()}</span>`}).join('');
$('tp').innerHTML=qk.map(k=>`<button data-go="${k}">${esc(names[k])}<span><i></i></span><small></small></button>`).join('');
const left=Math.round((Z.at-mid)/864e5),running=today>=0&&today!==99;
$('left').textContent=(running?`Hôm nay ${mid.getDate()}/${mid.getMonth()+1} · `:'')+`Lộ trình ${A.dm} - ${Z.dm}/${Z.at.getFullYear()}`;
$('nleft').textContent=today<0?A.dm:running&&left>0?`${left} ngày`:running?'Hôm nay':'Đã xong';
$('nleft2').textContent=today<0?'Ngày bắt đầu':running&&left>0?`Còn đến ${Z.dm}`:running?'Ngày cuối cùng':'Lộ trình';
const byK=Object.fromEntries(qk.map(k=>[k,Q.filter(q=>q.k===k)])),QD=Q.map(q=>({id:'d'+q.id.slice(1)}));
/* biểu đồ chỉ nằm ở Lịch học; đang ở mục khác thì để lúc quay lại mới vẽ */
let stale=false;
function strips(){
  if(view&&view!=='lich'){stale=true;return}stale=false;
  D.forEach((d,i)=>{
    const c=$('b1').children[i],p=done(d.items)/d.items.length*100;
    c.querySelector('i').style.height=p+'%';c.setAttribute('aria-pressed',d.n===day);
    const e=$('cal').querySelector(`[data-d="${d.n}"]`);e.style.setProperty('--p',p+'%');e.setAttribute('aria-pressed',d.n===day);
    e.setAttribute('aria-label',`${d.w} ngày ${d.dm}${d.n===today?', hôm nay':''}, xong ${done(d.items)}/${d.items.length}`)});
  qk.forEach((k,i)=>{const l=byK[k],e=$('tp').children[i];
    e.querySelector('i').style.width=done(l)/l.length*100+'%';e.querySelector('small').textContent=`${done(l)}/${l.length}`});
  const I=QD,p=Math.round(done(I)/I.length*100)+'%';
  $('n1').textContent=`${done(I)}/${I.length} câu`;$('n3').textContent=`${done(Q)}/${Q.length}`;
  $('pct').textContent=p;$('ring').style.setProperty('--p',p);
  const d=D.find(d=>d.n===day);
  $('daysum').textContent=`Xong ${done(d.items)}/${d.items.length} ${d.qn?'câu':'việc'}`;
  document.querySelectorAll('#topics .t').forEach((e,i)=>{const l=units(d.t[i].i);e.querySelector('h3 small').textContent=`${done(l)}/${l.length}`});
}

/* thu gọn cột trái */
const root=document.documentElement,fold=()=>{const m=root.dataset.mini==='1',b=$('fold');b.setAttribute('aria-expanded',!m);b.setAttribute('aria-label',m?'Mở rộng cột trái':'Thu gọn cột trái');b.title=b.getAttribute('aria-label')};
$('fold').addEventListener('click',()=>{root.dataset.mini=root.dataset.mini==='1'?'0':'1';fold();try{localStorage.setItem('onjava-gon',root.dataset.mini)}catch(e){}});fold();

/* màu giao diện */
const TH=[['hong','Hồng','#e2626b'],['xanh','Xanh dương','#6f9ede'],['la','Xanh lá','#7dba80'],['tim','Tím','#a582cf'],['cam','Cam','#ec9a5c']];
const theme=t=>{document.documentElement.dataset.theme=t;document.querySelectorAll('#colors button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===t))};
$('colors').innerHTML=TH.map(([k,n,c])=>`<button data-th="${k}" aria-label="Màu ${n}" title="${n}"><i style="--c:${c}"></i></button>`).join('');
theme(TH.some(t=>t[0]===document.documentElement.dataset.theme)?document.documentElement.dataset.theme:'hong');
$('colors').addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(!b)return;theme(b.dataset.th);try{localStorage.setItem('onjava-mau',b.dataset.th)}catch(e){}});

/* lịch */
const W={T2:'Thứ Hai',T3:'Thứ Ba',T4:'Thứ Tư',T5:'Thứ Năm',T6:'Thứ Sáu',T7:'Thứ Bảy',CN:'Chủ Nhật'};
/* nút copy trong lịch: copy các câu hỏi gắn với dòng hoặc chủ đề đó */
const cpBtn=(ids,name)=>ids.length?`<button class="cp" data-cq="${ids.join(' ')}" data-name="${esc(raw(name))}" aria-label="Copy ${ids.length>1?ids.length+' câu hỏi':'câu hỏi'}: ${esc(raw(name))}" title="Copy ${ids.length>1?ids.length+' câu hỏi':'câu hỏi'}">${COPY_ICON}</button>`:'';
/* nội dung bên trong chỉ dựng khi mở lần đầu, để trang nhẹ */
const bodies=new Map();
/* một dòng: bấm chữ để mở, bấm ô tròn để đánh dấu xong. ls = các đơn vị mà ô tròn đó quản lý */
const line=(pid,ls,h,name,body,ids=[])=>{if(body)bodies.set(pid,body);return `<div class="ir">${body?`<button class="ix" aria-expanded="false" aria-controls="${pid}">${h}</button>`:`<span class="ix">${h}</span>`}${cpBtn(ids,name)}<label class="ck"><input type="checkbox" data-ls="${ls.join(' ')}" aria-label="Đã xong: ${esc(name.replace(/`/g,''))}"></label></div>${body?`<div class="ip" id="${pid}" hidden></div>`:''}`};
const chipOf=q=>{const t=HIS.last().get(q.id);return t&&window.REVIEW?' '+REVIEW.chip(t):''};
/* một câu thì hiện luôn đáp án; nhiều câu thì mỗi câu là một dòng riêng có ô tròn */
function item(i){
  const l=i.to.map(x=>byId[x]).filter(Boolean),ls=leaves(i);
  const body=!l.length?null:()=>l.length===1?`<div class="qa"><p class="qh">${qh(l[0])}${chipOf(l[0])}</p>${answer(l[0])}</div>`
    :l.map((q,n)=>`<div class="qd">${line(`p-${i.id}-${n}`,[ls[n]],qh(q)+chipOf(q),q.q,()=>answer(q),[q.id])}</div>`).join('');
  return `<div class="it">${line('p-'+i.id,ls,md(i.x)+(i.hot?' <span class="hot">hay hỏi</span>':'')+(l.length>1?' <span class="cnt"></span>':''),i.x,body,l.map(q=>q.id))}</div>`}
/* tô lại ô tròn: đủ hết là xong, một phần là gạch ngang */
function paint(){document.querySelectorAll('#topics input[data-ls]').forEach(e=>{const l=e.dataset.ls.split(' '),n=l.filter(x=>S[x]).length;
  e.checked=n===l.length;e.indeterminate=n>0&&n<l.length;const b=e.closest('.ir').parentNode;b.classList.toggle('done',e.checked);
  const c=b.querySelector(':scope>.ir .cnt');if(c)c.textContent=n?`${n}/${l.length} câu`:`${l.length} câu`})}
function drawDay(){
  const d=D.find(d=>d.n===day);
  $('dayname').textContent=`${W[d.w]}, ${d.dm}`+(d.n===today?' (hôm nay)':'');
  bodies.clear();
  $('topics').innerHTML=d.t.map(t=>{
    const n=Q.filter(q=>q.k===t.k).length;
    const go=n?`<button data-go="${t.k}">Tự kiểm tra ${n} câu</button>`:/^mock/.test(t.k)?'<a href="#thu">Mở phỏng vấn thử</a>':t.k==='star'?'<a href="#duan">Mở phần kể dự án</a>':/^weak/.test(t.k)?'<button data-weak="1">Xem câu "không biết"</button>':'';
    return `<div class="t card"><h3>${icon(TOPIC_ICON[t.k])}${esc(t.name)}<small></small>${cpBtn([...new Set(t.i.flatMap(i=>i.to))].filter(x=>byId[x]),t.name)}</h3>${t.i.map(item).join('')}${go?`<p class="ask">${go}</p>`:''}${t.k==='prod'?'<p><button data-weak="2">Xem câu "ấp úng"</button></p>':''}</div>`}).join('');
  $('prev').disabled=day===0;$('next').disabled=day===LAST;
  paint();strips();
}
const go=n=>{day=Math.min(LAST,Math.max(0,day+n));drawDay()};
$('prev').addEventListener('click',()=>go(-1));$('next').addEventListener('click',()=>go(1));

/* câu hỏi */
$('ftopic').innerHTML='<option value="">Mọi chủ đề</option>'+qk.map(k=>`<option value="${k}">${esc(names[k])}</option>`).join('');
const rate=q=>`<div class="row rate">${[1,2,3].map(r=>`<button data-q="${q.id}" data-r="${r}" aria-pressed="${S[q.id]===r}">${face(r)}${RL[r]}</button>`).join('')}</div>`;
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const text={},find=q=>text[q.id]??=plain(q.no+' '+names[q.k]+' '+q.q+' '+q.a); /* chỉ dựng khi tìm lần đầu */
/* câu hay: khóa h-core-0, bấm ngôi sao để đánh dấu */
const hk=q=>'h'+q.id.slice(1),liked=q=>!!S[hk(q)];
const starBtn=(q,t)=>`<button class="${t?'sb':'cp st'}" data-h="${q.id}" aria-pressed="${liked(q)}" aria-label="Đánh dấu câu hay: ${esc(q.q.replace(/`/g,''))}" title="Đánh dấu câu hay">${STAR_ICON}${t?'<span>Câu hay</span>':''}</button>`;
const paintH=()=>{document.querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',liked(byId[b.dataset.h])));$('nstar').textContent=Q.filter(liked).length};
document.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const q=byId[b.dataset.h];save(hk(q),liked(q)?0:1);paintH();toast(liked(q)?'Đã đánh dấu câu hay':'Đã bỏ đánh dấu')});
/* danh sách vẽ dần: vài câu đầu hiện ngay, phần còn lại thêm khi trình duyệt rảnh */
let rest=[],restT=0,lastQ='';
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:200}):f=>setTimeout(f,16);
const more=(n,T)=>{while(rest.length&&n>0){const [i,l]=rest[0],p=l.splice(0,n);n-=p.length;$('qs').children[i].insertAdjacentHTML('beforeend',p.map(q=>card(q,T.get(q.id))).join(''));if(!l.length)rest.shift()}};
const later=T=>{const id=++restT,go=()=>{if(id!==restT)return;more(20,T);if(rest.length)idle(go)};if(rest.length)idle(go)};
const flush=()=>{restT++;more(1e9,HIS.last())};
function drawQ(){
  if(!window.REVIEW)return; /* lúc mở trang: chờ review.js tải xong rồi vẽ một lần */
  const f=plain($('find').value.trim()),k=$('ftopic').value,r=$('frate').value,h=$('fhot').checked,s=$('fstar').checked;
  const T=HIS.last(),miss=q=>T.has(q.id)&&HIS.bad(T.get(q.id));
  const L=Q.filter(q=>(!h||q.hot)&&(!s||liked(q))&&(!k||q.k===k)&&(r===''||(r==='x'?miss(q):(S[q.id]||0)===+r))&&(!f||find(q).includes(f)||(own(q)&&plain(own(q)).includes(f))));
  $('qcount').textContent=L.length?`${L.length} câu`:s&&!Q.some(liked)?'Chưa có câu hay nào. Bấm ngôi sao cạnh câu hỏi để đánh dấu.':'Không có câu nào khớp. Thử bỏ bớt bộ lọc.';
  paintH();
  $('lall').disabled=!L.length;
  shown=qk.map(k=>({k,q:L.filter(q=>q.k===k)})).filter(g=>g.q.length);
  /* kết quả lọc và dữ liệu không đổi thì giữ nguyên danh sách đang có */
  const sig=L.map(q=>{const t=T.get(q.id);return q.id+(S[q.id]||0)+(t?t.id+(t.ai?.t||'')+(t.ai?.diem??'')+(t.self||''):'')+own(q)}).join();
  if(sig===lastQ)return;lastQ=sig;
  $('qs').innerHTML=shown.map((g,i)=>`<section class="lg"><div class="lh"><h3>${icon(TOPIC_ICON[g.k])}${esc(names[g.k])}</h3><button data-copy="${i}">Copy nhóm (${g.q.length})</button></div></section>`).join('');
  rest=shown.map((g,i)=>[i,[...g.q]]);more(14,T);later(T);
}
let shown=[];
const card=(q,t)=>`<div class="qw"><details class="q" id="${q.id}" data-r="${S[q.id]||0}"><summary><span>${qh(q)}${q.hot?' <span class="hot">hay hỏi</span>':''}${t&&window.REVIEW?' '+REVIEW.chip(t):''}</span><span class="mk">${RL[S[q.id]||0]}</span></summary></details>${starBtn(q)}<button class="cp" data-copy="${q.id}" aria-label="Copy câu hỏi: ${esc(q.q.replace(/`/g,''))}" title="Copy câu hỏi">${COPY_ICON}</button></div>`;
/* đáp án, hỏi xoáy và nút tự chấm chỉ dựng khi mở câu lần đầu */
const fill=e=>{if(!e||e.dataset.full)return;const q=byId[e.id];if(!q)return;e.dataset.full=1;const t=HIS.last().get(q.id);
  e.insertAdjacentHTML('beforeend',answer(q)+(t&&window.REVIEW?REVIEW.note(t):'')+rate(q))};
$('qs').addEventListener('click',e=>{const x=e.target.closest('summary');if(x?.parentNode.matches('.q'))fill(x.parentNode)});
$('qs').addEventListener('toggle',e=>{if(e.target.matches('.q')&&e.target.open)fill(e.target)},true);
const raw=s=>s.replace(/`/g,''),groupText=g=>names[g.k]+'\n'+g.q.map((q,i)=>`${i+1}. ${raw(q.q)}`).join('\n');
$('v-cauhoi').addEventListener('click',e=>{
  const b=e.target.closest('[data-copy]');if(!b)return;const k=b.dataset.copy;
  if(k==='all')copyText(b,shown.map(groupText).join('\n\n'),`Đã copy ${shown.reduce((a,g)=>a+g.q.length,0)} câu`);
  else if(byId[k])copyText(b,raw(byId[k].q),'Đã copy câu hỏi');
  else copyText(b,groupText(shown[k]),`Đã copy ${shown[k].q.length} câu`);
});
/* đáp án: dùng bản bạn tự viết nếu có, luôn giữ bản gốc để xem lại */
const own=q=>S['a'+q.id.slice(1)]||'',plainA=a=>a.replace(/ ¶ /g,'\n');
const EDIT=`<button class="ed" data-ae="edit" aria-label="Sửa đáp án" title="Sửa đáp án">${EDIT_ICON}</button>`;
const inner=(q,mode)=>{const m=own(q);
  if(mode==='edit')return `<div class="ae"><label for="ae-${q.id}">Đáp án của bạn</label><textarea id="ae-${q.id}" rows="8">${esc(m||plainA(q.a))}</textarea><p class="soft small">Mỗi ý xuống một dòng. Đặt tên hàm, tên biến giữa hai dấu \` để hiện kiểu code.</p><div class="row"><button class="main" data-ae="save">Lưu đáp án</button><button data-ae="cancel">Hủy</button>${m?'<button data-ae="reset">Dùng lại đáp án gốc</button>':''}</div></div>`;
  const root=mode==='goc'||!m;
  return `${m?`<p class="tag">${root?'Đáp án gốc':'Đáp án của bạn'}</p>`:''}${ans(root?q.a:m.split('\n').map(x=>x.trim()).filter(Boolean).join(' ¶ ')).replace('>','>'+EDIT)}${m?`<div class="row al"><button data-ae="${root?'mine':'goc'}">${root?'Xem đáp án của bạn':'Xem đáp án gốc'}</button></div>`:''}`};
/* mỗi câu xoáy có ô đánh dấu xong riêng, khóa d-core-1-x0; không tính vào tiến độ chung */
const xk=(q,i)=>`d${q.id.slice(1)}-x${i}`,xn=q=>`Hỏi xoáy (${X[q.id].filter((_,i)=>S[xk(q,i)]).length}/${X[q.id].length})`;
/* copy: cả cụm (kèm câu chính) hoặc từng câu xoáy */
const xcBtn=(v,t)=>`<button class="cp dc" data-xc="${v}" aria-label="${esc(t)}" title="${esc(t)}">${COPY_ICON}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-xc]');if(!b)return;const [id,i]=b.dataset.xc.split(' '),l=X[id];
  if(i)copyText(b,raw(l[i][0]),'Đã copy câu hỏi xoáy');
  else copyText(b,raw(byId[id].q)+'\n'+l.map(([h],n)=>`${n+1}. ${raw(h)}`).join('\n'),`Đã copy câu chính và ${l.length} câu xoáy`)});
/* đáp án câu xoáy tự viết: khóa a-core-1-x0, luôn giữ bản gốc trong deep.js */
const xo=(q,i)=>S[`a${q.id.slice(1)}-x${i}`]||'';
const xin=(q,i,mode)=>{const m=xo(q,i),d=X[q.id][i][1],id=`xe-${q.id}-${i}`;
  if(mode==='edit')return `<div class="ae"><label for="${id}">Đáp án của bạn</label><textarea id="${id}" rows="5">${esc(m||d)}</textarea><div class="row"><button class="main" data-xe="save">Lưu đáp án</button><button data-xe="cancel">Hủy</button>${m?'<button data-xe="reset">Dùng lại đáp án gốc</button>':''}</div></div>`;
  const goc=mode==='goc'||!m;
  return `<button class="ed" data-xe="edit" aria-label="Sửa đáp án câu xoáy" title="Sửa đáp án">${EDIT_ICON}</button>${m?`<p class="tag">${goc?'Đáp án gốc':'Đáp án của bạn'}</p>`:''}${(goc?d:m).split('\n').map(x=>x.trim()).filter(Boolean).map(x=>`<p>${md(x)}</p>`).join('')}${m?`<div class="row al"><button data-xe="${goc?'mine':'goc'}">${goc?'Xem đáp án của bạn':'Xem đáp án gốc'}</button></div>`:''}`};
/* vẽ lại các ô đáp án xoáy đang mở, trừ ô đang gõ dở */
const paintXA=(v,w)=>document.querySelectorAll(v?`.xa[data-xa="${v}"]`:'.xa').forEach(e=>{if(e!==w&&e.querySelector('textarea'))return;const [id,i]=e.dataset.xa.split(' ');e.innerHTML=xin(byId[id],+i)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-xe]');if(!b)return;const w=b.closest('.xa'),v=w.dataset.xa,[id,n]=v.split(' '),q=byId[id],i=+n,t=b.dataset.xe;
  if(t==='edit'){w.innerHTML=xin(q,i,t);const x=w.querySelector('textarea');x.focus({preventScroll:true});x.setSelectionRange(x.value.length,x.value.length);return}
  if(t==='goc'||t==='mine'||t==='cancel'){w.innerHTML=xin(q,i,t);return}
  const s=t==='reset'?'':w.querySelector('textarea').value.trim();save(`a${id.slice(1)}-x${i}`,s===X[id][i][1]?'':s);paintXA(v,w);
  toast(xo(q,i)?'Đã lưu đáp án của bạn':'Đang dùng đáp án gốc')});
const deep=q=>{const l=X[q.id]||[];return l.length?`<div class="dp" data-dp="${q.id}"><div class="dt"><p class="dh">${xn(q)}</p>${xcBtn(q.id,'Copy cả cụm câu hỏi xoáy')}</div>${l.map(([h],i)=>{const k=xk(q,i),v=S[k];return `<div class="dr${v?' done':''}"><details class="dq"><summary>${num(xno(q,i))}${md(h)}</summary><div class="xa" data-xa="${q.id} ${i}">${xin(q,i)}</div></details>${xcBtn(q.id+' '+i,'Copy câu hỏi xoáy: '+raw(h))}<label class="ck"><input type="checkbox" data-x="${k}" ${v?'checked':''} aria-label="Đã xong: ${esc(raw(h))}"></label></div>`}).join('')}</div>`:''};
/* cùng một câu có thể đang mở ở nhiều mục, nên tô lại tất cả */
const paintX=()=>document.querySelectorAll('.dp').forEach(e=>{e.querySelector('.dh').textContent=xn(byId[e.dataset.dp]);e.querySelectorAll('[data-x]').forEach(c=>{c.checked=!!S[c.dataset.x];c.closest('.dr').classList.toggle('done',c.checked)})});
document.addEventListener('change',e=>{const k=e.target.dataset?.x;if(k){save(k,e.target.checked?1:0);paintX()}});
const answer=q=>`${starBtn(q,1)}<div class="aw" data-aq="${q.id}">${inner(q)}</div>${deep(q)}`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-ae]');if(!b)return;const w=b.closest('.aw'),q=byId[w.dataset.aq],k='a'+q.id.slice(1),t=b.dataset.ae;
  if(t==='edit'){w.innerHTML=inner(q,'edit');const x=w.querySelector('textarea');x.focus({preventScroll:true});x.setSelectionRange(x.value.length,x.value.length);return}
  if(t==='goc'||t==='mine'||t==='cancel'){w.innerHTML=inner(q,t);return}
  /* xóa trắng, hoặc giống hệt bản gốc, thì coi như dùng bản gốc */
  const v=t==='reset'?'':w.querySelector('textarea').value.trim();save(k,v===plainA(q.a)?'':v);
  document.querySelectorAll(`.aw[data-aq="${q.id}"]`).forEach(x=>{if(x===w||!x.querySelector('textarea'))x.innerHTML=inner(q)});
  toast(own(q)?'Đã lưu đáp án của bạn':'Đang dùng đáp án gốc')});

function setRate(id,r,keep){
  save(id,S[id]===r&&!keep?0:r);
  const e=$(id);if(e){e.dataset.r=S[id]||0;e.querySelector('.mk').textContent=RL[S[id]||0];
    e.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',S[id]===+b.dataset.r))}
  strips();
}
addEventListener('claude:export',e=>e.detail.setRows('#qs',Q.map(q=>({'Số':q.no,'Chủ đề':names[q.k],'Câu hỏi':q.q,'Đáp án':own(q)||plainA(q.a),'Mức độ':RL[S[q.id]||0]}))));

const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* kể dự án */
const N=[['intro','Giới thiệu 2 phút','Dự án làm gì, kiến trúc, công nghệ, phần bạn phụ trách, kết quả'],['bug','Bug khó','Triệu chứng, cách tìm nguyên nhân, cách sửa, cách phòng ngừa'],['perf','Tối ưu hiệu năng','Số liệu trước, việc bạn làm, số liệu sau'],['conflict','Bất đồng ý kiến','Hai quan điểm, cách trao đổi, quyết định cuối'],['deadline','Trễ deadline','Vì sao trễ, bạn báo lúc nào, xử lý ra sao, rút ra gì']];
$('notes').innerHTML=N.map(([k,t,h],i)=>`<label for="n-${k}"><b>${t}</b><span>${h}</span><textarea id="n-${k}" placeholder="${i?'Tình huống:\nNhiệm vụ:\nHành động:\nKết quả:':'Em đang làm dự án...'}"></textarea></label>`).join('');
const fillN=()=>N.forEach(([k])=>{const e=$('n-'+k);if(document.activeElement!==e&&!tm[e.id])e.value=S[e.id]||''});
const tm={};
$('notes').addEventListener('input',e=>{const t=e.target;S[t.id]=undefined;P[t.id]=t.value;S[t.id]=t.value;T[t.id]=Date.now();keep();say('Đang lưu');clearTimeout(tm[t.id]);tm[t.id]=setTimeout(()=>{delete tm[t.id];push(t.id);if(!put)say('Đã lưu trong trình duyệt này')},800)});

/* điều hướng và sự kiện */
const V=['lich','cauhoi','thu','danhgia','duan'];
function route(){const h=location.hash.slice(1),v=V.includes(h)?h:'lich';
  V.forEach(x=>$('v-'+x).hidden=x!==v);
  if(document.body.dataset.view&&document.body.dataset.view!==v)scrollTo(0,0);
  document.body.dataset.view=view=v;
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(v==='cauhoi')drawQ();
  if(v==='lich'&&stale)strips();
  window.EXAM?.view(v);if(v==='danhgia')window.REVIEW?.draw();if(v==='lich')window.REVIEW?.remind()}
addEventListener('hashchange',route);
const toQ=(k,r)=>{$('find').value='';$('fhot').checked=$('fstar').checked=false;$('ftopic').value=k;$('frate').value=r;if(location.hash==='#cauhoi')route();else location.hash='cauhoi'};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-d],[data-go],[data-weak],[data-q]');if(!b)return;const s=b.dataset;
  if(s.d){day=+s.d;drawDay();if(location.hash&&location.hash!=='#lich')location.hash='lich'}
  else if(s.go)toQ(s.go,'');
  else if(s.weak)toQ('',s.weak);
  else if(s.q)setRate(s.q,+s.r)
});
$('topics').addEventListener('click',e=>{const b=e.target.closest('button.ix');if(!b)return;const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);
  const p=$(b.getAttribute('aria-controls')),f=bodies.get(p.id);if(f){bodies.delete(p.id);p.innerHTML=f();paint()}p.hidden=!o});
$('topics').addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(!b)return;const l=b.dataset.cq.split(' ').map(x=>byId[x]);
  if(l.length===1)copyText(b,raw(l[0].q),'Đã copy câu hỏi');
  else copyText(b,raw(b.dataset.name)+'\n'+l.map((q,i)=>`${i+1}. ${raw(q.q)}`).join('\n'),`Đã copy ${l.length} câu`)});
$('topics').addEventListener('change',e=>{if(!e.target.dataset.ls)return;e.target.dataset.ls.split(' ').forEach(x=>save(x,e.target.checked?1:0));paint();strips()});
let findTimer;$('find').addEventListener('input',()=>{clearTimeout(findTimer);findTimer=setTimeout(drawQ,150)});$('ftopic').addEventListener('change',drawQ);$('frate').addEventListener('change',drawQ);$('fhot').addEventListener('change',drawQ);$('fstar').addEventListener('change',drawQ);

window.APP={D,units,flush,repaint(){paint();strips()},fill,$,esc,md,qh,answer,Q,byId,names,qk,RL,shuffle,setRate,toQ,get S(){return S},get T(){return T},keep,put(k,v,t){S[k]=v;P[k]=v;T[k]=t},redraw(){migrate();drawDay();paintX();paintXA();paintH();fillN();route()},view:()=>view,toast:t=>toast(t),refresh(){window.REVIEW?.remind()}};

/* khởi động */
const boot=d=>{if(d&&D[d.day])day=d.day;drawDay();fillN();route()};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({day}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data);

(async()=>{
  if(!window.claude?.use)return;
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    const id=db&&user&&await user.id();if(!id){say('Tiến độ lưu trong trình duyệt này');return}
    const base='data/users/'+id;
    db.collection(base).onSnapshot(s=>{
      if(s.metadata?.fromCache&&!s.docs.length)return;
      const n={};s.docs.forEach(x=>n[x.id]=x.data().v);
      const old=JSON.stringify(S);S={...n,...P};keep();
      if(!put){put=(k,v)=>db.doc(base+'/'+k).set({v});Object.keys(P).forEach(push)}
      if(JSON.stringify(S)===old)return;
      migrate();paint();paintX();paintH();
      document.querySelectorAll('#qs .q').forEach(e=>{const r=S[e.id]||0;e.dataset.r=r;e.querySelector('.mk').textContent=RL[r];e.querySelectorAll('button[data-r]').forEach(b=>b.setAttribute('aria-pressed',r===+b.dataset.r))});
      fillN();strips();
    },()=>say('Không tải được tiến độ từ tài khoản, đang dùng bản trong trình duyệt này'));
  }catch(e){say('Tiến độ lưu trong trình duyệt này')}
})();
}
