/* Copy vào clipboard, dùng chung */
const COPY_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><g class="i-copy"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V6a2 2 0 0 1 2-2h9v1"/></g><path class="i-ok" d="M5 12.5l4.5 4.5L19 7"/></svg>';
async function toClipboard(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  /* dự phòng khi trình duyệt chặn Clipboard API */
  const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;opacity:0';
  const back=document.activeElement;document.body.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  a.remove();back?.focus({preventScroll:true});return ok;
}
let toastTimer;
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('on'),1500+t.length*35)}
async function copyText(btn,text,msg){
  const ok=await toClipboard(text);toast(ok?msg:'Không copy được, hãy bôi đen để copy');
  if(ok){btn.classList.add('ok');setTimeout(()=>btn.classList.remove('ok'),1500)}
}
