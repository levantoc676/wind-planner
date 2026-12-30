```luong
= Ba bước trước khi agent bắt tay vào làm
🎒 | Xả bối cảnh | Mục tiêu, dữ liệu, một ví dụ đúng
🔁 | Bắt nhắc lại | Làm gì, không làm gì, khi nào xong
🔍 | Tự đọc phần quan trọng | Nhanh mà vẫn chắc
```

> Agent đã giỏi rồi, nút thắt nằm ở cách mình giao việc.

## Vấn đề

Nhờ agent một câu ngắn, nó làm rất nhanh nhưng **sai ý**. Sửa đi sửa lại còn lâu hơn tự làm. Lý do thường là nó phải tự đoán những điều mình không nói.

## 1. Xả bối cảnh trước

Đưa đủ ba thứ ngay từ đầu:

| Thứ cần đưa | Câu hỏi để tự kiểm tra |
|---|---|
| **Mục tiêu** | Làm xong thì ai dùng, để làm gì? |
| **Dữ liệu** | File nào, bảng nào, link nào? |
| **Một ví dụ đúng** | Kết quả tốt trông như thế nào? |

```sosanh
= Cùng một việc, hai cách giao
Giao thiếu | Giao đủ
Viết API tạo đơn hàng | Viết API tạo đơn hàng cho dự án flash sale
 | Theo mẫu của `ProductController`
 | Hết hàng thì trả về 409, không được bán vượt kho
```

## 2. Bắt agent nhắc lại

Trước khi cho làm, bảo nó nói lại. Đọc 5 dòng này nhanh hơn nhiều so với đọc 500 dòng code sai.

```chat
= Agent nhắc lại, mình bắt được chỗ hiểu nhầm
> Trước khi làm, nhắc lại: sẽ làm gì, KHÔNG làm gì, khi nào là xong.
< **Làm:** thêm API tạo đơn, trừ kho. // **Không làm:** thanh toán, giao diện. // **Xong khi:** test 100 người mua cùng lúc vẫn không âm kho.
> Đúng. Thêm: không đổi cấu trúc bảng `product`.
< Đã rõ, bắt đầu làm.
```

## 3. Tự đọc phần quan trọng

Không cần đọc hết. Đọc kỹ những chỗ **sai là đắt**:

- Tiền, số lượng, quyền truy cập, xoá dữ liệu
- Con số và nguồn trong bài viết
- Phần agent tự ghi là "giả định"

## Mẫu để dán

```text
Mục tiêu: ...
Dữ liệu: ...
Ví dụ kết quả đúng: ...
Không được đụng vào: ...

Trước khi làm, hãy nhắc lại bằng 3 mục: sẽ làm gì, không làm gì, khi nào là xong.
Chỗ nào chưa rõ thì hỏi, đừng tự đoán. Đợi tôi trả lời "ok" rồi mới làm.
```

Viết email bằng ChatGPT cũng dùng được: mục tiêu là "xin lùi hạn 2 ngày", dữ liệu là email trước đó, ví dụ là một email cũ đúng giọng mình.

## Áp dụng cho mình

- [ ] Dùng mẫu trên cho 5 việc liên tiếp, ghi lại việc nào phải sửa nhiều lần
- [ ] Đưa câu "nhắc lại trước khi làm" vào `CLAUDE.md` của dự án Java
- [ ] Đọc cùng [bộ hướng dẫn Karpathy](#yt-ai-claude/karpathy-guidelines-claude-code): nguyên tắc 1 và 4 nói cùng một ý

## Nguồn

- Video Facebook của trang Technology News, "Kỹ sư Grok Bot: agent giỏi rồi, nút thắt là…" (lúc lưu không kèm link video)
- [Tổng hợp bài viết của Lauren Tan về làm việc với agent](https://poteto.fyi/en/) (tiếng Anh)
- [Flavio Copes: A deep dive into Grok Bot](https://flaviocopes.com/grok-bot/), có mẹo "nói hết ra rồi bảo bot nhắc lại"
