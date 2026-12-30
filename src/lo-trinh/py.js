// Chạy Python trong trình duyệt (Pyodide). Nằm ở luồng riêng để lặp vô hạn cũng không treo trang; hoc.js tắt luồng khi quá giờ.
const G = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
const CHAY = `
import io, json, os, sys, traceback
from contextlib import redirect_stdout
def _chay(goi):
    d = json.loads(goi); loi = None; ra = io.StringIO(); g = {"__name__": "__main__"}
    for ten, nd in d["file"].items():
        with open(ten, "w", encoding="utf-8") as f: f.write(nd)
    def dong(e):
        if isinstance(e, SyntaxError): return e.lineno
        n = [t.lineno for t in traceback.extract_tb(e.__traceback__) if t.filename == "bai.py"]
        return n[-1] if n else None
    with redirect_stdout(ra):
        try: exec(compile(d["code"], "bai.py", "exec"), g)
        except SystemExit: pass
        except BaseException as e: loi = {"loai": type(e).__name__, "chu": str(e), "dong": dong(e)}
    dat = None; chu = ""
    if d["kiem"] and not loi:
        g["_ra"] = ra.getvalue(); g["_code"] = d["code"]
        try:
            with redirect_stdout(io.StringIO()): exec(d["kiem"], g)
            dat = True
        except AssertionError as e: dat = False; chu = str(e)
        except NameError as e: dat = False; chu = "Chưa thấy " + str(e).split("'")[1] + ". Kiểm tra lại tên bạn đặt."
        except Exception as e: dat = False; chu = "Kết quả chưa đúng kiểu cần: " + str(e)
    return json.dumps({"ra": ra.getvalue()[:8000], "loi": loi, "dat": dat, "chu": chu})
`;
const san = import(G + "pyodide.mjs").then(m => m.loadPyodide({ indexURL: G })).then(py => { py.runPython(CHAY); postMessage({ san: true }); return py; });
san.catch(e => postMessage({ hong: String(e && e.message || e) }));
onmessage = async e => { const py = await san.catch(() => 0); if (!py) return; const f = py.globals.get("_chay"); postMessage({ id: e.data.id, ...JSON.parse(f(JSON.stringify(e.data))) }); f.destroy(); };
