/* Chạy: npm run sd (kết quả ghi vào src/system-design, nhớ commit cả thư mục đó). Gộp CSS và JS vào index.html, tách mỗi bài thành một file nhỏ để mở bài nào tải bài đó. */
import {cpSync,readdirSync,mkdirSync,readFileSync,rmSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';import vm from 'node:vm';import {xep} from './xep.mjs';
const doc=f=>readFileSync(new URL(f,import.meta.url),'utf8'),c=vm.createContext({});vm.runInContext('var window=globalThis',c);
for(const f of['../../src/phong-van/js/bank.js','../../src/phong-van/js/deep.js','js/lessons.js','js/lessons2.js','js/git.js','js/course.js','js/hinh.js','js/baitoan.js','js/bangcon.js','js/blueprints.js'])vm.runInContext(doc(f),c,{filename:f});
const L=c.LESSONS,BP=c.BLUEPRINTS,Q={};
{let k,i,q;for(const l of c.BANK.split('\n')){if(l.startsWith('# ')){k=l.slice(2).trim();i=0}else if(/^[*?] /.test(l))q=Q[`${k}-${i++}`]={q:l.slice(2),a:'',x:[]};else if(l.startsWith('! ')&&q)q.a=l.slice(2)}
 for(const l of c.DEEP.split('\n')){if(l.startsWith('# '))q=Q[l.slice(2).trim()];else if(l.startsWith('- ')&&q){const j=l.indexOf(' => ');if(j>0)q.x.push([l.slice(2,j),l.slice(j+4)])}}}
/* xoay/*.txt: giải thích và ví dụ cho từng câu hỏi xoáy, "mã câu.số thứ tự giải thích ~~ ví dụ" */
{const loiX=[],co=new Set;for(const f of readdirSync(new URL('xoay/',import.meta.url)).sort())doc('xoay/'+f).split('\n').forEach((l,i)=>{if(!l.trim())return;const m=l.match(/^([a-z0-9]+-\d+)\.(\d+) (.+?) ~~ (.+)$/),x=m&&Q[m[1]]?.x[m[2]-1];if(!x||x[2]||l.split(' ~~ ').length!=2)return loiX.push(`xoay/${f}:${i+1} ${l.slice(0,40)}`);x.push(m[3],m[4]);co.add(m[1])});
 const thieu=[...co].flatMap(i=>Q[i].x.map((x,j)=>x[2]?'':`${i}.${j+1}`)).filter(Boolean);if(loiX.length||thieu.length)console.log('Câu hỏi xoáy lỗi:',loiX.join('; '),'thiếu:',thieu.join(' '));console.log('Câu hỏi xoáy có giải thích:',Object.values(Q).flatMap(q=>q.x).filter(x=>x[2]).length)}
const cau=ids=>Object.fromEntries(ids.map(i=>{if(!Q[i])throw Error('Không có câu hỏi '+i);return[i,Q[i]]}));
/* js/hinh.js: số liệu, chữ trên đường, chuỗi nguyên nhân của từng bước */
const loi=[];for(const l of L){if(!l.steps||!c.HINH[l.id])continue;const D=c.HINH[l.id].trim().split('\n');if(D.length!=l.steps.length){loi.push(`${l.id}: ${D.length} dòng, cần ${l.steps.length}`);continue}const ten=new Set(l.nodes.split(';').map(s=>s.trim().split(' ')[0].replace('*','')));let giu={};
 l.steps.forEach((s,i)=>{const[a,b,k]=D[i].split('|').map(x=>x.trim()),n={...giu},e={},noi=o=>loi.push(`${l.id}-${i+1}: ${o}`);if(k==null)return noi('thiếu cột');for(const t of a.split(';')){const x=t.trim();if(!x)continue;const j=x.indexOf(' '),id=x.slice(0,j),v=x.slice(j+1).trim();if(!ten.has(id))noi('không có khối '+id);if(v=='-')delete n[id];else n[id]=v.split(/, /)}giu=n;
  for(const t of b.split(';')){const x=t.trim();if(!x)continue;const j=x.indexOf(' ');e[x.slice(0,j)]=x.slice(j+1).trim()}
  const co=new Set,hien=new Set;s[6].split(';').filter(Boolean).forEach(f=>f.split(':')[0].split('|').forEach(p=>{const m=p.split('>');m.forEach(x=>hien.add(x));for(let j=1;j<m.length;j++)co.add([m[j-1],m[j]].sort().join())}));for(const x in e)if(!co.has(x.split('>').sort().join()))noi('không có đường '+x);for(const x of co)if(!Object.keys(e).some(y=>y.split('>').sort().join()==x))noi('đường chưa có chữ '+x);
  s[5].split(';').forEach(t=>{const[id,,...x]=t.trim().split(':'),q=x.join(':').match(/^CPU \d+%$/);if(q&&n[id])n[id]=[q[0],...n[id].filter(y=>!/^CPU /.test(y))]});s[5]=s[5].split(';').map(t=>{const x=t.trim();return n[x.split(':')[0]]&&/^\w+:\w+:\d+%$/.test(x)?x.replace(/:\d+%$/,''):x}).join(';');s[8]??=0;s[9]={n,e,c:k.split('→').map(x=>x.trim())}})}
/* js/baitoan.js: chèn các bước Đề bài, Tính thử, Đáp án */
const theo={};for(const t of c.BT)(theo[t[0]]??=[]).push(t);
for(const id in theo){const l=L.find(x=>x.id==id);if(!l?.steps){loi.push('baitoan: không có bài '+id);continue}const n0=l.steps.length,ten=new Set(l.nodes.split(';').map(s=>s.trim().split(' ')[0].replace('*',''))),V=theo[id].map(t=>[t[1]=='cuoi'?n0-1:t[1],t]).sort((a,b)=>a[0]-b[0]);
 const moi=[];l.steps.forEach((s,i)=>{for(const[v,t]of V)if(v==i){const[,,ngan,td,loi1,chot,st,luong,so,h,them,ma]=t,noi=o=>loi.push(`baitoan ${id} ${ngan}: ${o}`),[a,b,k]=h.split(' | '),n={},e={};if(k==null){noi('thiếu cột');continue}
   for(const x of a.split(';').map(x=>x.trim()).filter(Boolean)){const j=x.indexOf(' ');if(!ten.has(x.slice(0,j)))noi('không có khối '+x.slice(0,j));n[x.slice(0,j)]=x.slice(j+1).split(/, /)}for(const x of b.split(';').map(x=>x.trim()).filter(Boolean)){const j=x.indexOf(' ');e[x.slice(0,j)]=x.slice(j+1)}
   const co=new Set;luong.split(';').filter(Boolean).forEach(f=>f.split(':')[0].split('|').forEach(p=>{const m=p.split('>');m.forEach(x=>ten.has(x)||noi('đường có khối lạ '+x));for(let j=1;j<m.length;j++)co.add([m[j-1],m[j]].sort().join())}));for(const x in e)if(!co.has(x.split('>').sort().join()))noi('không có đường '+x);for(const x of co)if(!Object.keys(e).some(y=>y.split('>').sort().join()==x))noi('đường chưa có chữ '+x);for(const x of st.split(';'))if(x&&!ten.has(x.replace('-','').split(':')[0]))noi('trạng thái lạ '+x);
   moi.push([ngan,ngan=='Đề bài'?'Vấn đề':ngan=='Đáp án'?'Tổng kết':'Cách làm',td,loi1,chot,st,luong,so,them||ma?{...(them&&{them}),...(ma&&{ma})}:0,{n,e,c:k.split('→').map(x=>x.trim())}])}moi.push(s)});
 l.hoc=l.hoc?.map(([t,k])=>[t,k+V.filter(([v])=>v<k).length]);l.steps=moi;l.phut+=2}
/* js/bangcon.js: bảng con trong hình, gắn theo tên bước */
let soBang=0;for(const d of c.BANGCON.trim().split('\n')){const[a,td,h,k]=d.split(' | '),j=a.indexOf(' / '),s=L.find(l=>l.id==a.slice(0,j))?.steps?.find(s=>s[0]==a.slice(j+3).trim());if(!s||!k){loi.push('bangcon: '+(s?'thiếu cột ở ':'không thấy bước ')+a);continue}
 s[10]={t:td,h:h.split(' ; ').map(x=>{const m=x.match(/^([+-]) (.*)$/)||[0,'',x],[p,q='']=m[2].split(/ ?:: ?/);return[m[1],p,q]}),k:k.replace(/^!/,''),x:k[0]=='!'?1:0};soBang++}
console.log('Bảng con:',soBang);
if(loi.length)console.log(loi.join('\n'));
/* phụ đề: cắt lời giải thích thành từng câu, dò xem câu đó nói tới khối nào để làm sáng khối đó */
const TU={user:/khách|người dùng|\d người|trình duyệt|client/,srv:/server|\bapp\b|máy chủ|\bmáy\b|thread|\bcode\b/,db:/database|\bdb\b|query|\bbảng\b/,cache:/redis|cache|\bkey\b/,queue:/kafka|queue|hàng đợi|message|sự kiện|partition/,lb:/load balancer/,api:/đối tác/,t:/worker/};
const cauPhu=t=>{const A=t.split(/(?<=[.!?…]”?)\s+(?=[“"`(A-ZÀ-ỸĐ0-9])/),R=[];for(const x of A){const c=R.at(-1);if(c&&(c.length<28||x.length<22)&&c.length+x.length<120)R[R.length-1]=c+' '+x;else R.push(x)}return R.flatMap(x=>{if(x.length<=165)return[x];const g=x.length/2,V=[...x.matchAll(/[,:;] /g)].map(m=>m.index+1).filter(i=>i>40&&i<x.length-30).sort((a,b)=>Math.abs(a-g)-Math.abs(b-g));return V.length?[x.slice(0,V[0]),x.slice(V[0]+1)]:[x]})};
let tuDo=0,tuDoan=0;
for(const l of L){if(!l.steps)continue;const N=l.nodes.split(';').map(s=>{const[a,k,,,...n]=s.trim().split(' ');return{id:a.replace('*',''),an:a[0]=='*',k:k.split(':')[0],n:n.join(' ').toLowerCase()}});
 l.steps.forEach(s=>{const say=new Set,off=new Set;s[5].split(';').forEach(t=>{t=t.trim();if(t[0]=='-')off.add(t.slice(1));else if(t)say.add(t.split(':')[0])});const D=[];s[6].split(';').filter(Boolean).forEach(f=>{const m=f.split(':')[0].split('|')[0].split('>');m.forEach(i=>say.add(i));for(let j=1;j<m.length;j++)D.push([m[j-1],m[j]])});
  const V=N.filter(n=>!off.has(n.id)&&(!n.an||say.has(n.id))),cau=cauPhu(s[3]);
  s[9].p=[...cau.map((c,i)=>{const t=c.toLowerCase();let r=V.filter(n=>new RegExp('(?<!\\p{L})'+n.n.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'(?!\\p{L})','u').test(t)&&(n.n!='an'||/(?<!\p{L})An(?!\p{L})/u.test(c))&&n.n!='bạn');const kieu=new Set(r.map(n=>n.k));r=[...new Set([...r,...V.filter(n=>!kieu.has(n.k)&&(n.k!='user'||/khách|người dùng|trình duyệt|người đọc|app/.test(n.n))&&TU[n.k].test(t))])].map(n=>n.id);
    /* tên có số hoặc chữ cái: "Consumer 1", "Commit C" */
    if(r.length<V.length){const du=c.replace(/^[“"]?(A|C|D|E|M)[,.:]? (là|:)/,'');for(const n of V){const m=n.n.match(/^(.*) (\w)$/);if(!m||r.includes(n.id))continue;if(m[1]=='commit'?new RegExp('(^|[ ,(])'+m[2].toUpperCase()+'(?=$|[ ,.)])').test(du):t.includes(m[1])&&!new RegExp(m[1]+' \\d').test(t))r.push(n.id)}}
    /* cùng nhắc tới một cụm hai chữ, hoặc một con số, có trên thẻ hay trên đường */
    if(!r.length){const cum=x=>{const w=x.toLowerCase().split(/[^\p{L}\p{N}.]+/u).filter(Boolean);return[...w.slice(1).map((y,j)=>w[j]+' '+y),...w.filter(y=>/\d{2}/.test(y))]},C=new Set(cum(c)),d=x=>cum(x).filter(y=>C.has(y)).length;let max=0;
     for(const n of V){const v=d([...(s[9].n[n.id]||[]),s[5].split(';').find(x=>x.trim().split(':')[0]==n.id)?.split(':').slice(2).join(' ')||''].join(' . '));if(v>max){max=v;r=[n.id]}}for(const k in s[9].e){const v=d(s[9].e[k]);if(v>max){max=v;r=k.split('>')}}}
    r.length?tuDo++:tuDoan++;if(!r.length)return[c];return r.length>=V.length?[c]:[c,r]}),[s[4]]]})}
console.log('Phụ đề: khớp tên khối',tuDo,'câu, để sáng hết',tuDoan,'câu');
/* js/thu.js: kiểm tra mã câu và tên mô phỏng */
{const T=vm.runInContext(doc('js/thu.js')+';Thu',vm.createContext({document:{addEventListener(){}},structuredClone,WeakMap})),x=Object.entries(T.CAU).flatMap(([i,k])=>[...(Q[i]?[]:['không có câu '+i]),...k.filter(y=>!T.MP[y]).map(y=>'không có mô phỏng '+y)]);if(x.length)throw Error('thu.js: '+x.join('; '));console.log('Bấm thử:',Object.keys(T.MP).length,'mô phỏng,',Object.keys(T.CAU).length,'câu')}
const X=await xep([...L.filter(l=>l.steps),...BP.map((x,i)=>({id:'bp-'+i,nodes:x.nodes,steps:[[,,,,,Object.keys(x.phan).join(';'),x.luong]]}))]);
const F={};for(const l of L)if(l.steps){const{g,name,desc,phut,muc,q,...r}=l;F[l.id]={...r,q,xy:X[l.id].p,bank:cau(q)}}
F.cau=Q;F.lenh=c.LENH;F['ban-ve']={ds:BP.map((x,i)=>({...x,xy:X['bp-'+i].p})),bank:cau([...new Set(BP.flatMap(x=>x.q))])};
F.tat=L.filter(l=>l.steps).map(l=>[l.id,l.steps.map(s=>[s[0],s[4]])]);
F.tim=[...L.filter(l=>l.steps).flatMap(l=>l.steps.map((s,i)=>[`#${l.id}-${i+1}`,`${l.name}: ${s[2]}`,[s[0],s[3],s[4],...(s[8]?.them||[])].join(' ')])),...BP.map((x,i)=>['#ban-thiet-ke','Bản thiết kế: '+x.name,x.mo+' '+x.can.join(' '),'bp',i]),...c.LENH.flatMap(([,l,d])=>d.map(x=>['#'+l,'Lệnh: '+x[0],x[1]])),...Object.entries(Q).map(([i,x])=>['#phong-van','Phỏng vấn: '+x.q,x.a,'q',i])];
const S=Object.fromEntries(Object.entries(F).map(([k,v])=>[k,JSON.stringify(v)])),v=createHash('md5').update(Object.values(S).join('')).digest('hex').slice(0,8);
const RA='../../src/system-design';rmSync(RA,{recursive:true,force:true});mkdirSync(RA+'/d/'+v,{recursive:true});for(const k in S)writeFileSync(`${RA}/d/${v}/${k}.json`,S[k]);
cpSync('circuit-breaker.html',RA+'/circuit-breaker.html');cpSync('f',RA+'/f',{recursive:true});
const muc={v,G:c.COURSE.map(x=>[x[0],x[2]||'',x[3]||'']),L:L.map(l=>[l.id,l.name,l.desc||'',l.g,l.steps?.length||0,l.phut||0,l.muc||'']),N:Object.keys(Q).length};
const gon=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'\n').trim();
const dau=`<link rel="stylesheet" href="../nhung.css">
<script>document.documentElement.classList.add('w-sd');{let t='sang';try{if(parent!==window&&parent.document.documentElement.dataset.theme=='dark')t='toi'}catch{}document.documentElement.dataset.mau=t}window.MUC=${JSON.stringify(muc).replace(/</g,'\\u003c')};{const m=location.hash.match(/^#([a-z0-9-]+)-\\d+$/);if(m&&MUC.L.some(l=>l[0]==m[1])){window.SAN={};SAN[m[1]]=fetch('d/'+MUC.v+'/'+m[1]+'.json')}}</script>`;
let h=doc('index.html').replace(/<script>try[\s\S]*?<\/script>\n?/,'').replace('<!--CSS-->',()=>`<style>${gon(doc('css/style.css'))}</style>\n${dau}`).replace('<!--JS-->',()=>`<script>${doc('js/scene.js')}\n${doc('js/thu.js')}\n${doc('js/app.js')}</script>`);
writeFileSync(RA+'/trang.html',h);
/* danh sách bài gọn cho trang Hôm nay */
writeFileSync(RA+'/muc.json',JSON.stringify(L.filter(l=>l.steps).map(l=>[l.id,l.name,l.steps.length])));
console.log('Xong:',L.length,'bài, trang chính',Math.round(h.length/1024),'KB');
