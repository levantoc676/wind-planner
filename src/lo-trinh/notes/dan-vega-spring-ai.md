---
title: "Spring AI cho lập trình viên Java"
channel: "Dan Vega"
source: https://www.youtube.com/watch?v=FzLABAppJfM
length: "5:37:39"
published: 2025-06-26
saved: 2026-12-30
---

# Spring AI cho lập trình viên Java

Ghi chú từ khóa "AI for Java Developers: Getting Started with Spring AI". Khóa này sát nền Spring Boot của bạn nhất.

## Tóm tắt

Spring AI giúp gọi model bằng cách quen thuộc: starter, cấu hình trong properties, inject bean. Học theo thứ tự: chat, prompt, kết quả có cấu trúc, trí nhớ, RAG, tool, MCP, rồi giám sát và kiểm thử. Bạn không cần học hết trong một lần.

## Nên xem đoạn nào

| Đoạn | Nội dung | Gợi ý |
|---|---|---|
| [0:00](https://youtu.be/FzLABAppJfM?t=0) | Giới thiệu, lịch sử AI | Bỏ qua được |
| [33:51](https://youtu.be/FzLABAppJfM?t=2031) | Viết prompt | Lướt nếu đã học chặng 1 |
| [1:01:02](https://youtu.be/FzLABAppJfM?t=3662) | Chọn model, tạo dự án, ChatClient | **Xem kỹ** |
| [1:36:54](https://youtu.be/FzLABAppJfM?t=5814) | Prompt template, system message | Xem |
| [1:51:37](https://youtu.be/FzLABAppJfM?t=6697) | Structured output | **Xem kỹ** |
| [2:02:23](https://youtu.be/FzLABAppJfM?t=7343) | Ảnh, âm thanh | Chỉ xem phần đọc ảnh |
| [2:24:18](https://youtu.be/FzLABAppJfM?t=8658) | Chat memory | Xem |
| [2:34:54](https://youtu.be/FzLABAppJfM?t=9294) | Đưa dữ liệu vào prompt, RAG | **Xem kỹ** |
| [3:13:04](https://youtu.be/FzLABAppJfM?t=11584) | Tool calling | **Xem kỹ** |
| [3:32:04](https://youtu.be/FzLABAppJfM?t=12724) | MCP server bằng Java | **Xem kỹ** |
| [4:22:17](https://youtu.be/FzLABAppJfM?t=15737) | Chạy model mã nguồn mở | Lướt |
| [4:45:33](https://youtu.be/FzLABAppJfM?t=17133) | Giám sát | Xem ở chặng 6 |
| [5:06:53](https://youtu.be/FzLABAppJfM?t=18413) | Kiểm thử câu trả lời | Xem ở chặng 6 |

## Ý chính

### 1. ChatClient ([1:17:46](https://youtu.be/FzLABAppJfM?t=4666))

- Inject `ChatClient.Builder` rồi build. Gọi theo chuỗi: prompt, call, lấy content.
- Dùng nhiều nhà cung cấp cùng lúc thì tắt cấu hình tự động và tự khai báo từng bean ([1:28:21](https://youtu.be/FzLABAppJfM?t=5301)).

### 2. System message để giới hạn việc ([1:43:16](https://youtu.be/FzLABAppJfM?t=6196))

- Ví dụ chatbot ngân hàng chỉ trả lời chuyện ngân hàng. Đây là hướng dẫn, chưa phải lớp bảo mật.

### 3. Structured output ([1:51:37](https://youtu.be/FzLABAppJfM?t=6697))

- Nhận thẳng một record Java. Spring AI tạo schema từ class và gửi kèm.

### 4. Ba cách cho model thêm kiến thức

| Cách | Khi nào dùng |
|---|---|
| Nhét thẳng vào prompt [2:41:26](https://youtu.be/FzLABAppJfM?t=9686) | Dữ liệu ít, ít thay đổi |
| RAG [2:46:44](https://youtu.be/FzLABAppJfM?t=10004) | Tài liệu dài, chỉ cần vài đoạn |
| Tool [3:13:04](https://youtu.be/FzLABAppJfM?t=11584) | Dữ liệu mới, hoặc cần thực hiện hành động |

### 5. Tool calling ([3:14:06](https://youtu.be/FzLABAppJfM?t=11646))

- Model chỉ **xin** gọi tool, ứng dụng của bạn mới chạy. Model không chạm trực tiếp vào API, và đây là điểm quan trọng về bảo mật.
- Hai loại tool: lấy thông tin và thực hiện hành động.

### 6. Khi nào viết MCP server ([3:40:29](https://youtu.be/FzLABAppJfM?t=13229))

- Tool chỉ app mình dùng thì để trong app. Nhóm khác cũng cần thì tách thành MCP server.
- Demo làm server dữ liệu hội nghị Spring I/O, thử bằng Inspector rồi nối với Claude.

### 7. Kiểm thử ([5:06:53](https://youtu.be/FzLABAppJfM?t=18413))

- Phần chắc chắn thì viết test thường. Phần câu chữ thì dùng evaluator, tức là một model khác chấm độ liên quan và độ đúng.

## Cẩn thận

- Khóa dùng Spring AI 1.0 và Spring Boot 3.5, giữa năm 2025. Kiểm tra tên starter và API theo phiên bản bạn đang dùng.
- Vector store lưu ra file trong demo chỉ hợp để thử. Dự án thật dùng pgvector.
- MCP từ xa trong khóa dùng SSE. Xem tài liệu hiện tại để chọn cách kết nối.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Advisor | Lớp chen vào trước và sau lời gọi model |
| Prompt stuffing | Nhét thẳng dữ liệu vào prompt |
| Evaluator | Bộ chấm câu trả lời |
| Blocking call | Chờ đủ câu trả lời mới chạy tiếp |
