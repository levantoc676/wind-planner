/* Đồng bộ không cần đăng nhập:
   - du-lieu.json trong folder đã chọn (bản đầy đủ, chỉ ở máy này)
   - dong-bo-web.txt: bản đã khóa bằng mật khẩu, được chép lên data/ của trang web để máy khác tự nhận
   - lich-hoc.json: lịch và tiến độ cho Wind Planner đọc; lich-hoc-planner.json: các lần tick bên Wind Planner (chỉ đọc)
   - xuất/nhập bằng file hay mã */
const SYNC=(()=>{
const FILE='du-lieu.json',WEB='dong-bo-web.txt',LICH='lich-hoc.json',PLANNER='lich-hoc-planner.json',TAG='WIND1:',LOCK='WINDE1:',H=HIS.D,$=APP.$;
const pack=()=>({app:'wind-interview',v:1,at:Date.now(),S:APP.S,T:APP.T,A:H.A.map(({temp,keep,...a})=>a),X:H.S,del:H.del||[]});
/* bỏ thời điểm xuất ra để biết nội dung có thật sự đổi không */
const sign=o=>JSON.stringify({...o,at:0});

/* ---- kiểm tra dữ liệu lạ trước khi gộp ---- */
const idOk=s=>typeof s==='string'&&/^[\w-]{1,80}$/.test(s),num=(v,d=0)=>Number.isFinite(+v)?+v:d,str=v=>typeof v==='string'?v:'',list=v=>(Array.isArray(v)?v:[]).map(String);
function clean(o){
  if(!o||o.app!=='wind-interview'||!o.S||!Array.isArray(o.A))return null;
  const S={},T={};for(const [k,v] of Object.entries(o.S))if(/^[qdinah]-[\w-]+$/.test(k)&&(typeof v==='number'||typeof v==='string')){S[k]=v;T[k]=num(o.T?.[k])}
  const X={};for(const [k,v] of Object.entries(o.X||{}))if(idOk(k)&&v)X[k]={at:num(v.at),...(v.tong?{tong:str(v.tong)}:{}),...(v.viec?{viec:list(v.viec)}:{})};
  const A=o.A.filter(a=>a&&idOk(a.id)&&idOk(a.s)&&idOk(a.q)&&X[a.s]).map(a=>({id:a.id,s:a.s,q:a.q,t:num(a.t),u:num(a.u),sec:num(a.sec),text:str(a.text),self:[0,1,2,3].includes(a.self)?a.self:0,audio:str(a.audio),temp:0,
    ...(a.ai&&Number.isFinite(+a.ai.diem)?{ai:{diem:Math.min(10,Math.max(0,+a.ai.diem)),nx:str(a.ai.nx),dung:list(a.ai.dung),thieu:list(a.ai.thieu),sai:list(a.ai.sai),lam:list(a.ai.lam),mau:str(a.ai.mau),xoay:str(a.ai.xoay),t:num(a.ai.t)}}:{})}));
  return {S,T,X,A,del:(Array.isArray(o.del)?o.del:[]).filter(idOk),at:num(o.at)};
}
/* ---- gộp: bản sửa sau thắng, không xóa thứ chỉ có ở một bên ---- */
function merge(o){
  const n={tick:0,bai:0,cham:0};
  for(const [k,v] of Object.entries(o.S)){const a=APP.S[k],ta=APP.T[k]||0,tb=o.T[k]||0;if(a===v)continue;
    if(a===undefined||tb>ta||(tb===ta&&String(v||'').length>=String(a||'').length&&(v||0)>(a||0))){APP.put(k,v,tb);n.tick++}}
  const del=new Set([...(H.del||[]),...o.del]);H.del=[...del];
  del.forEach(s=>{if(H.S[s]&&H.cur?.id!==s){H.A=H.A.filter(a=>a.s!==s);delete H.S[s];n.bai++}});
  const by=new Map(H.A.map(a=>[a.id,a])),when=a=>Math.max(a.u||0,a.t||0),fresh=new Set();
  for(const b of o.A){if(del.has(b.s))continue;const a=by.get(b.id);
    if(!H.S[b.s])H.S[b.s]={...o.X[b.s]};
    if(!a){H.A.push(b);by.set(b.id,b);fresh.add(b.s);continue}
    if(when(b)>when(a))Object.assign(a,{text:b.text,self:b.self,u:b.u});
    if(b.ai&&(!a.ai||(b.ai.t||0)>(a.ai.t||0))){a.ai=b.ai;n.cham++}
    if(!a.audio&&b.audio)a.audio=b.audio}
  for(const [s,x] of Object.entries(o.X))if(H.S[s]&&x.tong&&!H.S[s].tong)Object.assign(H.S[s],{tong:x.tong,viec:x.viec||[]});
  n.bai+=fresh.size;H.A.sort((a,b)=>a.t-b.t);
  APP.keep();const ok=HIS.save();n.any=n.tick+n.bai+n.cham>0;
  if(n.any)APP.redraw();
  return {...n,ok};
}

/* ---- mã chữ: nén rồi đổi sang base64 ---- */
const pipe=async(d,s)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(s)).arrayBuffer());
const b64=u=>{let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(b)},un64=t=>Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0));
const gz=o=>pipe(JSON.stringify(o),new CompressionStream('gzip')),ungz=async u=>new TextDecoder().decode(await pipe(u,new DecompressionStream('gzip')));
const code=async()=>TAG+b64(await gz(pack()));

/* ---- khóa bằng mật khẩu (PBKDF2 + AES-GCM). Chỉ giữ khóa đã tính, không giữ mật khẩu ---- */
let lock=null,remote=null,remoteBad=false,old=false; /* lock: {salt,key,full}; remote: bản đã khóa đang có trên web */
const derive=async(pw,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function seal(o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},lock.key,await gz(o))),u=new Uint8Array(28+c.length);u.set(lock.salt);u.set(iv,16);u.set(c,28);return LOCK+b64(u)}
const unseal=async(u,key)=>clean(JSON.parse(await ungz(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(16,28)},key,u.slice(28))))));
/* bản đưa lên web: mặc định chỉ có tiến độ và đáp án tự viết */
const share=()=>{const p=pack();if(lock.full)return p;const f=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!k.startsWith('n-')));return {...p,S:f(p.S),T:f(p.T),A:[],X:{},del:[]}};
async function pull(){
  try{const r=await fetch('data/'+WEB,{cache:'no-store'});if(!r.ok)return;const t=(await r.text()).trim();if(!t.startsWith(LOCK))return;remote=un64(t.slice(LOCK.length))}catch(e){return}
  if(lock&&lock.salt.every((x,i)=>x===remote[i]))try{const m=merge(await unseal(remote,lock.key));if(m.any)APP.toast('Đã nhận dữ liệu từ web. '+told(m))}catch(e){old=true}
  else if(lock)old=true;
  /* máy ghi file (có folder) vừa đổi mật khẩu thì bản trên web cũ là bình thường */
  if(old&&!STORE.name)remoteBad=true;
  draw()}
async function read(t){t=t.trim();
  if(t.startsWith(TAG))t=await ungz(un64(t.slice(TAG.length)));
  return clean(JSON.parse(t))}

/* ---- lịch học chung với Wind Planner ----
   Mỗi bên chỉ ghi file của mình. p = giờ của lần tick bên Planner mà trang này đã xử lý, nhờ đó Planner biết trạng thái ở đây đã tính lần tick đó chưa */
const topics=()=>APP.D.flatMap(d=>d.t.map(t=>({d,t,ls:APP.units(t.i).map(x=>x.id)})));
async function ticks(){
  let o;try{o=JSON.parse(await(await STORE.readRoot(PLANNER)).text())}catch(e){return {}}
  if(o?.app!=='wind-planner'||!o.ticks||typeof o.ticks!=='object')return {};
  const r={};for(const {t} of topics()){const c=o.ticks[t.k];if(c&&typeof c.done==='boolean'&&num(c.at)>0)r[t.k]={done:c.done,at:num(c.at),prev:num(c.prev)}}
  return r}
function applyTicks(tk){let n=0;const S=APP.S,T=APP.T,put=(x,v,at)=>{APP.put(x,v,at);n++};
  for(const {t,ls} of topics()){const c=tk[t.k];if(!c)continue;
    if(c.done){ls.forEach(x=>{if(!S[x]&&(T[x]||0)<c.at)put(x,1,c.at)});continue}
    /* bỏ tick: chỉ khi chủ đề đang xong và ở đây chưa sửa gì sau đó. Ưu tiên bỏ đúng các câu do Planner tick, để không mất tiến độ từng câu */
    if(!ls.every(x=>S[x])||ls.some(x=>(T[x]||0)>=c.at))continue;
    const by=c.prev?ls.filter(x=>T[x]===c.prev):[],mine=ls.filter(x=>x.slice(2).startsWith(t.k+'-'));
    (by.length?by:mine.length?mine:ls).forEach(x=>put(x,0,c.at))}
  if(n){APP.keep();APP.repaint()}return n}
const lich=tk=>({app:'wind-interview',loai:'lich-hoc',v:1,ten:'Ôn phỏng vấn Java',topics:topics().map(({d,t,ls})=>({k:t.k,date:d.date,name:t.name,n:ls.filter(x=>APP.S[x]).length,total:ls.length,p:tk[t.k]?.at||0}))});

/* ---- file trong folder ---- */
let first=true,lastSig='',webSig='',lichSig='',tm,busy=false,again=false,state='';
const st=t=>{state=t;const e=$('systat');if(e)e.textContent=t};
const hm=()=>{const d=new Date();return HIS.two(d.getHours())+':'+HIS.two(d.getMinutes())};
async function folder(ask){
  if(busy){again=true;return null}busy=true;let r=null;
  try{
    if(!await STORE.allowed(ask)){if(STORE.name)st(`Bấm "Lưu vào folder ngay" để cho phép ghi vào ${STORE.name}`);return null}
    /* lần đầu trong phiên phải đọc file cũ và gộp trước, để không ghi đè mất dữ liệu */
    if(first||ask){let t=null;try{t=await(await STORE.readRoot(FILE)).text()}catch(e){if(e.name!=='NotFoundError')throw e}
      if(t){let o=null;try{o=await read(t)}catch(e){}if(!o){st(`File ${FILE} trong folder bị hỏng nên web không ghi đè. Hãy đổi tên file đó rồi bấm lại.`);return null}r=merge(o)}
      first=false}
    const tk=await ticks();if(applyTicks(tk))APP.toast('Đã cập nhật lịch học từ Wind Planner');
    const p=pack(),s=sign(p);if(s!==lastSig||ask){await STORE.writeRoot(FILE,JSON.stringify(p));lastSig=s}
    if(lock){const w=share(),g=sign(w);if(g!==webSig||ask){await STORE.writeRoot(WEB,await seal(w));webSig=g}}
    const l=JSON.stringify(lich(tk));if(l!==lichSig||ask){await STORE.writeRoot(LICH,l);lichSig=l}
    st(`Đã lưu ${STORE.name}/${FILE}${lock?` và ${WEB}`:''} lúc ${hm()}`);return r||{any:false}
  }catch(e){st('Chưa ghi được vào folder. Hãy kiểm tra folder còn đó không rồi thử lại.');return null}
  finally{busy=false;if(again){again=false;touch()}}
}
/* gọi mỗi khi dữ liệu đổi; chờ vài giây rồi mới ghi */
const touch=()=>{try{parent!==window&&parent.WindPlanner?.javaDoi()}catch(e){}clearTimeout(tm);tm=setTimeout(()=>{if(STORE.name)folder(false)},2500)};
/* nhận tick từ Wind Planner khi quay lại trang và mỗi 30 giây */
const poll=()=>{if(STORE.name&&!first&&!document.hidden)folder(false)};
addEventListener('focus',poll);setInterval(poll,30000);
const told=r=>!r.ok?'Bộ nhớ trình duyệt đã đầy nên chưa lưu hết được.':r.any?`Đã gộp: ${r.tick} mục tiến độ và ghi chú, ${r.bai} bài thi, ${r.cham} điểm chấm.`:'Hai bên đã giống nhau, không có gì mới.';
const say=(t,ok)=>{const e=$('symsg');e.hidden=false;e.className='info'+(ok?' ok':'');e.textContent=t};
async function take(t){
  if(window.EXAM?.recording())return say('Bạn đang ghi âm. Hãy nộp bài rồi nhập dữ liệu.');
  let o=null;try{o=await read(t)}catch(e){}
  if(!o)return say('Không đọc được dữ liệu. Hãy dùng đúng file du-lieu.json hoặc mã copy từ trang này, và copy đủ cả đoạn.');
  const r=merge(o);say(told(r),r.ok);if(r.ok)$('sytext').value='';
}

/* ---- giao diện ---- */
let form=false;
const webBox=()=>{
  if(!window.crypto?.subtle)return '<p class="soft">Cần mở trang qua https để dùng phần này.</p>';
  if(lock&&!form&&!remoteBad)return `<p>${STORE.name?`Tự ghi bản đã khóa <b>${WEB}</b> vào folder. Đặt folder trong Google Drive để đưa lên web được khi máy tắt.`:'Máy này tự nhận dữ liệu mới mỗi khi mở trang.'}</p><p class="soft small">${old?'Bản trên web còn dùng mật khẩu cũ, cần đưa bản mới lên.':remote?'Trên web đang có bản đồng bộ, đã nhận vào máy này.':'Trên web chưa có bản đồng bộ nào.'}</p>${STORE.name?`<label class="opt"><input type="checkbox" id="syfull" ${lock.full?'checked':''}>Kèm bài thi và phần Kể dự án</label>`:''}<div class="row"><button data-sy="repw">Đổi mật khẩu</button></div>`;
  return `<p>${remoteBad?'Mật khẩu trên máy này không mở được bản trên web. Hãy nhập mật khẩu mới.':remote?'Trên web đang có dữ liệu đã khóa. Nhập mật khẩu để nhận về máy này.':'Đặt mật khẩu để khóa dữ liệu trước khi đưa lên web. Máy khác nhập mật khẩu này một lần để nhận.'}</p>
  <input type="password" id="sypw" aria-label="Mật khẩu đồng bộ" placeholder="Mật khẩu, ít nhất 10 ký tự" autocomplete="off"><div class="row">${remote?'<button class="main" data-sy="unlock">Mở dữ liệu trên web</button>':''}<button ${remote?'':'class="main" '}data-sy="setpw">${remote?'Đặt mật khẩu mới từ máy này':'Đặt mật khẩu'}</button>${lock?'<button data-sy="nopw">Hủy</button>':''}</div>`};
function draw(){
  $('sync').innerHTML=`<h3>${icon('box')}Dữ liệu và đồng bộ</h3><p class="soft">Dữ liệu nằm trên máy này, không cần đăng nhập. Trang không tự gửi dữ liệu đi đâu.</p>
  <div class="sy"><div><p class="gt">1. Lưu trên máy này</p>${STORE.can?`<p>${STORE.name?`Tự lưu vào folder <b>${APP.esc(STORE.name)}</b>, file ${FILE}. Lịch học cũng đồng bộ với Wind Planner qua folder này.`:'Chọn một folder, web sẽ tự lưu mỗi khi có thay đổi.'}</p><p class="soft small" id="systat" role="status">${APP.esc(state)}</p><div class="row"><button data-sy="folder">${STORE.name?'Đổi folder':'Chọn folder'}</button>${STORE.name?'<button data-sy="now">Lưu vào folder ngay</button>':''}</div>`:'<p class="soft">Trình duyệt này không tự ghi vào folder được. Hãy dùng nút tải file bên cạnh.</p>'}</div>
  <div><p class="gt">2. Đồng bộ qua web</p>${webBox()}</div>
  <div><p class="gt">3. Mang sang máy khác</p><p>Tải file rồi chép sang, hoặc copy mã và dán ở máy kia.</p><div class="row"><button class="main" data-sy="file">Tải file dữ liệu</button><button data-sy="code">Copy mã</button></div></div>
  <div><p class="gt">4. Nhập từ máy khác</p><p>Dữ liệu được gộp lại, cái nào sửa sau thì giữ.</p><label class="fbtn"><input type="file" id="syfile" accept=".json,application/json">Chọn file dữ liệu</label>
  <textarea id="sytext" rows="2" aria-label="Dán mã dữ liệu" placeholder="Hoặc dán mã vào đây" spellcheck="false"></textarea><button data-sy="paste">Gộp mã vừa dán</button></div></div>
  <p class="info" id="symsg" role="status" hidden></p>`;
}
const wait=async(b,f)=>{b.disabled=true;try{await f()}finally{b.disabled=false}};
const act={
  repw(){form=true;draw();$('sypw').focus()},nopw(){form=remoteBad=false;draw()},
  setpw(b){const p=$('sypw').value;if(p.length<10)return say('Mật khẩu cần ít nhất 10 ký tự, vì bản đã khóa nằm trên trang công khai.');
    return wait(b,async()=>{const salt=crypto.getRandomValues(new Uint8Array(16));lock={salt,key:await derive(p,salt),full:!!lock?.full};await STORE.put('khoa',lock).catch(()=>{});form=remoteBad=false;webSig='';draw();
      const r=STORE.name?await folder(true):null;say(r?`Đã đặt mật khẩu và ghi ${WEB} vào folder. Hãy nhớ mật khẩu này, trang không lưu lại nó.`:'Đã đặt mật khẩu. Hãy chọn folder ở phần 1 để web ghi file đồng bộ.',true)})},
  unlock(b){const p=$('sypw').value;if(!p)return say('Hãy nhập mật khẩu.');
    return wait(b,async()=>{const salt=remote.slice(0,16),key=await derive(p,salt);let o;try{o=await unseal(remote,key)}catch(e){}if(!o)return say('Mật khẩu chưa đúng.');
      lock={salt,key,full:!!lock?.full};await STORE.put('khoa',lock).catch(()=>{});form=remoteBad=old=false;const m=merge(o);draw();say('Đã mở. '+told(m)+' Từ nay máy này tự nhận khi mở trang.',m.ok)})},
  async folder(){try{await STORE.pick()}catch(e){if(e.name!=='AbortError')APP.toast('Không dùng được folder này, hãy chọn folder khác');return}EXAM.picked()},
  async now(){const r=await folder(true);if(r)say(r.any?'Đã lưu. '+told(r):'Đã lưu vào folder.',true)},
  file(){const l=document.createElement('a'),d=new Date();l.href=URL.createObjectURL(new Blob([JSON.stringify(pack())],{type:'application/json'}));l.download=`du-lieu-${d.getFullYear()}-${HIS.two(d.getMonth()+1)}-${HIS.two(d.getDate())}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000);say('Đã tải file. Mở trang này ở máy kia, vào phần 3 và chọn file.',true)},
  async code(b){await copyText(b,await code(),'Đã copy mã dữ liệu')},
  paste(){const t=$('sytext').value;t.trim()?take(t):say('Hãy dán mã vào ô trước.')}
};
$('sync').addEventListener('click',e=>{const b=e.target.closest('[data-sy]');if(b)act[b.dataset.sy](b)});
$('sync').addEventListener('keydown',e=>{if(e.target.id==='sypw'&&e.key==='Enter')$('sync').querySelector(remote?'[data-sy=unlock]':'[data-sy=setpw]').click()});
$('sync').addEventListener('change',async e=>{if(e.target.id==='syfull'){lock.full=e.target.checked;await STORE.put('khoa',lock).catch(()=>{});webSig='';if(STORE.name)folder(true);return}
  if(e.target.id!=='syfile'||!e.target.files[0])return;const t=await e.target.files[0].text();e.target.value='';take(t)});
$('gosync').addEventListener('click',()=>{location.hash='lich';setTimeout(()=>$('sync').scrollIntoView({block:'center'}),80)});
draw();STORE.ready.then(async()=>{lock=await STORE.get('khoa').catch(()=>null)||null;draw();if(STORE.name)await folder(false);await pull()});
/* chọn folder ở bất kỳ đâu: đọc file có sẵn, gộp rồi ghi */
async function picked(){first=true;lastSig=webSig=lichSig='';draw();const r=await folder(true);if(r?.any)APP.toast(told(r))}
return {touch,picked,pack,read,merge,code,lich,applyTicks};
})();
window.SYNC=SYNC;
