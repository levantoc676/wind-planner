```luong
= Từ file ZIP tới link gửi khách
📦 | Tải về, giải nén | GitHub hoặc thiep.site
▶️ | Chạy file | `run_window.bat`
💑 | Nhập tên, ngày cưới | Ở `localhost:8686`
🔗 | Nhận link và QR | Sau khoảng 1 phút
💌 | Gửi cho khách | Mỗi người một thiệp riêng
```

**Link:** [github.com/phamduybk/ThiepCuoi](https://github.com/phamduybk/ThiepCuoi) (trang chủ: thiep.site)

## Lời giới thiệu của tác giả

> Chia sẻ dự án cho cô dâu chú rể sắp cưới nha. Tự tạo thiệp cưới online và tạo album cưới hoàn toàn miễn phí bằng cách tự host, tức là chỉ cần bật ở máy cá nhân là có web riêng, ko cần thuê host, server hay tên miền gì cả. Mình tạo chức năng chỉ cần bật là có tên miền riêng với mỗi người. Hơn 20 mẫu thiệp mời cưới và trang web cưới để up ảnh cưới lên nhé. Ai sắp cưới thì chia sẻ cho người đó nhé.

(README hiện liệt kê 10 mẫu.)

## Khách nhận được gì

```dienthoai
= Thiệp trên điện thoại khách (tên ví dụ)
# 💐 Minh & Lan
- Trân trọng mời | **Anh Nam**
- 10:00, Chủ nhật | Nhà hàng Hoa Sen
> [Xem bản đồ] [Album cưới]
# Anh có tham dự không?
[x] Có, đi 2 người
[ ] Tiếc quá, không đi được
> [Gửi lời chúc]
```

- Thiệp ghi tên riêng từng khách, khách xác nhận tham dự và gửi lời chúc.
- Mã QR để khách **tải ảnh chụp được** lên album.
- Có 6 thứ tiếng: Việt, Anh, Trung, Lào, Thái, Pháp.
- Ảnh nằm trên máy của mình.

## Cách chạy

1. Tải ZIP, giải nén.
2. Windows: nháy đúp `run_window.bat`, máy hỏi cài Visual C++ thì đồng ý. macOS/Linux: cài PHP rồi chạy `bash run_mac.sh`.
3. Mở `localhost:8686` (bận thì là 8687), nhập tên, ngày cưới, mật khẩu.
4. Vào **Quản trị → Gửi link & QR** để lấy link.

Địa chỉ dạng `xxxx.jagame.vn`, xin được tên riêng như `minh-lan.jagame.vn`. Trong lúc chờ có link tạm `trycloudflare`.

## Vì sao không cần thuê server

```luong
= Đường đi khi khách mở thiệp
📱 | Khách bấm link | Ở bất cứ đâu
☁️ | Cloudflare Tunnel | Đường hầm an toàn
💻 | Máy tính của bạn | Trang chạy ở đây
```

Đổi lại: **máy tắt là thiệp không mở được**.

## Nên dùng khi nào

| Tự host | Thuê hoặc dùng dịch vụ |
|---|---|
| Có máy bật cả ngày | Máy hay mang đi, hay tắt |
| Muốn giữ ảnh ở nhà mình | Muốn không phải lo gì sát ngày cưới |

## Lưu ý

- Tắt chế độ ngủ và cập nhật tự động của Windows trong tuần cưới.
- Sao lưu cả thư mục trước ngày cưới, nhất là album ảnh.
- Gửi thử cho 2–3 người dùng mạng khác nhau trước khi gửi hàng loạt.
- Tên miền `jagame.vn` là của tác giả. Họ ngừng dịch vụ thì link đã gửi sẽ hỏng, nên vẫn nhắn kèm giờ và địa điểm.
- Trang không nêu rõ giấy phép của dự án, muốn sửa rồi phát lại thì hỏi tác giả.

**Công nghệ:** PHP (CodeIgniter 3), SQLite, Cloudflared.
