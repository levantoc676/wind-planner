```luong
= Từ điện thoại lên web
💡 | Nảy ra ý tưởng | Đang trên xe, đang ăn cơm
📱 | Nhắn cho bot | Một câu là đủ
🧠 | Claude viết gọn | Thành tiêu đề, tóm tắt, tag
🐙 | Commit lên GitHub | Thêm vào đúng file chủ đề
🌐 | Vercel cập nhật web | Mở Wind là thấy
```

## Vấn đề

Ý tưởng hay đến lúc không ngồi máy tính. Đợi về nhà mới ghi thì quên mất một nửa.

## Dùng như thế nào

```chat
= Nhắn một câu, bot lo phần còn lại
> /idea App chia tiền ăn trưa | cả nhóm quét QR là biết nợ ai | #tien #app
< 💡 **Chia tiền ăn trưa hay nhầm: app quét QR tính ai nợ ai** // Mục: Tài chính cá nhân // Tag: tien, app
[✅ Lưu] [✏️ Sửa] [🗂️ Đổi mục]
< Đã lưu. Web cập nhật sau ít phút.
```

| Lệnh | Vào mục |
|---|---|
| `/idea Tiêu đề \| mô tả \| #tag1 #tag2` | Ý tưởng |
| `/note …` | Ghi nhớ |
| `/exp …` | Kinh nghiệm |

## Cách làm

1. Tạo **fine-grained token** trên GitHub, chỉ cho đúng repo chứa Wind, quyền **Contents: Read and write**.
2. Bot đọc file chủ đề bằng GitHub Contents API, ví dụ `src/y-tuong/data/y-tuong/telegram.json`. Kết quả có nội dung (base64) và mã `sha`.
3. Thêm một object vào cuối mảng, rồi `PUT` lại kèm `sha`. Nếu GitHub báo lỗi 409 vì file vừa đổi thì đọc lại và ghi lại.
4. Vercel thấy commit mới trên `main` sẽ tự cập nhật web.

```json
{
  "id": "app-chia-tien-an-trua",
  "title": "Chia tiền ăn trưa hay nhầm: app quét QR tính ai nợ ai",
  "summary": "Cả nhóm quét QR là biết ai nợ ai bao nhiêu.",
  "tags": ["tien", "app"],
  "status": "new",
  "created": "2026-12-30"
}
```

## Làm theo giai đoạn

```lotrinh
Bản 1 | `/idea` đúng cú pháp | Chưa cần AI, sai cú pháp thì bot nhắc lại mẫu
Bản 2 | Nút Lưu, Sửa, Đổi mục | Xem trước rồi mới ghi
Bản 3 | Nhắn lộn xộn cũng được | Gọi Claude API để viết lại đúng format
```

## Lưu ý

- Ghi chú cũ nói bot đọc `data/ideas.json`. File đó không còn nữa: dữ liệu đã tách **mỗi chủ đề một file**.
- Web đang có hai bản dữ liệu (repo `wind-ideas` và web gộp trong `wind-planner`). Chọn **một repo chính** trước khi viết bot, nếu không ý tưởng sẽ nằm lẫn hai nơi.
- Kiểm tra `id` không trùng và JSON hợp lệ trước khi commit. Một dấu phẩy thừa làm cả mục không hiện.

## Xong khi

- [ ] Nhắn từ điện thoại, ý tưởng hiện trên web mà không mở máy tính
- [ ] Người lạ nhắn bot thì không có gì xảy ra

---

**Tài liệu tham khảo:** [Telegram Bot API](https://core.telegram.org/bots/api) · [Webhook](https://core.telegram.org/bots/webhooks)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
