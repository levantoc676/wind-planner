// Tô màu code Python và Java trong bài học: TO_MAU(code, "py" | "java") trả về HTML đã thoát ký tự.
window.TO_MAU = (() => {
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TU = {
    py: "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self",
    java: "public private protected static final void int double boolean long char class record interface new return if else for while try catch finally throw throws import package this null true false var"
  };
  const R = String.raw, CHU = R`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`, DAU = R`(?<![\p{L}\p{N}_])`;
  const DAU_BAI = { py: R`(#[^\n]*)|(${DAU}(?:[rfb]{1,2}(?=["']))?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|${CHU}))`, java: R`(\/\/[^\n]*)|(${CHU})` };
  const LOP = ["ct", "ch", "so", "tk", "ha"], MAU = {}; // chú thích, chuỗi, số, từ khóa, tên hàm
  for (const k in TU) MAU[k] = new RegExp(DAU_BAI[k] + R`|(${DAU}\d[\d_.]*)|(@[\w.]+|${DAU}(?:${TU[k].replace(/ /g, "|")})(?![\p{L}\p{N}_]))|([\p{L}_][\p{L}\p{N}_]*(?=\())|[\p{L}_][\p{L}\p{N}_]*`, "gu");
  return (code, k = "py") => {
    let h = "", i = 0;
    for (const m of code.matchAll(MAU[k])) { const l = LOP[m.slice(1).findIndex(x => x != null)]; h += esc(code.slice(i, m.index)) + (l ? `<span class="m-${l}">${esc(m[0])}</span>` : esc(m[0])); i = m.index + m[0].length; }
    return h + esc(code.slice(i));
  };
})();
