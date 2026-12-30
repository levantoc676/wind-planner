```the
= Vì sao đáng lưu
📖 | Nét bìa sách xưa | Dựng lại từ bìa sách Việt Nam 1920–1975
🇻🇳 | Đủ dấu tiếng Việt | 146 ký tự có dấu, dấu không đè nhau
🆓 | Miễn phí | Dùng được cho dự án kiếm tiền
🌐 | Có sẵn bản cho web | TTF, WOFF2 và file nguồn UFO
```

**Link:** [fonts.phucnt.org](https://fonts.phucnt.org/), tác giả Nguyễn Trọng Phúc.

## Vấn đề

Nhiều font đẹp không có tiếng Việt: chữ "ữ", "ệ" bị nhảy sang font khác, nhìn lệch hẳn. Font Việt đẹp thì hay phải mua hoặc không rõ bản quyền.

## Bộ font có gì

- Series 01 "Sách Xưa": 45 font, tác giả vẫn đang làm tiếp.
- Mỗi font vẽ lại từ đầu bằng code, không đồ theo ảnh.
- Giấy phép **SIL Open Font License 1.1**.

| Giấy phép OFL cho phép | Không cho phép |
|---|---|
| Dùng cho web, app, video, in ấn, kể cả có thu tiền | Bán riêng file font |
| Nhúng vào web, đóng gói trong app | Bỏ file giấy phép khi phát lại font |
| Sửa font | Giữ tên cũ cho bản đã sửa, nếu tác giả đã giữ tên |

## Dùng ở đâu cho hợp

```sosanh
Không nên | Nên
Đoạn văn dài | Tiêu đề, tên trang, logo chữ
Chữ nhỏ dưới 20px | Chữ lớn, ảnh bìa, thumbnail
Trộn 3–4 font cổ | Một font cổ + một font dễ đọc
```

Hợp với thumbnail kênh kể chuyện, bìa công thức nấu ăn, trang mở đầu của web học.

## Đưa vào web

1. Tải file `.woff2` về, để trong thư mục `fonts/` cùng file giấy phép `OFL.txt`.
2. Khai báo và chỉ dùng cho tiêu đề:

```css
@font-face {
  font-family: "Sach Xua";
  src: url("fonts/ten-font.woff2") format("woff2");
  font-display: swap;          /* hiện chữ ngay, font tải xong thì thay */
}
h1 { font-family: "Sach Xua", serif; }
```

3. Thử câu có đủ dấu khó: **"Những buổi chiều ngoại ô, gió thổi rì rào, nghĩ về chuyện cũ"**.

## Lưu ý

- Wind đang dùng **Pacifico** cho tiêu đề và **Mali** cho nội dung. Thêm font thứ ba dễ rối, nên thử ở một trang riêng trước.
- Mỗi file font làm trang tải thêm. Một font tiêu đề là đủ.

## Việc cần làm

- [ ] Chọn 2 font hợp nhất, làm thử một thumbnail
- [ ] Thử câu nhiều dấu trên điện thoại
