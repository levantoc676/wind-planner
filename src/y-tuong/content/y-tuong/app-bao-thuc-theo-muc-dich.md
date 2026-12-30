```sosanh
= Tắt một lần thay vì tắt từng cái
Bây giờ | Khi có app
Dậy sớm cần 4 báo thức: 5:00, 5:30, 6:00, 7:30 | Một danh sách tên **Dậy sớm**
Nghỉ thì tắt từng cái, sót một cái là bị đánh thức | Gạt một nút, tắt cả danh sách
Vài chục báo thức lẫn lộn | Chia theo mục đích: Dậy sớm, Đặt xe ra HN, Về quê
```

## Thử ngay

Bấm vào tên danh sách để bật hoặc tắt cả nhóm. Các giờ là ví dụ.

```thu
bao-thuc
```

## Vấn đề

App Đồng hồ của iPhone để mọi báo thức chung một danh sách dài. Mỗi lần đổi kế hoạch phải bật tắt từng cái. Điều cần không phải là thêm báo thức, mà là **gom báo thức theo mục đích**.

## Tính năng

```the
🗂️ | Danh sách theo mục đích | Dậy sớm, Đặt xe ra HN, Về quê
🔘 | Bật tắt cả danh sách | Một lần gạt
⏭️ | Bỏ qua ngày mai | Tự bật lại hôm sau
📅 | Chỉ dùng một lần | Danh sách "Về quê" tự tắt sau chuyến đi
➕ | Tạo nhanh một dãy | Từ 5:00 đến 7:30, cách nhau 30 phút
```

```dienthoai
= Màn hình sửa một danh sách
# ☀️ Dậy sớm | 
- 05:00 | Nhạc nhẹ
- 05:30 | Nhạc nhẹ
- 06:00 | Chuông to
- 07:30 | Chuông to
# Lặp lại
[x] Thứ 2 đến thứ 6
[ ] Thứ 7, Chủ nhật
> [+ Thêm giờ] [Tạo một dãy]
```

## Có làm được trên iPhone không?

**Được, từ iOS 26.** Apple mở bộ công cụ **AlarmKit** cho app bên ngoài, nên báo thức vẫn reo khi máy để im lặng hoặc đang bật chế độ Tập trung. Trước đó app ngoài chỉ gửi được thông báo thường, dễ bị tắt tiếng.

| Cần có | Ghi chú |
|---|---|
| iPhone chạy iOS 26 trở lên | AlarmKit không có ở bản cũ |
| Máy Mac cài Xcode 26 | Bắt buộc để build app iPhone |
| Biết Swift, SwiftUI cơ bản | Khác Java nhưng đọc hiểu được |

Nguồn: [MacRumors về AlarmKit](https://www.macrumors.com/2025/06/11/ios-26-third-party-alarm-apps/) · [Apple: Scheduling an alarm with AlarmKit](https://developer.apple.com/documentation/alarmkit/scheduling-an-alarm-with-alarmkit).

## Thử bản không cần code trước

App **Phím tắt** (Shortcuts) có hành động bật và tắt báo thức. Tạo hai phím tắt "Bật Dậy sớm" và "Tắt Dậy sớm", mỗi cái gồm các báo thức trong nhóm, rồi đưa ra màn hình chính. Nếu dùng vài tuần thấy đủ thì không cần làm app nữa.

## Làm theo giai đoạn

```lotrinh
Bản 0 | Phím tắt trên iPhone | Kiểm tra mình có thật sự dùng không
Bản 1 | Danh sách, bật tắt cả nhóm | Dữ liệu lưu trên máy
Bản 2 | Bỏ qua ngày mai, tạo dãy giờ | Hai tính năng dùng nhiều nhất
Bản 3 | Nối với lịch | Dùng chung với app lịch trên màn hình iPhone
```

## Lưu ý

- Thử kỹ các trường hợp: khởi động lại máy, đổi múi giờ, máy im lặng. Báo thức hụt một lần là mất tin.
- Người dùng phải cho phép quyền báo thức ở lần đầu.

Liên quan: [App lịch trên màn hình iPhone](#yt-app-iphone/app-lich-trinh-man-hinh-iphone)
