/* Tự xếp chỗ cho các khối trong hình: không đè nhau, không che đường, tận dụng chỗ trống.
   build.mjs gọi file này. Kết quả lưu ở bo-cuc.json, bài nào đổi hình mới tính lại. */
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
export const KHO=[[820,440],[345,265],[390,545]]; // máy tính, điện thoại, phóng to trên điện thoại
const BAN=11,TALL={user:1,srv:1.8,db:1.65,cache:1.32,queue:1,lb:1.05,api:.9,t:.8};
const doc=s=>s.split(';').map(t=>{let[id,k,c,r,...n]=t.trim().split(' ');const a=id[0]=='*';return{id:id.replace('*',''),a,k:k.split(':')[0],h:TALL[k.split(':')[0]],c:+c,r:+r,n:n.join(' ')}});
function canh(l){const N=doc(l.nodes),ix=Object.fromEntries(N.map((n,i)=>[n.id,i])),S=new Map,ke=N.map(()=>new Set);let dau=-1;
 for(const s of l.steps){const say=new Set,off=new Set,sub={},E=new Map,h=s[9]||{};s[5].split(';').forEach(t=>{t=t.trim();if(!t)return;if(t[0]=='-')return off.add(t.slice(1));const[i,,...x]=t.split(':');say.add(i);sub[i]=x.join(':')});
  s[6].split(';').filter(Boolean).forEach(f=>{const m0=f.split(':')[0].split('|');m0.forEach((p,q)=>{const m=p.split('>');m.forEach(i=>say.add(i));if(dau<0)dau=ix[m[0]];for(let j=1;j<m.length;j++){const a=ix[m[j-1]],b=ix[m[j]],k=Math.min(a,b)+','+Math.max(a,b);if(!q)ke[a].add(b);if(!E.has(k))E.set(k,[a,b,(h.e?.[m[j-1]+'>'+m[j]]||h.e?.[m[j]+'>'+m[j-1]]||'').length])}})});
  const v=N.map((n,i)=>i).filter(i=>!off.has(N[i].id)&&(!N[i].a||say.has(N[i].id))),w=v.map(i=>{const id=N[i].id,d=[...(h.n?.[id]||[])];if(sub[id]&&!d.includes(sub[id]))d.push(sub[id]);return[Math.max(N[i].n.length,...d.map(t=>t.length*.94+(/%$/.test(t)?6:0))),(d.length+1)*1.32+.62]});
  const e=[...E.values()].filter(([a,b])=>v.includes(a)&&v.includes(b)),k=JSON.stringify([v,w,e]);S.has(k)?S.get(k).lan++:S.set(k,{v,w,e,lan:1})}
 /* bậc: đi mấy chặng từ khối đầu tiên */
 const bac=N.map(()=>-1);const u=N.findIndex(n=>n.k=='user');if(u>=0)dau=u;if(dau<0)dau=0;bac[dau]=0;for(let H=[dau];H.length;)H=H.flatMap(i=>[...ke[i]].filter(j=>bac[j]<0&&(bac[j]=bac[i]+1)));N.forEach((n,i)=>{if(bac[i]<0){const j=ke.findIndex((k,q)=>ke[i].has(q)&&bac[q]>=0);bac[i]=j>=0?Math.max(0,bac[j]-1):n.r}});
 /* nhóm khối cùng tên (Server 1, 2, 3…) nối chung một khối: đứng thẳng hàng, cách đều, cân hai bên khối đó */
 const ne=N.map(()=>new Set);ke.forEach((k,i)=>k.forEach(j=>{ne[i].add(j);ne[j].add(i)}));const T={},nhom=[],nn=N.length;N.forEach((n,i)=>{const g=n.n.match(/^(.+) [0-9A-D]$/)?.[1]||(N.some(x=>x.n==n.n+' 2')&&!N.some(x=>x.n==n.n+' 1')?n.n:'');if(g&&!g.startsWith('Commit'))(T[g]??=[]).push(i)});
 if(nn<13)for(const g in T){const m=T[g].sort((a,b)=>N[a].n<N[b].n?-1:1);if(m.length<2)continue;const hub=N.map((_,i)=>i).filter(i=>!m.includes(i)&&m.every(j=>ne[i].has(j))&&(N[i].k=='lb'||bac[i]<Math.min(...m.map(j=>bac[j])))).sort((a,b)=>(N[b].k=='lb')-(N[a].k=='lb')||bac[b]-bac[a])[0];if(hub!=null){nhom.push({m,hub});m.forEach(j=>bac[j]=bac[hub]+1)}}
 return{N,bac,nhom,S:[...S.values()]}}
function tinh({N,S,bac,nhom},[W,H],bp){let hat=7;const rnd=()=>{hat=(hat*1664525+1013904223)>>>0;return hat/4294967296},nn=N.length,hep=W<520,tran=hep?30:38,GW=hep||bp?0:320,GH=GW?165:0;
 const X=N.map(()=>0),Y=N.map(()=>0),R=nhom.map(()=>[hep?8:6,4.8]),cua={};nhom.forEach((g,k)=>g.m.forEach(i=>cua[i]=k));const ngay=()=>nhom.forEach(({m,hub},k)=>{const[t,b]=R[k];m.forEach((i,q)=>{const d=(q-(m.length-1)/2)*b;X[i]=X[hub]+t+d;Y[i]=Y[hub]-(t-d)*.577})}),bx=new Float64Array(nn*4),bo=[];
 const gia=()=>{let tong=0;for(const s of S){const m=s.v.length;let Z=26,f=12,a,b,c,d;
   for(let k=0;k<4;k++){f=hep?(m>5?9.5:Z<20?10:11):Z<24?11.5:12.5;a=1e9;b=-1e9;c=1e9;d=-1e9;for(let i=0;i<m;i++){const j=s.v[i],lw=Math.max(1.95,(s.w[i][0]*f*.57+f*1.5)/2/Z);a=Math.min(a,X[j]-lw);b=Math.max(b,X[j]+lw);c=Math.min(c,Y[j]-N[j].h-.25-s.w[i][1]*f/Z);d=Math.max(d,Y[j]+1.35)}Z=Math.min((W-14)/(b-a),(H-8)/(d-c),tran)}
   let g=(tran-Z)/tran*(hep?5:10);
   /* bảng chữ ở góc trái trên */
   const gx=b-(W-14)/Z+GW/Z,gy=d-(H-8)/Z+GH/Z;
   for(let i=0;i<m;i++){const j=s.v[i],lw=(s.w[i][0]*f*.57+f*1.5)/2/Z,y=Y[j]-N[j].h-.25;bx[i*4]=X[j]-lw;bx[i*4+1]=X[j]+lw;bx[i*4+2]=y-s.w[i][1]*f/Z;bx[i*4+3]=y;if(GW){const u=gx-Math.min(bx[i*4],X[j]-1.95),v=gy-bx[i*4+2];if(u>0&&v>0)g+=.8+Math.min(u,v)*1.2}}
   for(let i=0;i<m;i++)for(let k=0;k<m;k++){if(i==k)continue;const a=s.v[i],b=s.v[k];
     const ox=Math.min(bx[i*4+1],X[b]+1.1)-Math.max(bx[i*4],X[b]-1.1),oy=Math.min(bx[i*4+3],Y[b]+1.1)-Math.max(bx[i*4+2],Y[b]-N[b].h);if(ox>0&&oy>0)g+=hep?4+ox*oy*2:2+ox*oy*1.5;
     if(k>i){const lx=Math.min(bx[i*4+1],bx[k*4+1])-Math.max(bx[i*4],bx[k*4])+.25,ly=Math.min(bx[i*4+3],bx[k*4+3])-Math.max(bx[i*4+2],bx[k*4+2])+.2;if(lx>0&&ly>0)g+=hep?10+lx*ly*3:4+lx*ly*2;
      const dx=(X[a]-X[b])/5.3,dy=(Y[a]-Y[b])/3.3,d=Math.sqrt(dx*dx+dy*dy);if(d<1)g+=2+(1-d)*10;
      const tx=3-Math.abs(X[a]-X[b]),t=Y[a]>Y[b]?a:b,o=t==a?b:a,ty=Y[o]+1.2-(Y[t]-N[t].h);if(tx>0&&ty>0)g+=1+tx*ty}}
   bo.length=0;
   for(const[a,b,ch]of s.e){let ho=0;for(let q=1;q<14;q++){const t=q/14,x=X[a]+(X[b]-X[a])*t,y=Y[a]+(Y[b]-Y[a])*t;let che=0;
      for(let i=0;i<m;i++){const j=s.v[i],dx=(x-X[j])/1.95,dy=(y-Y[j])/1.2,trong=Math.abs(dx)+Math.abs(dy)<1||(Math.abs(x-X[j])<1.05&&y<Y[j]+.5&&y>Y[j]-N[j].h-.2)||(x>bx[i*4]&&x<bx[i*4+1]&&y>bx[i*4+2]&&y<bx[i*4+3]);if(trong){che=1;if(j!=a&&j!=b)g+=2.2}}ho+=!che}
     if(ho<4)g+=(4-ho)*1.6;const ax=Math.abs(X[a]-X[b]),ay=Math.abs(Y[a]-Y[b]);g+=Math.min(1,Math.abs(ay-ax*.577)/6)*.8;
     /* đi từ dưới trái lên trên phải */
     const p=bac[b]>=bac[a]?a:b,q2=p==a?b:a,sx=X[q2]-X[p],sy=Y[p]-Y[q2];const it=hep?1:2.5;if(sx<it)g+=.6+(it-sx)*.5;if(sy<.8)g+=.35+(.8-sy)*.32;
     if(ch){const w=(ch*f*.53+19)/Z,h=f*1.65/Z,mx=(X[a]+X[b])/2,my=(Y[a]+Y[b])/2,len=(X[b]-X[a])*(Y[b]-Y[a])<0;let tot=1e9,ol=0,ot=0;
      for(let k=0;k<2;k++){const L=(k==0)==len?mx-.2:mx-w+.2,T=k?my-.34-h:my+.34;let c2=0;for(let i=0;i<m;i++){const j=s.v[i],o1=Math.min(L+w,bx[i*4+1])-Math.max(L,bx[i*4]),o2=Math.min(T+h,bx[i*4+3])-Math.max(T,bx[i*4+2]);if(o1>0&&o2>0)c2+=.4+o1*o2;const o3=Math.min(L+w,X[j]+1.05)-Math.max(L,X[j]-1.05),o4=Math.min(T+h,Y[j]+.7)-Math.max(T,Y[j]-N[j].h);if(o3>0&&o4>0)c2+=.3+o3*o4}
       for(const o of bo){const o1=Math.min(L+w,o[1])-Math.max(L,o[0]),o2=Math.min(T+h,o[3])-Math.max(T,o[2]);if(o1>0&&o2>0)c2+=.5+o1*o2}if(c2<tot){tot=c2;ol=L;ot=T}}
      g+=Math.min(6,tot*.9);bo.push([ol,ol+w,ot,ot+h])}}
   tong+=g*(1+Math.max(0,g)/5)*s.lan}
  let n=0;for(const s of S)n+=s.lan;tong/=n;
  for(let i=0;i<nn;i++)for(let j=i+1;j<nn;j++){const dc=N[i].c-N[j].c;if(bac[i]==bac[j]&&Math.abs(dc)>.6){const v=(X[i]-X[j])*Math.sign(dc);if(v<.5)tong+=.2+(.5-v)*.08}else if(bac[i]!=bac[j]){const v=(X[i]-X[j])*Math.sign(bac[i]-bac[j]);if(v<1)tong+=.15+(1-v)*.06}}
  /* đường vào khối chia việc cũng nằm trên cùng trục */for(const{hub}of nhom)for(let i=0;i<nn;i++)if(bac[i]==bac[hub]-1&&Y[i]>Y[hub]-9){const x=X[hub]-X[i],y=Y[i]-Y[hub];tong+=Math.min(2,Math.abs(y-x*.577)*.5)}
  return tong};
 /* thử vài thế xuất phát khác nhau, giữ thế tốt nhất */
 let best=1e9,bX=[],bY=[];const n=hep?45000:14000,rg=hep?1+nn/7:1;for(const[kx,ky,kn]of hep?[[3.4,3.6,3],[5,3,2],[4,4,5]]:[[5.4,3,1.6],[6.2,2.2,.6],[4.6,2.6,2.8]]){for(let i=0;i<nn;i++){X[i]=bac[i]*kx+N[i].c*kn;Y[i]=-bac[i]*ky+N[i].c*2.2}R.forEach(q=>{q[0]=hep?8:6;q[1]=4.8});ngay();let c=gia();if(c<best){best=c;bX=[...X];bY=[...Y]}
 for(let i=0;i<n;i++){const t=1-i/n,T=1.6*t*t+.004,sg=(3.2*t+.25)*rg,j=Math.floor(rnd()*(nn+1)),oX=[...X],oY=[...Y],oR=R.map(q=>[...q]);
  if(j==nn){const a=.85+rnd()*.3,b=.85+rnd()*.3,k=(rnd()-.5)*.5*t;for(let q=0;q<nn;q++){X[q]=X[q]*a+Y[q]*k;Y[q]*=b}}else if(j in cua){const q=R[cua[j]];q[0]=Math.max(hep?7.4:5.6,Math.min(12,q[0]+(rnd()-.5)*1.6*sg));q[1]=Math.max(hep?3.3:4.7,Math.min(9,q[1]+(rnd()-.5)*1.2*sg))}else{X[j]+=(rnd()-.5)*2*sg;Y[j]+=(rnd()-.5)*1.6*sg}
  ngay();const m=gia();if(m<c||rnd()<Math.exp((c-m)/T)){c=m;if(c<best){best=c;bX=[...X];bY=[...Y]}}else for(let q=0;q<nn;q++){X[q]=oX[q];Y[q]=oY[q];if(!q)oR.forEach((v,k)=>R[k]=v)}}}
 return[best,bX.map((x,i)=>[+x.toFixed(2),+bY[i].toFixed(2)])]}
if(!isMainThread&&workerData?.xep){for(const l of workerData.xep){const c=canh(l);parentPort.postMessage([l.id,KHO.map(k=>tinh(c,k,l.id.startsWith('bp-')))])}}
export async function xep(L,noi=console.log){const F=new URL('./bo-cuc.json',import.meta.url),cu=existsSync(F)?JSON.parse(readFileSync(F)):{},ra={},can=[];
 for(const l of L){const h=createHash('md5').update(BAN+(canh(l).nhom.length?'h4':'')+JSON.stringify([l.nodes,l.steps.map(s=>[s[5],s[6],s[9]?.n,s[9]?.e])])).digest('hex').slice(0,10);if(cu[l.id]?.h==h||(process.env.THU&&cu[l.id]&&!process.env.THU.split(",").includes(l.id)))ra[l.id]=cu[l.id];else{can.push(l);ra[l.id]={h}}}
 if(can.length){const k=Math.min(can.length,Math.max(1,availableParallelism()));noi('Xếp lại hình cho',can.length,'bài');
  await Promise.all(Array.from({length:k},(_,i)=>new Promise((ok,loi)=>{const w=new Worker(new URL(import.meta.url),{workerData:{xep:can.filter((_,j)=>j%k==i)}});w.on('message',([id,r])=>{ra[id].p=r.map(x=>x[1]);ra[id].g=r.map(x=>+x[0].toFixed(1))});w.on('error',loi);w.on('exit',ok)})));
  writeFileSync(F,'{\n'+Object.entries(ra).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n')}
 return ra}
