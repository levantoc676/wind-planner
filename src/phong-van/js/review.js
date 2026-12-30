/* Mục Đánh giá: dán kết quả chấm, thống kê, xem lại; và phần nhắc ôn ở Lịch học */
{
const {$,esc,md,byId,names,qk}=APP,H=HIS.D;
const list=(t,l,c='')=>l.length?`<p class="gt ${c}">${t}</p><ul>${l.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:'';
const tone=a=>a.ai?(a.ai.diem<5?1:a.ai.diem<HIS.PASS?2:3):a.self||0;
const chip=a=>`<span class="sc s${tone(a)}">${HIS.label(a)}</span>`;
const detail=a=>a.ai?`${a.ai.nx?`<p>${md(a.ai.nx)}</p>`:''}${list('Nói đúng',a.ai.dung,'g')}${list('Còn thiếu',a.ai.thieu,'y')}${list('Nói sai',a.ai.sai,'r')}${list('Cần làm',a.ai.lam)}${a.ai.mau?`<p class="gt">Trả lời mẫu</p><p>${md(a.ai.mau)}</p>`:''}${a.ai.xoay?`<p class="gt">Có thể bị hỏi tiếp</p><p>${md(a.ai.xoay)}</p>`:''}`:'<p class="soft">Chưa có điểm AI.</p>';
const item=a=>`<details class="q" data-r="0" data-a="${a.id}"><summary><span>${byId[a.q]?APP.qh(byId[a.q]):'Câu hỏi đã bị xóa khỏi bộ đề'}</span>${chip(a)}</summary>
  <p class="gt">Bạn trả lời (${HIS.time(a.sec)})</p><p class="mine">${a.text.trim()?esc(a.text):'<span class="soft">Không có bản chữ</span>'}</p>${a.audio?`<div class="pl"><button data-play="${a.id}">Nghe lại</button></div>`:''}${detail(a)}</details>`;
let open=new Set();
/* chữ đang dán dở và thông báo của từng bài, giữ lại khi vẽ lại trang */
const draft={},msgs={},form=s=>[...document.querySelectorAll('.gform')].find(e=>e.dataset.f===s);
const gform=(s,n,all)=>{const g=msgs[s];return `<div class="gform" data-f="${s}"><p class="gt">${n?'Nhập đánh giá cho bài này':'Chấm lại bài này'}</p>
  <ol class="steps"><li><button data-r-act="copy" data-s="${s}">Copy prompt chấm ${n||all} câu</button></li><li>Dán vào Claude hoặc AI khác, copy kết quả trả về.</li><li><label for="g-${s}">Dán kết quả vào đây rồi bấm Lưu:</label></li></ol>
  <textarea id="g-${s}" data-g="${s}" rows="4" placeholder='{ "cham": [ ... ] }' spellcheck="false">${esc(draft[s]||'')}</textarea>
  <p class="info${g?.ok?' ok':''}" role="status" ${g?'':'hidden'}>${esc(g?.t||'')}</p>
  <button class="main" data-r-act="save" data-s="${s}">Lưu đánh giá</button></div>`};
function draw(){
  const A=H.A,sids=Object.keys(H.S).filter(s=>HIS.of(s).length).sort((a,b)=>H.S[b].at-H.S[a].at),due=HIS.due(),m=HIS.avg(A);
  $('rstats').innerHTML=[['mic',sids.length,'Bài đã thi'],['chat',A.length,'Câu đã nộp'],['star',m===null?'-':m+'/10','Điểm trung bình'],['clock',due.length,'Câu cần ôn lại']].map(([i,b,t])=>`<div class="card stat"><span>${icon(i)}</span><p><b>${b}</b><span>${t}</span></p></div>`).join('');
  const g=sids.filter(s=>HIS.avg(HIS.of(s))!==null).slice(0,12).reverse(),tp=qk.map(k=>({k,l:A.filter(a=>a.ai&&byId[a.q]?.k===k)})).filter(x=>x.l.length).map(x=>({...x,m:HIS.avg(x.l)})).sort((a,b)=>a.m-b.m);
  $('rcharts').hidden=!g.length;
  $('rc1').innerHTML=g.map(s=>{const v=HIS.avg(HIS.of(s));return `<div title="${HIS.day(H.S[s].at)}"><b>${v}</b><span style="height:${v*10}%"></span><small>${HIS.day(H.S[s].at).slice(0,5)}</small></div>`}).join('');
  $('rc2').innerHTML=tp.map(x=>`<button data-go="${x.k}">${esc(names[x.k])}<span><i style="width:${x.m*10}%"></i></span><small>${x.m}/10</small></button>`).join('');
  const lam=due.flatMap(a=>(a.ai?.lam||[]).map(t=>[t,a.q]));
  $('rtodo').hidden=!lam.length;$('rtodo').innerHTML=`<h3>${icon('note')}Việc cần làm</h3><ul>${lam.slice(0,10).map(([t,q])=>`<li>${md(t)} <span class="soft">(${md(byId[q].q)})</span></li>`).join('')}</ul>${lam.length>10?`<p class="soft">Còn ${lam.length-10} việc khác trong từng câu bên dưới.</p>`:''}`;
  $('rlist').innerHTML=sids.length?sids.map(s=>{const l=HIS.of(s),v=HIS.avg(l),n=l.filter(a=>!a.ai).length;
    return `<details class="card ses" data-s="${s}" ${open.has(s)?'open':''}><summary><span><b>${HIS.title(s)}</b><span class="soft">${[...new Set(l.map(a=>APP.names[byId[a.q]?.k]).filter(Boolean))].slice(0,3).join(', ')} · ${l.length} câu${EXAM.busy(s)?', đang làm dở':''}${n&&n<l.length?`, ${n} câu chưa chấm`:''}</span></span>${v===null?'<span class="sc s2">Chờ chấm</span>':`<span class="sc s${v<5?1:v<HIS.PASS?2:3}">${v}/10</span>`}</summary>
    ${H.S[s].tong?`<p>${md(H.S[s].tong)}</p>`:''}${list('Nên làm trước',H.S[s].viec||[])}${n?gform(s,n,l.length):''}<p class="gt">Bài làm</p><div class="its">${l.map(item).join('')}</div>
    ${n?'':`<details class="regrade"><summary>Chấm lại bài này</summary>${gform(s,0,l.length)}</details>`}<p><button data-r-act="del" data-s="${s}">Xóa bài này</button></p></details>`}).join(''):'<p class="card soft">Chưa có bài thi nào. Vào Phỏng vấn thử, nộp ít nhất một câu là bài thi tự hiện ở đây.</p>';
  remind(due);
}
/* thẻ nhắc ở Lịch học */
function remind(due=HIS.due()){
  const e=$('remind');e.hidden=!due.length;if(!due.length)return;
  e.innerHTML=`<h3>${icon('clock')}Nhắc ôn lại<small>${due.length} câu thi chưa đạt</small></h3>${due.slice(0,4).map(a=>`<button class="rm" data-rq="${a.q}"><span>${APP.qh(byId[a.q])}</span>${chip(a)}</button>`).join('')}<div class="row"><button class="main" data-r-act="study">Ôn ${due.length} câu này</button><button data-r-act="retest">Thi lại${due.length>10?' 10 câu':''}</button></div>`;
}
/* ghi chú lần thi gần nhất, hiện trong từng câu ở mục Câu hỏi */
window.REVIEW={draw,pick(s){open=new Set([s]);draw();const f=form(s);if(!f)return;const d=f.closest('.regrade');if(d)d.open=true;f.scrollIntoView({block:'center'});f.querySelector('textarea').focus({preventScroll:true})},remind,chip:a=>HIS.bad(a)?`<span class="sc s${tone(a)}">Thi ${a.ai?a.ai.diem+'/10':'chưa đạt'}</span>`:'',
  note:a=>`<div class="last"><p class="gt">Lần thi gần nhất, ${HIS.day(a.t)}: ${HIS.label(a)}</p>${a.ai?`${list('Còn thiếu',a.ai.thieu,'y')}${list('Nói sai',a.ai.sai,'r')}${list('Cần làm',a.ai.lam)}`:''}</div>`};
const msg=(s,t,ok)=>{msgs[s]={t,ok};const o=form(s)?.querySelector('.info');if(o){o.hidden=false;o.className='info'+(ok?' ok':'');o.textContent=t}};
function store(s){
  const t=(draft[s]||'').trim();
  if(!t)return msg(s,'Hãy dán kết quả AI trả về vào ô trên.');
  const r=HIS.grade(t,s);
  if(r.err)return msg(s,r.err);
  if(!r.ok.length&&r.other)return msg(s,`Kết quả này thuộc ${r.other}, không phải bài này. Hãy mở đúng bài đó rồi dán.`);
  if(!r.ok.length)return msg(s,'Chưa lưu câu nào. '+r.skip.join('. ')+'. Hãy kiểm tra xem bạn đã chọn đúng bài thi chưa.');
  if(!r.kept)return msg(s,'Bộ nhớ trình duyệt đã đầy nên chưa lưu được. Hãy xóa bớt bài cũ rồi bấm Lưu lại.');
  const m=HIS.last(),b=r.ok.filter(a=>m.get(a.q)===a&&HIS.bad(a)).length;
  if(!r.skip.length)draft[s]='';
  msg(s,`Đã lưu điểm ${r.ok.length} câu. ${b?`${b} câu chưa đạt đã được đưa vào phần nhắc ôn.`:'Không có câu nào cần nhắc ôn.'}${r.skip.length?' Bỏ qua: '+r.skip.join('; ')+'.':''}`,true);
  APP.toast(msgs[s].t);draw();EXAM.sync(s,true);
}
$('rlist').addEventListener('input',e=>{const s=e.target.dataset.g;if(s)draft[s]=e.target.value});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-r-act],[data-play],[data-rq]');if(!b)return;const s=b.dataset.s;
  if(b.dataset.play){const a=H.A.find(a=>a.id===b.dataset.play);EXAM.player(a,b.parentNode,true);return}
  if(b.dataset.rq){APP.toQ('','x');setTimeout(()=>{APP.flush();const q=$(b.dataset.rq);if(q){APP.fill(q);q.open=true;q.scrollIntoView({block:'center'})}},120);return}
  const act=b.dataset.rAct;
  if(act==='save')store(s);
  else if(act==='copy'){const all=HIS.of(s).filter(a=>byId[a.q]),l=all.filter(a=>!a.ai);copyText(b,HIS.prompt(l.length?l:all),`Đã copy prompt chấm ${(l.length?l:all).length} câu`)}
  else if(act==='study')APP.toQ('','x');
  else if(act==='retest')EXAM.begin(HIS.due().slice(0,10).map(a=>a.q));
  else if(act==='del'){if(EXAM.busy(s))return APP.toast('Lượt này đang làm dở, hãy kết thúc trước');
    if(EXAM.arm(b,'Bấm lần nữa để xóa')){HIS.of(s).forEach(a=>a.temp&&STORE.del('a:'+a.id).catch(()=>{}));HIS.drop(s);delete draft[s];delete msgs[s];EXAM.gone(s);draw();APP.toast('Đã xóa khỏi trang. File trong folder vẫn còn.')}}
});
$('rlist').addEventListener('toggle',e=>{const s=e.target.dataset?.s;if(s)e.target.open?open.add(s):open.delete(s)},true);
/* app.js chờ file này rồi mới vẽ mục đang mở */
dispatchEvent(new Event('hashchange'));
}
