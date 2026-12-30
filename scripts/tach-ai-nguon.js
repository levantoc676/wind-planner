/* Chạy trong worker: tách tiếng thành giọng nói, nhạc, hiệu ứng. Mô hình tải từ Hugging Face, trình duyệt giữ lại cho lần sau. */
import separate from "@audio/neural-separate";
onmessage = async ({ data: { kenh, moHinh } }) => {
  try {
    const { stems } = await separate(kenh, {
      sampleRate: 44100, model: moHinh, wasmPaths: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/",
      progress: p => postMessage({ phan: p.chunk, tong: p.totalChunks }),
    });
    const ra = { sfx: stems.effects, nhac: stems.music, noi: stems.dialogue };
    postMessage({ ra }, [...new Set(Object.values(ra).flat().map(x => x.buffer))]);
  } catch (e) { postMessage({ loi: String(e?.message || e) }); }
};
