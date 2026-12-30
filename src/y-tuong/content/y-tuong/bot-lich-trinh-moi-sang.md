```luong
= Mỗi sáng tự chạy, không cần bật máy tính
🌅 | Khoảng 7 giờ | Trigger của Google tự gọi
📅 | Đọc lịch hôm nay | Google Calendar của bạn
✍️ | Soạn tin gọn | Giờ và tên sự kiện
📱 | Gửi về Telegram | Đọc khi vừa ngủ dậy
```

## Vấn đề

Có lịch trên Google Calendar nhưng không mở ra xem, tới giờ mới nhớ. Để lịch **tự tìm đến mình** thì đỡ quên hơn.

```chat
= Tin nhận được mỗi sáng
# 07:00
< ☀️ **Hôm nay có 3 việc** // 09:00 Họp nhóm // 14:30 Gặp khách [!] // 20:00 Ôn phỏng vấn Java
# 14:00
< ⚠️ Còn 30 phút: **Gặp khách**
```

## Vì sao nên làm bot này đầu tiên

- Gần như không cần code, không cần server.
- **Google Apps Script** chạy ngay trong tài khoản Google nên đọc lịch được luôn.
- Là bản dùng tạm rất rẻ của [app lịch trên màn hình iPhone](#yt-app-iphone/app-lich-trinh-man-hinh-iphone).

## Làm từng bước

1. Có bot trước: [tạo bot Telegram](#telegram/tao-bot-telegram-ca-nhan).
2. Vào [script.google.com](https://script.google.com) → **New project**, dán đoạn dưới.
3. **Project Settings → Script Properties**: thêm `TOKEN` và `CHAT_ID`. Kiểm tra **Time zone** là Việt Nam.
4. Bấm **Run** hàm `lichSang` một lần để cấp quyền đọc lịch.
5. **Triggers → Add Trigger**: hàm `lichSang`, chạy hằng ngày, khung 6–7 giờ hoặc 7–8 giờ.

```js
function gui(chu) {
  const k = PropertiesService.getScriptProperties();
  UrlFetchApp.fetch("https://api.telegram.org/bot" + k.getProperty("TOKEN") + "/sendMessage",
    { method: "post", payload: { chat_id: k.getProperty("CHAT_ID"), text: chu } });
}
const gio = d => Utilities.formatDate(d, "Asia/Ho_Chi_Minh", "HH:mm");

function lichSang() {
  const ds = CalendarApp.getDefaultCalendar().getEventsForDay(new Date());
  gui(ds.length
    ? "☀️ Hôm nay có " + ds.length + " việc\n" + ds.map(e => (e.isAllDayEvent() ? "Cả ngày" : gio(e.getStartTime())) + "  " + e.getTitle()).join("\n")
    : "☀️ Hôm nay chưa có lịch nào.");
}
```

## Nhắc thêm trước giờ quan trọng

Đặt `[!]` trong tên sự kiện, rồi thêm hàm chạy mỗi 15 phút:

```js
function nhacQuanTrong() {
  const a = new Date(Date.now() + 15 * 60000), b = new Date(Date.now() + 30 * 60000);
  CalendarApp.getDefaultCalendar().getEvents(a, b)
    .filter(e => !e.isAllDayEvent() && e.getTitle().includes("[!]") && e.getStartTime() >= a)
    .forEach(e => gui("⚠️ Lúc " + gio(e.getStartTime()) + ": " + e.getTitle()));
}
```

## Lưu ý

- Google chạy trigger **trong khung giờ** đã chọn, không đúng từng phút. Tin có thể tới lúc 7:12.
- Hàm chỉ đọc lịch chính. Muốn thêm lịch khác thì dùng `CalendarApp.getCalendarById(...)`.

## Xong khi

- [ ] Ba sáng liên tiếp đều nhận được tin
- [ ] Sự kiện có `[!]` được nhắc thêm trước giờ
