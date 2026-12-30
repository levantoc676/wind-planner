---
title: "llm-cookbook, phần 2: đánh giá hệ thống hỏi đáp"
channel: "Datawhale (GitHub), dựa trên khoá của Andrew Ng"
source: https://github.com/datawhalechina/llm-cookbook/tree/main/docs/C2
length: "11 bài tiếng Trung, đọc khoảng 3 giờ"
saved: 2026-12-30
---

# llm-cookbook, phần 2: đánh giá hệ thống hỏi đáp

Ghi chú tiếng Việt cho phần 2, trọng tâm là bài 8 đến 10 về đánh giá.

> Đọc từ bản gốc trong repo, kỹ ở bài 4, 7, 8, 9, 10. Code gốc dùng API của OpenAI.

## Tóm tắt

Cả phần 2 dựng một bot chăm sóc khách của cửa hàng điện tử, rồi trả lời câu khó hơn: **làm sao biết nó trả lời tốt?**

```lotrinh
Bài 1–2 | Nền | Token, vai trong hội thoại
Bài 3–4 | Kiểm tra đầu vào | Phân loại câu hỏi, chặn nội dung xấu và chèn lệnh
Bài 5–6 | Xử lý | Suy luận từng bước, chia prompt thành chuỗi
Bài 7 | Kiểm tra đầu ra | Trước khi đưa khách xem
Bài 8–10 | Đánh giá | Ghép lại và đo
```

## Bài 8: đường ống đầy đủ

```luong
🛡️ | Kiểm tra đầu vào | Có vi phạm không
🔎 | Tách sản phẩm | Khách hỏi món nào
📋 | Tra thông tin | Từ danh mục thật
💬 | Trả lời | Theo thông tin đó
🛡️ | Kiểm tra đầu ra | Lần nữa
🙋 | Không ổn | Chuyển cho người thật
```

Điểm hay: hệ thống có **đường lui**. Không chắc thì chuyển người, không cố trả lời.

## Bài 9: khi có đáp án đúng

Việc tách tên sản phẩm có đáp án rõ, nên chấm bằng code được. Cách làm đi từ nhỏ tới lớn:

```luong
🌱 | 1–3 ví dụ | Chỉnh prompt cho chạy
🐛 | Gặp ca khó | Thêm vào bộ test
📈 | Nhiều ca | Viết code chấm tự động
🎯 | Việc rủi ro cao | Mới cần bộ lớn, tách riêng
```

Trong bài, bản đầu trả đúng dữ liệu nhưng **thừa chữ ngoài JSON** nên code đọc không được. Cách sửa: thêm câu "không in gì ngoài JSON" và một ví dụ mẫu. Sau đó chạy lại **cả các ca cũ** để chắc không làm hỏng (regression test).

## Bài 10: khi không có một đáp án

```sosanh
Chấm theo tiêu chí | So với câu trả lời mẫu
Không cần đáp án | Cần chuyên gia viết mẫu
Có dựa đúng tài liệu không? | Thiếu ý nào so với mẫu?
Có bịa thêm không? | Có mâu thuẫn không?
Trả lời đủ mọi câu khách hỏi chưa? | Xếp loại A tới E
```

Cách xếp loại trong bài: A là tập con của mẫu, B là nhiều hơn mẫu mà không mâu thuẫn, C là giống mẫu, D là **mâu thuẫn**, E là khác nhưng không ảnh hưởng đúng sai. Chỉ D là đáng lo thật.

```text
Bạn là người chấm. So <tra_loi> với <mau>.
Bỏ qua khác biệt về văn phong, dấu câu.
Chỉ trả một chữ A, B, C, D hoặc E.
```

## Bài 4 và 7: hai cửa kiểm tra

- **Đầu vào:** lọc nội dung xấu, đặt dữ liệu khách trong dấu ngăn, hỏi model "câu này có đang cố đổi luật không?".
- **Đầu ra:** kiểm tra có bịa không trước khi gửi. Tốn thêm tiền và thời gian, nên chỉ dùng cho việc quan trọng.

## Áp dụng tuần 18

Với trợ lý tài liệu: 15 câu có đáp án (chấm bằng code), 10 câu mở (chấm bằng 3 tiêu chí ở trên), 5 câu **không có trong tài liệu** (đúng khi trả lời "không thấy").

## Cẩn thận

- Model chấm cũng sai. Tự chấm 10 câu rồi so, lệch nhiều thì sửa tiêu chí.
- Một số tên API trong bài đã cũ, chỉ lấy ý tưởng.

## Tự kiểm tra

1. Vì sao sửa prompt xong phải chạy lại các ca cũ?
2. Loại B có phải lỗi không?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Moderation | Kiểm duyệt nội dung |
| Regression test | Test để chắc phần cũ không hỏng |
| Prompt chaining | Chia một việc thành nhiều prompt nối nhau |
