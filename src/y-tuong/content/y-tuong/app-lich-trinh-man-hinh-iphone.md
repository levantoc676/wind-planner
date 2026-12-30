```dienthoai
= Mở khoá là thấy hôm nay có gì (lịch ví dụ)
# Thứ Tư, 30 tháng 12
- 09:00 Họp nhóm | 1 giờ
! 14:30 Gặp khách | ⏰ báo thức 14:00
- 20:00 Ôn phỏng vấn Java | 50 phút
# Ngày mai
- 10:00 Xe về quê | nhắc 08:30
```

## Vấn đề

Có ghi lịch nhưng không mở ra xem. Thông báo thường thì lướt qua rồi quên. Cần hai thứ: lịch **luôn ở trước mắt**, và việc quan trọng thì **reo như báo thức**.

```luong
= Lịch đi từ Google tới màn hình
📅 | Google Calendar | Nơi ghi lịch như bình thường
🔄 | App đọc lịch | Qua tài khoản Google đã thêm trong iPhone
🧩 | Widget hiện lịch | Màn hình chính và màn hình khoá
⏰ | Việc quan trọng | Tự đặt báo thức trước giờ
```

## Kiểm tra trước: có khi không cần code

1. App **Google Calendar** và app **Lịch** của Apple đều có widget sẵn. Nhấn giữ màn hình chính → **Sửa** → **Thêm tiện ích**.
2. Thêm tài khoản Google vào **Cài đặt → Lịch → Tài khoản** thì app Lịch của Apple cũng thấy lịch Google.
3. Dùng một tuần, ghi lại điều gì còn thiếu. Phần thiếu đó mới là thứ đáng làm.

| Nhu cầu | Widget có sẵn | App tự làm |
|---|---|---|
| Xem lịch hôm nay | Có | Có |
| Reo như báo thức cho việc quan trọng | Không, chỉ là thông báo | Có, bằng AlarmKit (iOS 26) |
| Tick xong ngay trên widget | Không | Có |
| Gộp lịch với việc trong Wind Planner | Không | Có |

## Quy tắc chọn việc cần báo thức

- Tên có `[!]` thì đặt báo thức trước 30 phút. Dùng chung quy ước với [bot lịch mỗi sáng](#telegram/bot-lich-trinh-moi-sang).
- Tên có "xe", "tàu", "bay" thì đặt hai lần: trước 90 phút và trước 30 phút.
- Còn lại chỉ hiện trên widget.

## Cách làm

1. Đọc lịch bằng **EventKit**. iPhone đã đồng bộ sẵn lịch Google nên không phải tự gọi Google API.
2. Vẽ widget bằng **WidgetKit**, có cỡ cho màn hình khoá và màn hình chính.
3. Đặt báo thức bằng **AlarmKit**.
4. Cần máy Mac và Xcode. Chưa có thì dùng [bot lịch mỗi sáng](#telegram/bot-lich-trinh-moi-sang) trước.

```lotrinh
Bản 0 | Widget có sẵn + bot Telegram | Không cần Mac
Bản 1 | Widget của riêng mình | Hôm nay và ngày mai
Bản 2 | Báo thức cho việc có `[!]` | Phần khác biệt nhất
Bản 3 | Nối Wind Planner | Tick việc ngay trên widget
```

## Lưu ý

- iOS tự quyết định lúc nào làm mới widget, nên lịch vừa sửa có thể hiện chậm một chút.
- Sự kiện bị dời giờ thì báo thức cũ phải được huỷ. Đây là chỗ dễ sai nhất.

Liên quan: [App báo thức theo nhóm mục đích](#yt-app-iphone/app-bao-thuc-theo-muc-dich)

---

**Tài liệu tham khảo:** [AlarmKit](https://developer.apple.com/documentation/AlarmKit) · [EventKit](https://developer.apple.com/documentation/eventkit)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
