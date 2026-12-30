/* Lịch sử thi thử: lưu bài đã nộp, tạo prompt chấm, đọc kết quả AI trả về, tìm câu cần ôn lại */
const HIS=(()=>{
const KEY='onjava-thu',PASS=7;
let D={A:[],S:{},cur:null};
try{D={...D,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));window.SYNC?.touch();return true}catch(e){return false}};
const two=n=>String(n).padStart(2,'0');
const newSid=()=>{const d=new Date();let s=`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; /* có giây để hai máy không trùng mã */
  while(D.S[s])s+='b';D.S[s]={at:Date.now()};return s};
const of=sid=>D.A.filter(a=>a.s===sid);
/* bài nộp mới nhất của từng câu */
const last=()=>{const m=new Map();D.A.forEach(a=>m.set(a.q,a));return m};
/* sai: AI chấm dưới 7; chưa có điểm AI thì dựa vào mức tự chấm */
const bad=a=>a.ai?a.ai.diem<PASS:a.self===1||a.self===2;
const due=()=>[...last().values()].filter(a=>bad(a)&&APP.byId[a.q]).sort((x,y)=>(x.ai?x.ai.diem:x.self*2)-(y.ai?y.ai.diem:y.self*2));
const label=a=>a.ai?`${a.ai.diem}/10`:['','Không biết','Ấp úng','Tốt'][a.self]||'Chưa chấm';
const raw=s=>s.replace(/`/g,'').replace(/ ¶ /g,'\n');
const time=s=>`${Math.floor(s/60)}:${two(s%60)}`;
const day=t=>{const d=new Date(t);return `${two(d.getDate())}/${two(d.getMonth()+1)} ${two(d.getHours())}:${two(d.getMinutes())}`};

/* tên bài thi: số thứ tự theo thời gian và giờ thi */
const title=sid=>`Bài ${Object.keys(D.S).filter(s=>of(s).length).sort((a,b)=>D.S[a].at-D.S[b].at||(a<b?-1:1)).indexOf(sid)+1} · ${day(D.S[sid].at)}`;

const prompt=l=>`Bạn là Senior Java Backend, đang phỏng vấn ứng viên Java Middle (2-4 năm kinh nghiệm) ở Việt Nam. Hãy chấm ${l.length} câu trả lời dưới đây.

CÁCH CHẤM
- Điểm 0-10: 0-4 là sai hoặc không trả lời được; 5-6 là đúng một phần, còn thiếu ý quan trọng; 7-8 là đạt mức Middle; 9-10 là rất tốt, có ví dụ thực tế.
- Ưu tiên đúng kỹ thuật, sau đó tới đủ ý, rồi tới cách trình bày.
- "Đáp án tham khảo" chỉ để đối chiếu. Ý đúng khác đáp án vẫn được tính điểm. Nếu đáp án tham khảo sai thì nói rõ trong nhan_xet.
- Câu trả lời có thể do máy chuyển từ giọng nói, nên từ tiếng Anh có thể sai chính tả. Hãy đoán theo nghĩa, không trừ điểm vì lỗi này.
- Nhận xét thẳng, cụ thể, dùng tiếng Việt dễ hiểu. Không khen chung chung.

ĐẦU RA
Chỉ trả về đúng một khối JSON theo mẫu, không viết gì thêm bên ngoài. Giữ nguyên "ma" của từng câu. Trong nội dung chữ không dùng dấu ngoặc kép.
\`\`\`json
{
  "cham": [
    {
      "ma": "mã của câu",
      "diem": 6,
      "nhan_xet": "1-2 câu nhận xét chung",
      "dung": ["ý đã nói đúng"],
      "thieu": ["ý quan trọng còn thiếu"],
      "sai": ["ý nói sai, và đúng ra là gì"],
      "can_lam": ["việc cụ thể cần ôn hoặc luyện"],
      "tra_loi_mau": "câu trả lời mẫu 3-5 câu, giọng nói tự nhiên",
      "hoi_xoay": "một câu hỏi tiếp mà người phỏng vấn dễ hỏi"
    }
  ],
  "tong_ket": "2-3 câu đánh giá chung",
  "viec_can_lam": ["tối đa 3 việc nên làm trước"]
}
\`\`\`

BÀI LÀM
${l.map((a,i)=>{const q=APP.byId[a.q];return `=== Câu ${i+1} ===
ma: ${a.id}
Chủ đề: ${APP.names[q.k]}
Câu hỏi: ${raw(q.q)}
Thời gian trả lời: ${time(a.sec)}
Câu trả lời của tôi: ${a.text.trim()||(a.audio?'(chỉ có file ghi âm, chưa có bản chữ)':'(không trả lời được)')}
Đáp án tham khảo: ${raw(q.a)}`}).join('\n\n')}`;

const arr=v=>(Array.isArray(v)?v:v?[v]:[]).map(String).map(s=>s.trim()).filter(Boolean);
/* đọc khối JSON, kể cả khi AI viết thêm chữ xung quanh */
function parse(t){
  const cut=(o,c)=>{const i=t.indexOf(o),j=t.lastIndexOf(c);return i>=0&&j>i?t.slice(i,j+1):''};
  const fence=(t.match(/```(?:json)?\s*([\s\S]*?)```/i)||[])[1];
  for(const x of [fence,cut('{','}'),cut('[',']'),t]){if(!x)continue;
    for(const y of [x,x.replace(/[“”]/g,'"').replace(/,\s*([}\]])/g,'$1')])
      try{const o=JSON.parse(y);const l=Array.isArray(o)?o:o.cham||(o.ma?[o]:null);if(Array.isArray(l))return {l,tong:Array.isArray(o)?'':String(o.tong_ket||''),viec:Array.isArray(o)?[]:arr(o.viec_can_lam)}}catch(e){}}
  return null;
}
/* lưu kết quả chấm; trả về số câu đã lưu và lý do các câu bị bỏ */
function grade(t,sid){
  const p=parse(t);if(!p)return {err:'Không đọc được kết quả. Hãy copy trọn khối JSON mà AI trả về, từ dấu { đầu tiên tới dấu } cuối cùng.'};
  const ok=[],skip=[],sids=new Set();let other='';
  p.l.forEach((x,i)=>{
    const a=D.A.find(a=>a.id===String(x?.ma??'').trim()),d=typeof x?.diem==='number'?x.diem:parseFloat(String(x?.diem??'').replace(',','.'));
    if(!a)return skip.push(`Mục ${i+1}: không tìm thấy mã "${x?.ma??''}"`);
    if(a.s!==sid){other=a.s;return skip.push(`Mục ${i+1}: thuộc ${title(a.s)}, không phải bài này`)}
    if(!(d>=0&&d<=10))return skip.push(`Mục ${i+1}: điểm không hợp lệ`);
    a.ai={diem:Math.round(d*10)/10,nx:String(x.nhan_xet||''),dung:arr(x.dung),thieu:arr(x.thieu),sai:arr(x.sai),lam:arr(x.can_lam),mau:String(x.tra_loi_mau||''),xoay:String(x.hoi_xoay||''),t:Date.now()};a.u=Date.now();
    ok.push(a);sids.add(a.s)});
  if(sids.size===1&&(p.tong||p.viec.length))Object.assign(D.S[[...sids][0]],{tong:p.tong,viec:p.viec});
  const kept=!ok.length||save(),m=last();
  ok.forEach(a=>{if(m.get(a.q)===a)APP.setRate(a.q,a.ai.diem<5?1:a.ai.diem<PASS?2:3,true)});
  return {ok,skip,kept,other:other&&title(other)};
}
const avg=l=>{const g=l.filter(a=>a.ai);return g.length?Math.round(g.reduce((s,a)=>s+a.ai.diem,0)/g.length*10)/10:null};
/* nội dung ket-qua.md của một lượt */
const report=sid=>{const l=of(sid),s=D.S[sid],li=(t,x)=>x.length?`- ${t}:\n${x.map(i=>`  - ${i}`).join('\n')}\n`:'';
  return `# Phỏng vấn thử ${day(s.at)}\n\nSố câu: ${l.length}${avg(l)===null?'':`, điểm trung bình: ${avg(l)}/10`}\n${s.tong?`\n${s.tong}\n`:''}${s.viec?.length?'\n'+li('Việc nên làm trước',s.viec):''}\n`+
  l.map((a,i)=>{const q=APP.byId[a.q];return `## ${i+1}. ${raw(q?.q||a.q)}\n\n- Mã: ${a.id}\n- Thời gian: ${time(a.sec)}\n- File ghi âm: ${a.audio||'không có'}\n- Tự chấm: ${['chưa chấm','Không biết','Ấp úng','Tốt'][a.self||0]}\n\n**Câu trả lời:** ${a.text.trim()||'(không có bản chữ)'}\n\n**Đáp án tham khảo:** ${raw(q?.a||'')}\n`+
    (a.ai?`\n**AI chấm: ${a.ai.diem}/10.** ${a.ai.nx}\n\n${li('Đúng',a.ai.dung)}${li('Thiếu',a.ai.thieu)}${li('Sai',a.ai.sai)}${li('Cần làm',a.ai.lam)}`:'')}).join('\n')};
const drop=sid=>{D.A=D.A.filter(a=>a.s!==sid);delete D.S[sid];(D.del=D.del||[]).push(sid);save()};
return {D,save,newSid,of,last,bad,due,label,prompt,grade,avg,report,drop,time,day,title,PASS,two};
})();
