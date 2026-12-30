```luong
= Hỏi AI ngay trong khung chat
📱 | Bạn gửi | Câu hỏi, link hoặc ảnh lỗi
🧩 | Bot ghép prompt | Mỗi lệnh một prompt viết sẵn
🧠 | Claude trả lời | Qua API
💬 | Bot gửi lại | Ngắn, dễ đọc trên điện thoại
```

## Vấn đề

Muốn hỏi nhanh nhưng lần nào cũng phải gõ lại "hãy tóm tắt bằng tiếng Việt, ngắn gọn…". Bot giữ sẵn các prompt đó, chỉ cần gõ một lệnh.

```chat
= Dán log lỗi, nhận lời giải thích
> /giaithich `NullPointerException at OrderService.java:42`
< **Nguyên nhân:** biến ở dòng 42 đang là null. // **Hay gặp khi:** không tìm thấy đơn hàng mà vẫn gọi `order.getTotal()`. // **Sửa:** dùng `orElseThrow()` khi lấy từ repository.
[🔁 Giải thích kỹ hơn] [💾 Lưu vào Wind]
```

## Các lệnh có sẵn prompt

| Lệnh | Làm gì | Prompt viết sẵn |
|---|---|---|
| `/tomtat` | Tóm tắt bài dán vào | "Tóm tắt 5 ý, tiếng Việt, ý nào không chắc thì nói rõ" |
| `/dich` | Dịch Anh – Việt | "Dịch tự nhiên, giữ nguyên thuật ngữ kỹ thuật" |
| `/giaithich` | Giải thích log lỗi | "Nêu nguyên nhân, cách kiểm tra, cách sửa" |
| `/viet` | Soạn tin nhắn, email | "Viết lịch sự, ngắn, đúng giọng của tôi" |
| Gửi ảnh | Đọc ảnh chụp lỗi | "Đọc lỗi trong ảnh rồi làm như `/giaithich`" |

Mỗi prompt là một file riêng. Sửa file, thử lại, so kết quả: vừa có công cụ dùng, vừa **luyện prompting**.

## Gọi Claude API

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-haiku-5-5",
    "max_tokens": 800,
    "system": "Giải thích lỗi cho lập trình viên Java. Trả lời tiếng Việt, tối đa 120 từ.",
    "messages": [{"role": "user", "content": "NullPointerException at OrderService.java:42"}]
  }'
```

Lệnh ngắn thì dùng model nhỏ cho rẻ. Tên model và giá xem ở [tài liệu Claude](https://docs.claude.com).

## Giữ chi phí trong tầm tay

```the
🔢 | Giới hạn lượt | Ví dụ 30 lượt mỗi ngày, hết thì bot báo
✂️ | Giới hạn độ dài | Đặt `max_tokens` cho từng lệnh
🔒 | Chỉ mình dùng | Bỏ qua mọi chat_id khác
💰 | Đặt hạn mức chi | Trong trang quản lý API
```

## Lưu ý

- Gói Claude Pro và Claude API tính tiền **riêng**.
- `/tomtat <link>` không đọc được trang cần đăng nhập như Facebook. Với trang đó thì dán nội dung vào.
- Không dán mật khẩu, khoá API hay code nội bộ của công ty.

## Xong khi

- [ ] 4 lệnh chạy đúng, có giới hạn lượt mỗi ngày
- [ ] Mỗi prompt đã sửa ít nhất một lần dựa trên kết quả thật
