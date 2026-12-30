```luong
= Link không còn bị bỏ quên
🔗 | Chuyển link cho bot | Từ bất kỳ app nào
📝 | Tóm tắt 3 dòng | Kèm tag chủ đề
📚 | Vào danh sách đọc sau | Đánh dấu chưa đọc
📬 | Tối Chủ nhật | Bot gửi lại bài chưa đọc
```

## Vấn đề

Lưu link vào "Đã lưu" của Facebook, vào tab trình duyệt, vào tin nhắn gửi cho chính mình, rồi không bao giờ mở lại. Vì link **không nói bên trong có gì** nên không biết có đáng đọc không.

```chat
= Lưu và nhận lại
> https://example.com/kafka-exactly-once
< 📚 **Kafka xử lý đúng một lần thế nào** // 1. Producer gắn mã để không ghi trùng // 2. Transaction gom nhiều lần ghi // 3. Consumer vẫn cần chống trùng // #kafka #java
[✅ Đã đọc] [⭐ Đưa vào Study] [🗑️ Bỏ]
# Chủ nhật, 20:00
< Tuần này bạn còn **4 bài chưa đọc**. Bắt đầu với bài ngắn nhất nhé?
```

## Các lệnh

| Lệnh | Tác dụng |
|---|---|
| Gửi link | Lưu, tóm tắt, gắn tag |
| `/doc` | 5 bài chưa đọc cũ nhất |
| `/doc k8s` | Bài theo chủ đề |
| Nút ⭐ | Đưa bài vào mục **Study** trên Wind |

## Cách làm

1. Bot nhận tin có link, tải trang, lấy tiêu đề và phần chữ chính (Java: **Jsoup**).
2. Gửi phần chữ cho Claude API để lấy 3 dòng tóm tắt và tag. Dùng chung với [trợ lý Claude](#telegram/bot-tro-ly-claude).
3. Lưu vào bảng: link, tiêu đề, tóm tắt, tag, ngày lưu, trạng thái.
4. Tối Chủ nhật gửi danh sách chưa đọc, **tối đa 5 bài**. Gửi 40 bài thì lại không đọc bài nào.

```lotrinh
Bản 1 | Lưu link và tiêu đề | Chưa cần AI, đã hữu ích
Bản 2 | Nhắc tối Chủ nhật | Có nút Đã đọc
Bản 3 | Tóm tắt và gắn tag | Gọi Claude API
Bản 4 | Đưa vào Study | Dùng chung phần ghi GitHub với bot ghi ý tưởng
```

## Lưu ý

- Nhiều trang (Facebook, báo trả phí) không cho đọc nội dung. Bot vẫn lưu link và ghi rõ "chưa tóm tắt được", không tự bịa.
- Bài lưu quá 60 ngày chưa đọc thì hỏi "bỏ nhé?" để danh sách không phình mãi.

## Xong khi

- [ ] Bốn tuần liền, mỗi tuần đọc được ít nhất 2 bài bot nhắc
