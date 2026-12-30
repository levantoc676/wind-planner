/* Folder trên máy và kho tạm cho file ghi âm */
const STORE=(()=>{
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('onjava-ghiam',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const run=async(mode,f)=>{const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('f',mode),r=f(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
const put=(k,v)=>run('readwrite',s=>s.put(v,k)),get=k=>run('readonly',s=>s.get(k)),del=k=>run('readwrite',s=>s.delete(k));
let dir=null;
const ready=get('dir').then(d=>{dir=d||null},()=>{});
const can='showDirectoryPicker' in window;
/* ask=true chỉ dùng trong lúc người dùng vừa bấm nút, nếu không trình duyệt từ chối hỏi quyền */
async function allowed(ask){await ready;if(!dir)return false;const o={mode:'readwrite'};
  try{if(await dir.queryPermission(o)==='granted')return true;return ask?await dir.requestPermission(o)==='granted':false}catch(e){return false}}
async function pick(){dir=await showDirectoryPicker({id:'onjava',mode:'readwrite'});try{await put('dir',dir)}catch(e){}return dir.name}
async function write(sid,name,data){const d=await dir.getDirectoryHandle(sid,{create:true}),h=await d.getFileHandle(name,{create:true}),w=await h.createWritable();
  try{await w.write(data);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}}
const writeRoot=async(name,data)=>{const w=await(await dir.getFileHandle(name,{create:true})).createWritable();try{await w.write(data);await w.close()}catch(e){try{await w.abort()}catch(_){}throw e}};
const readRoot=async name=>(await dir.getFileHandle(name)).getFile();
const read=async(sid,name)=>(await(await dir.getDirectoryHandle(sid)).getFileHandle(name)).getFile();
return {put,get,del,ready,can,allowed,pick,write,read,writeRoot,readRoot,get name(){return dir?.name||''}};
})();
