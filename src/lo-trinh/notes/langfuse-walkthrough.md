---
title: "Demo Langfuse"
channel: "Langfuse"
source: https://www.youtube.com/watch?v=THfB4p2xCFY
length: "14:56"
published: 2026-09-18
saved: 2026-12-30
---

# Demo Langfuse

Ghi chú từ video demo của Marc, đồng sáng lập Langfuse.

## Tóm tắt

Làm demo agent thì dễ, chạy ổn định mới khó. Langfuse ghi lại từng bước agent chạy, giúp tìm lượt có vấn đề, biến lỗi thật thành bộ kiểm thử, rồi so phiên bản mới với bản cũ. Không cần cài hết ngay, hãy bắt đầu bằng trace.

## Vòng lặp cải tiến ([11:14](https://youtu.be/THfB4p2xCFY?t=674))

```text
sửa agent -> thử trên dataset -> phát hành -> xem trace -> cảnh báo -> sửa tiếp
```

## Ý chính

### 1. Trace ([1:09](https://youtu.be/THfB4p2xCFY?t=69))

- Thấy câu hỏi, đoạn tài liệu tìm được, tool đã gọi, câu trả lời, kèm token, chi phí và thời gian từng bước.
- Trả lời sai có nhiều nguyên nhân: tìm sai tài liệu, không tìm, hoặc tìm đúng mà model hiểu sai. Trace cho biết sai ở đâu ([2:10](https://youtu.be/THfB4p2xCFY?t=130)).
- Dùng chuẩn OpenTelemetry nên gửi được dữ liệu từ nhiều ngôn ngữ. Có SDK riêng cho Python và TypeScript ([3:14](https://youtu.be/THfB4p2xCFY?t=194)).

### 2. Tìm lượt đáng xem ([4:18](https://youtu.be/THfB4p2xCFY?t=258))

- Chấm tự động bằng code hoặc LLM. Ví dụ trong video: người dùng phản bác, hỏi ngoài phạm vi, hoặc than phiền thì đánh dấu.
- Người đọc lại các lượt bị đánh dấu, cộng thêm một ít lượt ngẫu nhiên ([6:25](https://youtu.be/THfB4p2xCFY?t=385)).

### 3. Dashboard và cảnh báo ([7:11](https://youtu.be/THfB4p2xCFY?t=431))

- Đặt ngưỡng cho chi phí, độ trễ hoặc phản hồi xấu, gửi về Slack hoặc webhook.

### 4. Dataset và thử nghiệm ([7:56](https://youtu.be/THfB4p2xCFY?t=476))

- Dataset là danh sách đầu vào kèm kết quả mong đợi, lấy từ các lỗi thật.
- Chạy trong CI để mỗi thay đổi được so với bản cũ ([8:59](https://youtu.be/THfB4p2xCFY?t=539)).

### 5. Quản lý prompt ([10:05](https://youtu.be/THfB4p2xCFY?t=605))

- Prompt có phiên bản, đổi nhãn là dùng bản mới mà không cần triển khai lại app. Mỗi trace ghi rõ dùng bản prompt nào.

### 6. Tự chạy ([12:37](https://youtu.be/THfB4p2xCFY?t=757))

- Chạy trên máy bằng Docker Compose, hoặc dùng bản cloud có gói miễn phí.

## Thứ tự nên làm

1. Gắn trace cho agent hóa đơn.
2. Đọc lượt sai, ghi chú.
3. Thêm một hai bộ chấm.
4. Tạo dataset từ lỗi thật và chạy trong CI.

## Cẩn thận

- Đây là video của chính hãng nên chỉ nói điểm mạnh.
- Trace chứa nội dung người dùng. Hóa đơn phải che thông tin trước khi gửi, hoặc tự chạy trên máy mình.
- Bạn dùng Java: đi theo hướng OpenTelemetry thay vì SDK.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Observability | Khả năng nhìn thấy bên trong hệ thống |
| Annotation queue | Hàng đợi cho người đọc và chấm |
| Golden dataset | Bộ mẫu chuẩn |
| Regression | Sửa chỗ này làm hỏng chỗ khác |
