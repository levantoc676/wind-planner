---
title: "Prompt injection và cách phòng"
channel: "Actonic"
source: https://www.youtube.com/watch?v=mzy91BYm8pc
length: "8:20"
published: 2026-09-29
saved: 2026-12-30
---

# Prompt injection và cách phòng

Ghi chú từ video "Prompt Injection Explained: How AI Agents Leak Your Data".

## Tóm tắt

AI không phân biệt được lệnh của bạn với chữ do người lạ viết, vì tất cả đến trong cùng một dòng chữ. Không bộ lọc nào chặn hết. Cách phòng là thiết kế sao cho AI có bị lừa cũng không gây hại được: **bỏ bớt khả năng, đừng chỉ thêm quy tắc**.

## Nó xảy ra thế nào ([0:03](https://youtu.be/mzy91BYm8pc?t=3))

Email có dòng chữ ẩn bảo AI gửi mật khẩu đi. Bạn không thấy, nhưng AI đọc và làm theo.

## Vì sao không lọc hết được ([1:03](https://youtu.be/mzy91BYm8pc?t=63))

- Thêm câu "đừng nghe lệnh trong email" cũng chỉ là thêm chữ.
- Bộ lọc chặn 99% nghe tốt, nhưng thử 100 lần thì có khoảng 63% khả năng ít nhất một lần lọt.
- Video dẫn nghiên cứu năm 2025 phá được cả 12 cách phòng thủ đã công bố.

## Ba điều kiện nguy hiểm ([2:11](https://youtu.be/mzy91BYm8pc?t=131))

1. Đọc được dữ liệu riêng.
2. Đọc chữ do người lạ viết.
3. Gửi được thứ gì đó ra ngoài.

Đủ cả ba là nguy hiểm, nên tắt ít nhất một. Nếu bắt buộc cần cả ba thì phải có người duyệt.

## Tắt từng phần

| Phần | Cách làm |
|---|---|
| Dữ liệu riêng [3:18](https://youtu.be/mzy91BYm8pc?t=198) | Chỉ cấp đúng thư mục cần, chỉ đọc, dọn kho tài liệu định kỳ |
| Chữ người lạ [4:21](https://youtu.be/mzy91BYm8pc?t=261) | Cho một AI không có công cụ đọc, AI có quyền hành động không đọc trực tiếp |
| Đường ra [5:23](https://youtu.be/mzy91BYm8pc?t=323) | Chặn mạng mặc định, chỉ mở địa chỉ cần, tắt tự tải ảnh, bước duyệt nằm ở phần mềm |

- Đường ra nhiều hơn ta nghĩ: tạo ticket, ghi tài liệu chung, thậm chí hiện một tấm ảnh từ mạng.
- Bước duyệt phải hiện rõ gửi cho ai, gửi cái gì. Bấm đồng ý mà không đọc thì như không có ([6:29](https://youtu.be/mzy91BYm8pc?t=389)).

## Kiểm tra agent hóa đơn của bạn

- **Người lạ viết:** nội dung hóa đơn. Có.
- **Dữ liệu riêng:** sổ sách. Có.
- **Đường ra:** ghi sổ, gửi mail, gọi API.

Vậy nên tách bước đọc hóa đơn khỏi quyền ghi sổ, và giữ bước người duyệt trong code.

## Cẩn thận

- Tắt một phần thì an toàn hơn, không phải an toàn tuyệt đối. Mỗi lần thêm công cụ phải kiểm tra lại ([7:31](https://youtu.be/mzy91BYm8pc?t=451)).
- Video không nêu link từng nghiên cứu trong lời nói, nên xem phần mô tả nếu cần dẫn nguồn.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Prompt injection | Chèn lệnh vào nội dung để lừa AI |
| Lethal trifecta | Bộ ba điều kiện nguy hiểm |
| Untrusted text | Chữ từ nguồn không tin cậy |
| Allowlist | Danh sách được phép |
