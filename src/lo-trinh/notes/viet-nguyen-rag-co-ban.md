---
title: "RAG cơ bản trong 20 phút"
channel: "Việt Nguyễn AI"
source: https://www.youtube.com/watch?v=NQOYXmZxqvI
length: "25:19"
published: 2026-03-03
saved: 2026-12-30
---

# RAG cơ bản trong 20 phút

Ghi chú từ video tiếng Việt của Việt Nguyễn AI. Nên xem đầu tiên trong chặng RAG.

## Tóm tắt

Model không biết tài liệu nội bộ của bạn, và khi không biết nó có thể bịa. RAG giải quyết bằng cách tìm đoạn tài liệu liên quan trước, rồi đưa đoạn đó cho model trả lời. Việc chuẩn bị gồm chia nhỏ, đổi thành vector và lưu lại.

## Vì sao cần RAG

- Model có mốc dừng kiến thức, không biết việc xảy ra sau đó ([1:07](https://youtu.be/NQOYXmZxqvI?t=67)).
- Hợp đồng, hồ sơ nội bộ không có trên mạng nên model không thể biết ([3:15](https://youtu.be/NQOYXmZxqvI?t=195)).
- Đính kèm file mỗi lần hỏi thì bất tiện, và số file bị giới hạn ([4:21](https://youtu.be/NQOYXmZxqvI?t=261)).

## Luồng chạy

```text
CHUẨN BỊ (một lần)
tài liệu -> chia đoạn -> embedding -> vector database

KHI CÓ CÂU HỎI
câu hỏi -> embedding -> tìm đoạn gần nhất
        -> ghép câu hỏi và đoạn vào prompt -> model trả lời
```

## Ý chính

### 1. Chia đoạn ([10:38](https://youtu.be/NQOYXmZxqvI?t=638))

- Theo số token, theo câu hoặc theo đoạn văn: dễ làm nhưng có thể cắt ngang ý.
- Theo ngữ nghĩa: sang ý mới thì sang đoạn mới ([12:49](https://youtu.be/NQOYXmZxqvI?t=769)).

### 2. Embedding ([14:53](https://youtu.be/NQOYXmZxqvI?t=893))

- Biến đoạn văn thành dãy số để máy so sánh được ý nghĩa.

| | Gọi qua API | Tự chạy |
|---|---|---|
| Ưu | Dễ dùng, chất lượng thường cao | Dữ liệu không ra ngoài, chạy không cần mạng |
| Nhược | Phải gửi dữ liệu cho bên thứ ba | Cần GPU, tự lo hạ tầng |

### 3. Vector database ([17:58](https://youtu.be/NQOYXmZxqvI?t=1078))

- Nơi lưu và tìm vector nhanh. Bản miễn phí đủ cho dự án nhỏ.

### 4. Tìm và trả lời ([19:01](https://youtu.be/NQOYXmZxqvI?t=1141))

- Câu hỏi phải dùng **đúng model embedding** đã dùng cho tài liệu.
- Độ giống nhau thường đo bằng cosine: góc giữa hai vector càng nhỏ càng giống ([20:05](https://youtu.be/NQOYXmZxqvI?t=1205)).
- Các đoạn tìm được đưa vào prompt làm ngữ cảnh ([21:09](https://youtu.be/NQOYXmZxqvI?t=1269)).

## Cẩn thận

- Từ [22:09](https://youtu.be/NQOYXmZxqvI?t=1329) đến hết là giới thiệu khóa học, có thể dừng ở đó.
- Video chỉ nói tổng quan, chưa có code. RAG giảm việc bịa chứ không xóa hẳn.
- Phụ đề tự động nghe "RAG" thành "drag" hoặc "grap", "chunk" thành "trang".

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Chunking | Chia tài liệu thành đoạn nhỏ |
| Knowledge base | Kho tài liệu của bạn |
| Embedding | Dãy số biểu diễn ý nghĩa |
| Cosine similarity | Cách đo hai vector giống nhau |
| Hallucination | Model trả lời sai mà nghe như thật |
