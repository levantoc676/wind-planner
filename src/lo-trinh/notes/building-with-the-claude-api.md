---
title: "Building with the Claude API"
channel: "Claude Academy"
source: https://academy.claude.com/courses/building-with-the-claude-api
length: "67 bài, khoảng 9 giờ"
saved: 2026-12-30
---

# Building with the Claude API

Ghi chú và bản đồ học cho khoá API dài nhất, 9 phần.

> Đã đọc: danh sách đầy đủ 67 bài và mục tiêu khoá. Chưa xem video. Phần giải thích là viết thêm.

> **Nên biết trước:** trang khoá có thông báo *sắp ngừng* và gợi ý 4 khoá thay thế. Không thấy ghi ngày. Nếu bắt đầu từ bây giờ, học bốn khoá mới bên dưới, dùng khoá này để tra phần còn thiếu.

## Học khoá nào thay

```sosanh
Phần trong khoá cũ | Khoá mới thay thế
Gọi API, agent | Claude Platform 101 (1,5 giờ)
Tool use | Tool use with the Messages API (1,5 giờ)
Đánh giá prompt | Introduction to evals (1 giờ)
RAG, cache, file | Give Claude the right context (2 giờ)
```

Tổng khoảng 6 giờ thay vì 9. Phần **Prompt engineering** của khoá cũ không có khoá thay riêng, nên vẫn đáng xem.

## Bản đồ 9 phần

| Phần | Nội dung chính | Học tuần nào |
|---|---|---|
| 1. Truy cập API | Key, request, hội thoại nhiều lượt, system prompt, temperature, streaming, dữ liệu có cấu trúc | **2** |
| 2. Đánh giá prompt | Tạo bộ test, chạy, chấm bằng code và bằng model | 2 và 18 |
| 3. Viết prompt | Rõ ràng, cụ thể, thẻ XML, ví dụ mẫu | **2** |
| 4. Tool use | Schema, gửi kết quả, nhiều lượt, nhiều công cụ | 7 |
| 5. RAG | Cắt đoạn, embedding, BM25, nhiều chỉ mục | 10–12 |
| 6. Tính năng | Suy nghĩ sâu, ảnh, PDF, trích nguồn, cache | 3 và 12 |
| 7. MCP | Server, client, tools, resources, prompts | 8 |
| 8. Claude Code | Cài đặt, thêm MCP | 4 |
| 9. Agent và workflow | Song song, nối chuỗi, định tuyến | 7 |

## Phần 1: ba điều dễ sai

```the
🧵 | Hội thoại nhiều lượt | API không nhớ, bạn gửi lại cả lịch sử
🌡️ | Temperature | Thấp thì ổn định, cao thì đa dạng. Trích dữ liệu thì để thấp
🚿 | Streaming | Chữ hiện dần. Người dùng thấy nhanh hơn dù tổng thời gian như cũ
```

## Phần 2 và 3: viết prompt như viết code

```luong
✍️ | Bản đầu | Viết đơn giản
🧪 | Bộ test | 10–20 đầu vào
📊 | Chấm | Code hoặc model
🔧 | Sửa một chỗ | Rồi chấm lại
```

Bốn kỹ thuật của khoá, xem trên cùng một ví dụ:

```sosanh
= Từ prompt yếu tới prompt chắc
Trước | Sau
"Tóm tắt hoá đơn này" | "Trích số hoá đơn, ngày, tổng tiền"
Không nói định dạng | "Trả về JSON với 3 khoá: so, ngay, tong"
Dán dữ liệu lẫn vào câu lệnh | Đặt trong `<hoa_don>…</hoa_don>`
Không có ví dụ | Kèm 2 ví dụ, có 1 hoá đơn thiếu ngày
```

- **Rõ và trực tiếp:** bắt đầu bằng động từ, nói kết quả cần.
- **Cụ thể:** độ dài, định dạng, việc phải làm khi thiếu dữ liệu.
- **Thẻ XML:** ngăn model nhầm dữ liệu với mệnh lệnh.
- **Ví dụ mẫu:** nhất là các trường hợp lạ.

## Phần 9: ba kiểu workflow

```the
🔀 | Song song | Một việc chia ba phần làm cùng lúc
🔗 | Nối chuỗi | Bước sau dùng kết quả bước trước
🚦 | Định tuyến | Xem loại câu hỏi rồi gửi đúng chỗ
```

Biết trước các bước thì dùng workflow. Không biết trước mới dùng agent.

## Áp dụng cho tool đọc hoá đơn

1. Phần 1: gửi ảnh hoá đơn, nhận JSON.
2. Phần 3: thêm thẻ và 2 ví dụ mẫu.
3. Phần 2: chấm 20 hoá đơn mẫu bằng code, so từng trường.
4. Phần 6: thử gửi PDF, bật trích nguồn.

## Tự kiểm tra

1. Khi nào chấm bằng code, khi nào chấm bằng model?
2. Vì sao phải tách dữ liệu bằng thẻ?
3. Bài toán của bạn là workflow hay agent?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Streaming | Nhận câu trả lời từng mẩu ngay khi có |
| Embedding | Dãy số thể hiện nghĩa của đoạn chữ |
| BM25 | Cách tìm theo từ khoá, chấm điểm theo độ hiếm của từ |
| Prompt caching | Nhớ phần đầu prompt để lần sau rẻ và nhanh hơn |
