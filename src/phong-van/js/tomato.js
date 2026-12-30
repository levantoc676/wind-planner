/* Khung cà chua ở cột trái, dưới Kể dự án. Cột thu gọn hoặc điện thoại thì hiện quả cà chua nhỏ, bấm vào mới mở khung. Đếm giờ tập trung rồi tự chuyển sang nghỉ. Chỉ lưu trong trình duyệt này, không đồng bộ */
(()=>{
const KEY='onjava-cachua',REST=5,OPT=[15,25,45],root=document.getElementById('tomato'),title=document.title;
const today=()=>new Date().toDateString();
/* m: hoc | nghi; end: giờ kết thúc khi đang chạy (0 là đang dừng); left: số ms còn lại khi dừng; len: phút học; n: số quả hôm nay */
let s,open=false,ac=null;
const total=()=>(s.m==='hoc'?s.len:REST)*6e4,left=()=>s.end?Math.max(0,s.end-Date.now()):s.left;
function load(){let o={};try{o=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  s={m:o.m==='nghi'?'nghi':'hoc',end:+o.end||0,len:OPT.includes(o.len)?o.len:25,n:+o.n||0,day:o.day||today()};
  s.left=+o.left>0?Math.min(+o.left,total()):total();if(s.day!==today()){s.day=today();s.n=0}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const mode=(m,run)=>{s.m=m;s.left=total();s.end=run?Date.now()+s.left:0};

/* trình duyệt chỉ cho phát tiếng nếu người dùng đã bấm vào trang */
const wake=()=>{try{ac??=new AudioContext();ac.resume()}catch(e){}};
function bell(){if(!ac||window.EXAM?.recording?.())return;[660,880,990].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.28;
  o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.65)})}

/* hết giờ: đọc lại bản đã lưu trước, để mở hai tab cũng chỉ tính một quả */
function finish(){const at=s.end;load();if(s.end!==at)return;
  const late=Date.now()-at;
  if(s.m==='hoc'){s.n++;mode('nghi',true);s.end-=late;if(s.end<=Date.now())mode('hoc',false);toast(`Xong quả cà chua thứ ${s.n} hôm nay. Nghỉ ${REST} phút nhé`)}
  else{mode('hoc',false);toast('Hết giờ nghỉ. Bấm quả cà chua để học tiếp')}
  save();if(late<6e4)bell()}

const act={
  run(){wake();if(s.end){s.left=left();s.end=0}else s.end=Date.now()+s.left},
  again(){mode(s.m,false)},
  skip(){mode('hoc',false)},
  len(v){s.len=v;if(s.m==='hoc')mode('hoc',false)}
};

root.innerHTML=`<div id="tmbox" role="group" aria-label="Đồng hồ tập trung"><p class="tmh"><b id="tmst"></b><span class="soft" id="tmn"></span></p>
<div class="tmr"><p id="tmbig" role="timer"></p><button class="main" data-tm="run"></button></div>
<div class="tl" role="group" aria-label="Số phút học">${OPT.map(v=>`<button data-tm="len" data-v="${v}">${v} phút</button>`).join('')}</div><div class="tl"><button data-tm="again">Đặt lại</button><button data-tm="skip">Bỏ nghỉ</button></div></div>
<button id="tmbtn" aria-expanded="false" aria-controls="tmbox"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="tmclip"><path d="M32 17C20 11 6 19 6 35c0 14 11 23 26 23s26-9 26-23C58 19 44 11 32 17z"/></clipPath></defs>
<g clip-path="url(#tmclip)"><rect width="64" height="64" fill="#f3aaa2"/><rect id="tmfill" width="64" height="64" fill="#e5483a"/><ellipse cx="18" cy="30" rx="4" ry="7" fill="#fff" opacity=".45" transform="rotate(25 18 30)"/></g>
<path d="M32 17C20 11 6 19 6 35c0 14 11 23 26 23s26-9 26-23C58 19 44 11 32 17z" fill="none" stroke="#8f211a" stroke-width="2.500"/>
<path d="M32 18c-5-1-10 1-13 5 5 1 8 0 10-2 0 3 1 6 3 8 2-2 3-5 3-8 2 2 5 3 10 2-3-4-8-6-13-5 0-5 1-8 4-11l-4-2c-2 4-2 8 0 13z" fill="#4f9a45" stroke="#2c5c34" stroke-width="2" stroke-linejoin="round"/></svg><span id="tmt"></span></button>`;
const $=i=>document.getElementById(i),two=n=>String(n).padStart(2,'0');
const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
let drawn='';
function draw(){
  const l=left(),c=Math.ceil(l/1000),t=`${two(Math.floor(c/60))}:${two(c%60)}`,study=s.m==='hoc',begun=!!s.end||l<total();
  /* không có gì đổi thì không đụng vào trang */
  const key=[t,s.m,!!s.end,begun,s.len,s.n].join();if(key===drawn)return;drawn=key;
  root.dataset.m=s.m;root.dataset.on=s.end?1:0;
  put($('tmt'),t);put($('tmbig'),t);put($('tmst'),study?(s.end?'Đang tập trung':begun?'Đang tạm dừng':'Sẵn sàng học'):'Giờ nghỉ');
  put(root.querySelector('[data-tm=run]'),s.end?'Tạm dừng':begun?'Tiếp tục':'Bắt đầu');
  root.querySelector('[data-tm=skip]').hidden=study;root.querySelector('[data-tm=again]').hidden=!begun||!study;const [pick,more]=root.querySelectorAll('.tl');pick.hidden=!study||begun;more.hidden=!pick.hidden;
  root.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===s.len));
  put($('tmn'),`Hôm nay: ${s.n} quả`);
  /* quả cà chua vơi dần theo thời gian còn lại */
  const y=(58-44*l/total()).toFixed(1);if($('tmfill').getAttribute('y')!==y)$('tmfill').setAttribute('y',y);
  const lb=`Đồng hồ tập trung, ${$('tmst').textContent.toLowerCase()}`;if($('tmbtn').getAttribute('aria-label')!==lb)$('tmbtn').setAttribute('aria-label',lb);
  const tt=s.end?`${t} ${study?'Đang học':'Đang nghỉ'} · ${title}`:title;if(document.title!==tt)document.title=tt}
function show(v){open=v;root.dataset.open=v?1:0;$('tmbtn').setAttribute('aria-expanded',v)}
$('tmbtn').addEventListener('click',()=>{wake();show(!open)});
$('tmbox').addEventListener('click',e=>{const b=e.target.closest('[data-tm]');if(!b)return;act[b.dataset.tm](+b.dataset.v);save();draw();
  if(b.hidden||b.closest('[hidden]'))root.querySelector('[data-tm=run]').focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){show(false);$('tmbtn').focus()}});
document.addEventListener('pointerdown',e=>{if(open&&!root.contains(e.target))show(false)});
addEventListener('storage',e=>{if(e.key===KEY){load();draw()}});
const tick=()=>{if(s.day!==today()){s.day=today();s.n=0;save()}if(s.end&&s.end<=Date.now())finish();draw()};
document.addEventListener('visibilitychange',tick);
load();tick();setInterval(tick,500);
})();
