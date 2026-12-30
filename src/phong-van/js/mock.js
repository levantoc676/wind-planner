/* Phỏng vấn thử: hỏi, ghi âm hoặc gõ chữ, nộp bài, copy prompt chấm */
{
const {$,esc,md,answer,Q,byId,names,qk,shuffle,setRate}=APP,H=HIS.D,box=$('mock');
const opt={n:10,k:'',weak:true,stt:true};
try{Object.assign(opt,JSON.parse(localStorage.getItem('onjava-thu-chon')||'{}'))}catch(e){}
const keepOpt=()=>{try{localStorage.setItem('onjava-thu-chon',JSON.stringify(opt))}catch(e){}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,canRec=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
let done='',note='',busy=false,R=null,clip=null,lastTick=Date.now(),url='';
if(H.cur&&!H.cur.l.every(i=>byId[i]))H.cur=null;
const q=()=>byId[H.cur.l[H.cur.i]],att=()=>H.A.find(a=>a.id===H.cur.att);
const pool=()=>Q.filter(x=>!opt.k||x.k===opt.k);
const slug=s=>s.replace(/`/g,'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').split('-').slice(0,6).join('-');
const persist=()=>{if(!HIS.save())APP.toast('Bộ nhớ trình duyệt đã đầy, bài này chưa lưu được')};
const show=(b)=>{if(url)URL.revokeObjectURL(url);url=b?URL.createObjectURL(b):'';return url};

/* ---- folder ---- */
const folder=()=>STORE.can?`<div class="fold"><span>${icon('box')}</span><p><b>${STORE.name?esc(STORE.name):'Chưa chọn folder lưu ghi âm'}</b><span>${STORE.name?'File ghi âm lưu vào folder này trên máy bạn':'Chưa chọn thì bản ghi giữ tạm trong trình duyệt'}</span></p><button data-m="folder">${STORE.name?'Đổi folder':'Chọn folder'}</button></div>`
  :'<p class="soft">Trình duyệt này không lưu thẳng vào folder được. Mỗi bản ghi sẽ có nút tải về. Muốn chọn folder, hãy dùng Chrome hoặc Edge trên PC.</p>';
/* ghi các bản còn giữ tạm vào folder */
async function flush(ask){
  if(!await STORE.allowed(ask))return 0;let n=0;const S=new Set();
  for(const a of H.A.filter(a=>a.temp)){const b=await STORE.get('a:'+a.id);if(!b){a.temp=0;a.audio='';continue}
    await STORE.write(a.s,a.audio,b);a.temp=0;persist();await STORE.del('a:'+a.id);S.add(a.s);n++}
  for(const s of S)await STORE.write(s,'ket-qua.md',HIS.report(s));
  return n}
const sync=async(sid,ask)=>{try{if(HIS.of(sid).length&&await STORE.allowed(ask))await STORE.write(sid,'ket-qua.md',HIS.report(sid))}catch(e){}};

/* ---- vẽ ---- */
function draw(){
  const c=H.cur;box.classList.toggle('wide',false);
  if(c&&c.phase==='ask'){
    box.innerHTML=`${note?`<p class="info">${esc(note)}</p>`:''}<div class="row top"><span class="soft">Câu ${c.i+1}/${c.l.length} · ${esc(names[q().k])}</span><span id="clock"></span></div><p class="big">${APP.qh(q())}</p>
    <div id="rec"></div>
    <label class="txt" for="answer"><b>Câu trả lời bằng chữ</b><span id="hint">${opt.stt&&SR&&canRec?'Chữ tự hiện khi bạn nói, sửa lại được. Không nói được thì gõ vào đây.':'Gõ câu trả lời vào đây, hoặc ghi lại ý chính sau khi nói.'}</span></label>
    <textarea id="answer" rows="6">${esc(c.draft||'')}</textarea><p id="interim" class="soft" aria-live="off"></p>
    <div class="row"><button class="main" data-m="submit">Nộp câu trả lời</button><button data-m="skip">Không trả lời được</button><button data-m="stop">Kết thúc sớm</button></div>`;
    drawRec();tick()}
  else if(c){const a=att(),n=HIS.of(c.id).length;
    box.innerHTML=`<div class="row top"><span class="soft">Câu ${c.i+1}/${c.l.length} · ${esc(names[q().k])}</span><span class="soft">Trả lời ${HIS.time(a.sec)}</span></div><p class="big">${APP.qh(q())}</p>
    ${saved(a)}${a.audio?`<div id="play"></div>`:''}
    <h3>Đáp án tham khảo</h3>${answer(q())}
    <label class="txt" for="edit"><b>Câu trả lời của bạn</b><span>Sửa chỗ máy nghe sai trước khi copy cho AI chấm</span></label><textarea id="edit" rows="4" placeholder="Chưa có bản chữ. AI cần phần này để chấm.">${esc(a.text)}</textarea>
    <p class="soft ask">Bạn thấy mình trả lời thế nào?</p><div class="row rate">${[1,2,3].map(r=>`<button data-self="${r}" aria-pressed="${a.self===r}">${face(r)}${APP.RL[r]}</button>`).join('')}</div>
    <div class="row acts"><button class="main" data-m="next">${c.i+1<c.l.length?'Câu tiếp theo':'Xem kết quả'}</button><button data-m="copy1">Copy prompt chấm câu này</button><button data-m="redo">Trả lời lại</button>${c.i+1<c.l.length?`<button data-m="stop">Kết thúc sớm (${n} câu đã nộp)</button>`:''}</div>`;
    if(a.audio)player(a,$('play'))}
  else if(done){const l=HIS.of(done),cn=r=>l.filter(a=>a.self===r).length,no=l.filter(a=>!a.self).length,bad=[...new Set(l.filter(HIS.bad).map(a=>a.q))];
    box.innerHTML=`<h2>Đã nộp ${l.length} câu</h2><div class="res">${[3,2,1].map(r=>`<p>${face(r)}<b>${cn(r)}</b>${APP.RL[r]}</p>`).join('')}</div>${no?`<p class="soft">${no} câu bạn chưa tự chấm.</p>`:''}
    <ol class="steps"><li>Bấm <b>Copy prompt chấm cả lượt</b>.</li><li>Dán vào Claude hoặc AI khác, chờ kết quả.</li><li>Copy kết quả, bấm <b>Dán kết quả chấm</b> để mở đúng bài này rồi Lưu.</li></ol>
    <div class="row"><button class="main" data-m="copyall">Copy prompt chấm cả lượt</button><button data-m="paste">Dán kết quả chấm</button></div>
    <div class="row acts">${bad.length?`<button data-m="again">Hỏi lại ${bad.length} câu chưa tốt</button>`:''}<button data-m="new">Làm lượt mới</button></div>`}
  else{const p=pool().length,d=HIS.due().length;
    box.innerHTML=`${note?`<p class="info">${esc(note)}</p>`:''}<h3>Chọn đề</h3><div class="row"><select id="mn" aria-label="Số câu">${[3,5,10,15,20].map(n=>`<option ${n===opt.n?'selected':''} value="${n}">${n} câu</option>`).join('')}</select><select id="mk" aria-label="Chủ đề phỏng vấn"><option value="">Mọi chủ đề</option>${qk.map(k=>`<option ${k===opt.k?'selected':''} value="${k}">${esc(names[k])}</option>`).join('')}</select></div>
    ${p<opt.n?`<p class="info">Chủ đề này chỉ có ${p} câu nên lượt này sẽ có ${p} câu.</p>`:''}
    <label class="opt"><input type="checkbox" id="mw" ${opt.weak?'checked':''}>Ưu tiên câu thi sai, không biết và ấp úng${d?` (đang có ${d} câu thi sai)`:''}</label>
    <h3>Ghi âm</h3>${canRec?folder():'<p class="soft">Trình duyệt này không ghi âm được, bạn vẫn trả lời bằng cách gõ chữ.</p>'}
    ${canRec&&SR?`<label class="opt"><input type="checkbox" id="ms" ${opt.stt?'checked':''}>Tự chuyển lời nói thành chữ</label><p class="soft small">Khi bật, Chrome hoặc Edge có thể gửi âm thanh tới máy chủ của họ để nhận dạng. Tắt thì vẫn ghi âm bình thường.</p>`:''}
    <p class="ask"><button class="main" data-m="start">Bắt đầu</button></p>`}
  note='';
}
const saved=a=>a.temp?`<div class="info row"><span>Bản ghi đang giữ tạm trong trình duyệt, chưa vào folder.</span>${STORE.can?`<button data-m="${STORE.name?'resave':'folder'}">${STORE.name?'Lưu lại':'Chọn folder để lưu'}</button>`:''}<button data-m="down">Tải về</button></div>`
  :a.audio?`<p class="info ok">Đã lưu ${esc(a.audio)}${STORE.name?` vào ${esc(STORE.name)}/${a.s}`:''}</p>`:'<p class="info ok">Đã lưu câu trả lời bằng chữ</p>';
/* file webm của Chrome thiếu thời lượng, nhảy tới cuối một lần để trình duyệt tự tính */
const fixLen=e=>e.addEventListener('loadedmetadata',()=>{if(e.duration===Infinity){e.currentTime=1e7;e.addEventListener('timeupdate',()=>{e.currentTime=0},{once:true})}},{once:true});
async function player(a,el,ask){
  let b=null;try{b=await STORE.get('a:'+a.id)}catch(e){}
  if(!b&&!a.temp)try{if(await STORE.allowed(ask))b=await STORE.read(a.s,a.audio)}catch(e){}
  if(!el.isConnected)return;
  if(!b){el.innerHTML=`<p class="soft small">Không mở được ${esc(a.audio)}. File có thể nằm ở máy khác, đã đổi folder hoặc đã bị xóa.</p>`;return}
  el.innerHTML='<audio controls></audio>';const e=el.firstChild;fixLen(e);e.src=URL.createObjectURL(b);
}

/* ---- ghi âm ---- */
function drawRec(){
  const e=$('rec');if(!e)return;
  if(!canRec){e.innerHTML='';return}
  if(R)e.innerHTML=`<div class="mic on ${R.p?'pause':''}"><button class="micb" data-m="recstop" aria-label="Dừng ghi âm"><i></i></button><p><b>${R.p?'Đang tạm dừng':'Đang ghi âm'}</b><span id="level"><i></i></span></p><button data-m="recpause">${R.p?'Ghi tiếp':'Tạm dừng'}</button></div>`;
  else if(clip){e.innerHTML=`<div class="mic"><audio controls></audio><button data-m="rec">Ghi lại</button></div>`;const a=e.querySelector('audio');fixLen(a);a.src=show(clip)}
  else e.innerHTML=`<div class="mic"><button class="micb" data-m="rec" aria-label="Bắt đầu ghi âm">${icon('mic')}</button><p><b>Bấm mic để trả lời</b><span>Chưa nộp thì vẫn ghi lại được</span></p></div>`;
}
function listen(){
  if(!opt.stt||!SR||!R)return;const me=R,s=new SR();me.sr=s;s.lang='vi-VN';s.continuous=true;s.interimResults=true;
  s.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i][0].transcript;if(e.results[i].isFinal)add(x);else t+=x}if($('interim'))$('interim').textContent=t};
  s.onerror=e=>{if(['no-speech','aborted'].includes(e.error))return;me.nosr=true;if($('hint'))$('hint').textContent='Không chuyển được lời nói thành chữ lúc này. Vẫn đang ghi âm, bạn gõ ý chính vào đây sau khi nói.'};
  /* trình duyệt tự ngắt khi im lặng lâu, nên bật lại */
  s.onend=()=>{if(R===me&&!me.p&&!me.nosr)setTimeout(()=>{if(R===me&&!me.p&&me.sr===s)try{s.start()}catch(e){}},250)};
  try{s.start()}catch(e){}
}
const add=t=>{const e=$('answer');if(!e||!t.trim())return;e.value=(e.value.trimEnd()+' '+t.trim()).trim();if(H.cur){H.cur.draft=e.value;persist()}};
async function recStart(){
  if(R||busy)return;busy=true;let st;
  try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){busy=false;APP.toast(e.name==='NotAllowedError'?'Bạn chưa cho phép dùng mic. Bấm biểu tượng ổ khóa cạnh địa chỉ web để bật.':e.name==='NotFoundError'?'Không tìm thấy mic trên máy này. Bạn gõ câu trả lời nhé.':'Không mở được mic. Có thể ứng dụng khác đang dùng.');return}
  busy=false;if(H.cur?.phase!=='ask'||APP.view()!=='thu'){st.getTracks().forEach(t=>t.stop());return}
  const type=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t))||'';
  const rec=new MediaRecorder(st,{...(type?{mimeType:type}:{}),audioBitsPerSecond:32000}),me={rec,st,ch:[],p:false};
  rec.ondataavailable=e=>{if(e.data.size)me.ch.push(e.data)};
  me.end=new Promise(ok=>rec.onstop=()=>ok(new Blob(me.ch,{type:rec.mimeType||type||'audio/webm'})));
  st.getAudioTracks()[0].onended=()=>{if(R===me)recStop()};
  clip=null;STORE.del('draft').catch(()=>{});R=me;rec.start(1000);drawRec();listen();
  try{const ac=new AudioContext(),an=ac.createAnalyser(),b=new Uint8Array(an.fftSize=512);ac.createMediaStreamSource(st).connect(an);me.ac=ac;
    const loop=()=>{if(R!==me)return;an.getByteTimeDomainData(b);const v=Math.max(...b.map(x=>Math.abs(x-128)))/128,l=$('level');if(l)l.firstChild.style.width=(me.p?0:Math.min(100,v*160))+'%';requestAnimationFrame(loop)};loop()}catch(e){}
}
async function recStop(){
  const me=R;if(!me)return clip;R=null;try{me.sr?.stop()}catch(e){}
  if(me.rec.state!=='inactive')me.rec.stop();
  const b=await me.end;me.st.getTracks().forEach(t=>t.stop());me.ac?.close();
  clip=b.size?b:null;if(clip&&H.cur)try{await STORE.put('draft',{id:H.cur.id+'|'+H.cur.i,b:clip})}catch(e){}
  if($('interim'))$('interim').textContent='';drawRec();return clip;
}
function recPause(on){if(!R||R.p===on)return;R.p=on;if(on){R.rec.pause();try{R.sr?.stop()}catch(e){}}else{R.rec.resume();listen()}drawRec()}

/* ---- đồng hồ: chỉ chạy khi đang mở mục này và chưa nộp ---- */
function tick(){const n=Date.now(),c=H.cur;
  if(c&&c.phase==='ask'&&APP.view()==='thu'&&!busy)c.ms+=n-lastTick;lastTick=n;
  const e=$('clock');if(e&&c){const s=Math.floor(c.ms/1000);e.textContent=HIS.time(s)+' / 2:00';e.classList.toggle('over',s>120)}}
setInterval(tick,500);setInterval(()=>{if(H.cur?.phase==='ask')HIS.save()},5000);

/* ---- luồng thi ---- */
function begin(l){done='';note='';clip=null;STORE.del('draft').catch(()=>{});H.cur={id:HIS.newSid(),l,i:0,phase:'ask',ms:0,draft:'',att:''};lastTick=Date.now();persist();draw()}
async function submit(empty){
  if(busy)return;tick();const c=H.cur,typed=$('answer').value.trim();
  if(!empty&&!typed&&!clip&&!R)return APP.toast('Hãy nói hoặc gõ câu trả lời trước khi nộp');
  busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
    /* hỏi quyền ngay khi vừa bấm, chờ lâu thì trình duyệt không cho hỏi nữa */
    const perm=empty?null:STORE.allowed(true);let b=null;
    if(R)b=await recStop();else b=clip;if(empty)b=null;
    await new Promise(r=>setTimeout(r,b&&opt.stt&&SR?400:0)); /* chờ mấy chữ nhận dạng cuối */
    const qid=c.l[c.i],lan=H.A.filter(a=>a.s===c.id&&a.q===qid).length+1,no=HIS.two(c.i+1);
    const ext=/mp4/.test(b?.type)?'m4a':/ogg/.test(b?.type)?'ogg':'webm';
    const a={id:`${c.id}-${no}${lan>1?'-lan'+lan:''}`,s:c.id,q:qid,t:Date.now(),sec:Math.round(c.ms/1000),text:empty?'':$('answer').value.trim(),self:empty?1:0,audio:b?`${no}_${slug(byId[qid].q)}${lan>1?'_lan'+lan:''}.${ext}`:'',temp:b?1:0};
    if(b)try{await STORE.put('a:'+a.id,b)}catch(e){a.keep=0}
    H.A.push(a);Object.assign(c,{phase:'done',att:a.id,draft:''});if(empty)setRate(qid,1,true);persist();
    try{if(perm?await perm:await STORE.allowed(false)){if(b){await STORE.write(a.s,a.audio,b);a.temp=0;persist();await STORE.del('a:'+a.id).catch(()=>{})}await STORE.write(a.s,'ket-qua.md',HIS.report(a.s))}}
    catch(e){APP.toast(e.name==='NotFoundError'?'Folder đã bị xóa hoặc đổi chỗ. Hãy chọn lại folder.':'Chưa ghi được vào folder, bản ghi vẫn giữ trong trình duyệt')}
    if(a.temp&&a.keep===0){a.temp=0;a.audio='';persist();APP.toast('Không giữ được bản ghi, chỉ lưu được phần chữ')}
    clip=null;STORE.del('draft').catch(()=>{});
  }finally{busy=false;lastTick=Date.now()}
  draw();box.scrollIntoView({block:'start'});APP.refresh();
}
function finish(){const id=H.cur.id;R&&recStop();clip=null;H.cur=null;
  if(HIS.of(id).length)done=id;else{delete H.S[id];note='Lượt vừa rồi chưa nộp câu nào nên không lưu.'}persist();draw()}
/* nút cần bấm hai lần để tránh bấm nhầm */
const arm=(b,t)=>{if(b.dataset.arm)return true;b.dataset.arm=1;const o=b.textContent;b.textContent=t;b.classList.add('armed');setTimeout(()=>{delete b.dataset.arm;b.textContent=o;b.classList.remove('armed')},3500);return false};
/* vừa chọn folder: ghi các bản ghi âm còn giữ tạm, rồi đồng bộ du-lieu.json */
async function picked(){try{const n=await flush(true);APP.toast(n?`Đã lưu ${n} bản ghi vào ${STORE.name}`:`Sẽ lưu vào ${STORE.name}`)}catch(e){APP.toast('Chưa ghi được vào folder này')}
    if(H.cur?.phase!=='ask')draw();await SYNC.picked()}
const act={
  start(){const L=HIS.last(),w=x=>{const a=L.get(x.id);if(a&&HIS.bad(a))return 0;return [3,1,2,4][APP.S[x.id]||0]},l=shuffle(pool());
    if(opt.weak)l.sort((a,b)=>w(a)-w(b));STORE.allowed(true);begin(shuffle(l.slice(0,opt.n)).map(x=>x.id))},
  async folder(){try{await STORE.pick()}catch(e){if(e.name!=='AbortError')APP.toast('Không dùng được folder này, hãy chọn folder khác');return}await picked()},
  async resave(){try{const n=await flush(true);APP.toast(n?'Đã lưu vào folder':'Trình duyệt chưa được phép ghi vào folder')}catch(e){APP.toast('Chưa ghi được, hãy chọn lại folder')}draw()},
  async down(){const a=att(),b=await STORE.get('a:'+a.id);if(!b)return;const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=a.s+'_'+a.audio;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)},
  rec:recStart,recstop:recStop,recpause(){recPause(!R.p)},
  submit(){submit(false)},skip(b){if(arm(b,'Bấm lần nữa để bỏ qua'))submit(true)},
  next(){const c=H.cur;if(++c.i>=c.l.length){c.i--;return finish()}Object.assign(c,{phase:'ask',ms:0,draft:'',att:''});lastTick=Date.now();persist();draw();box.scrollIntoView({block:'start'})},
  redo(){Object.assign(H.cur,{phase:'ask',ms:0,draft:'',att:''});lastTick=Date.now();persist();draw()},
  stop(b){if(arm(b,'Bấm lần nữa để kết thúc'))finish()},
  copy1(b){copyText(b,HIS.prompt([att()]),'Đã copy prompt chấm 1 câu')},
  copyall(b){const l=HIS.of(done);copyText(b,HIS.prompt(l),`Đã copy prompt chấm ${l.length} câu`)},
  paste(){const s=done;location.hash='danhgia';setTimeout(()=>REVIEW.pick(s),80)},
  new(){done='';draw()},again(){begin([...new Set(HIS.of(done).filter(HIS.bad).map(a=>a.q))])}
};
box.addEventListener('click',e=>{const b=e.target.closest('[data-m],[data-self]');if(!b)return;
  if(b.dataset.self){const a=att(),r=+b.dataset.self;a.self=r;a.u=Date.now();if(!a.ai)setRate(a.q,r,true);persist();box.querySelectorAll('[data-self]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.self===r));sync(a.s);APP.refresh()}
  else act[b.dataset.m](b)});
box.addEventListener('change',e=>{const t=e.target;if(t.id==='mn')opt.n=+t.value;else if(t.id==='mk')opt.k=t.value;else if(t.id==='mw')opt.weak=t.checked;else if(t.id==='ms')opt.stt=t.checked;else return;keepOpt();if(t.id==='mn'||t.id==='mk')draw()});
let tm;box.addEventListener('input',e=>{const t=e.target;if(t.id==='answer'){H.cur.draft=t.value}else if(t.id==='edit'){const a=att();a.text=t.value;a.u=Date.now();clearTimeout(tm);tm=setTimeout(()=>{persist();sync(a.s)},700)}});
addEventListener('beforeunload',e=>{HIS.save();if(R)e.preventDefault()});

window.EXAM={picked,recording:()=>!!R,
  /* chuyển mục: đang ghi thì tạm dừng, không ghi lén */
  view(v){tick();lastTick=Date.now();if(v!=='thu')recPause(true);else if(!H.cur)draw()},
  begin(l){if(H.cur){note='Bạn đang có một lượt chưa xong. Làm tiếp hoặc kết thúc rồi hãy thi lại.';draw()}else begin(l);location.hash='thu'},
  player,sync,arm,busy:sid=>H.cur?.id===sid,gone(sid){if(done===sid)done=''}
};
draw();
STORE.ready.then(async()=>{const c=H.cur;
  if(c?.phase==='ask'){const d=await STORE.get('draft').catch(()=>null);if(d?.id===c.id+'|'+c.i&&!clip&&!R){clip=d.b;drawRec()}}else if(!busy)draw();
  if(HIS.D.A.some(a=>a.temp))flush(false).catch(()=>{})});
}
