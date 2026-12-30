/* Cắt một đoạn video thành MP4 ngay trong trình duyệt (mediabunny + WebCodecs). Hình lấy từ file gốc, tiếng lấy từ âm thanh đưa vào nên dùng được bản đã bỏ nhạc nền. */
import { Input, Output, ALL_FORMATS, BlobSource, BufferTarget, Mp4OutputFormat, VideoSampleSink, VideoSampleSource, AudioBufferSource, QUALITY_VERY_HIGH, canEncodeAudio, getFirstEncodableVideoCodec } from "mediabunny";

export async function catVideo({ blob, a, b, kenh, rate }) {
  if (!(await canEncodeAudio("aac", { numberOfChannels: kenh.length, sampleRate: rate }))) (await import("@mediabunny/aac-encoder")).registerAacEncoder();
  const vao = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
  try {
    const hinh = await vao.getPrimaryVideoTrack();
    if (!hinh || !(await hinh.canDecode())) throw Error("khong-doc-duoc-hinh");
    const rong = await (hinh.getDisplayWidth?.() ?? hinh.displayWidth), cao = await (hinh.getDisplayHeight?.() ?? hinh.displayHeight);
    const codec = await getFirstEncodableVideoCodec(["avc", "vp9", "av1"], { width: rong, height: cao });
    if (!codec) throw Error("khong-tao-duoc-video");
    const ra = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
    const vs = new VideoSampleSource({ codec, quality: QUALITY_VERY_HIGH, sizeChangeBehavior: "fill", transform: { width: rong & ~1, height: cao & ~1 } });
    const as = new AudioBufferSource({ codec: "aac", bitrate: 256000 });
    ra.addVideoTrack(vs); ra.addAudioTrack(as);
    await ra.start();
    const am = new AudioBuffer({ numberOfChannels: kenh.length, length: kenh[0].length, sampleRate: rate });
    kenh.forEach((k, i) => am.copyToChannel(k, i));
    const xongTieng = as.add(am).then(() => as.close());
    for await (const s of new VideoSampleSink(hinh).samples(a, b)) {
      const t = Math.max(0, s.timestamp - a), het = Math.min(b, s.timestamp + s.duration) - a;
      s.setTimestamp(t); s.setDuration(Math.max(.001, het - t));
      await vs.add(s); s.close();
    }
    vs.close(); await xongTieng; await ra.finalize();
    return new Blob([ra.target.buffer], { type: "video/mp4" });
  } finally { vao.dispose?.(); }
}
