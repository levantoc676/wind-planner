```luong
= Bot canh giá thay bạn
🔗 | Bạn đưa link | Kèm điều kiện, ví dụ dưới 2 triệu
⏱️ | Bot xem định kỳ | Vài chục phút một lần
⚖️ | So với lần trước | Không đổi thì im lặng
🔔 | Chạm ngưỡng thì báo | Kèm link mua
```

## Vấn đề

Muốn mua đồ giảm giá hoặc săn vé phải mở lại một trang nhiều lần mỗi ngày. Lúc giá xuống thật thì lại không mở.

```chat
= Đặt điều kiện một lần
> /theodoi https://shop.vn/tai-nghe < 2tr
< 👀 Đang theo dõi **Tai nghe** // Giá bây giờ: 2.490.000đ // Báo khi dưới 2.000.000đ
# 3 ngày sau
< 🎉 **Tai nghe còn 1.890.000đ** // Giảm 600.000đ so với lúc bắt đầu
[🛒 Mở trang] [⏹️ Ngừng theo dõi]
```

## Bot theo dõi được gì

| Loại | Nguồn nên dùng | Độ khó |
|---|---|---|
| Tỷ giá, giá vàng | API hoặc trang công bố chính thức | Dễ |
| Hàng trên web nhỏ | Đọc HTML, lấy ô chứa giá | Vừa |
| Sàn lớn (Shopee, Lazada) | Hay chặn bot, giá đổi theo tài khoản | Khó, để sau |
| Vé tàu, vé máy bay | Xem trang có mục báo giá sẵn không | Khó, để sau |

## Các lệnh

| Lệnh | Tác dụng |
|---|---|
| `/theodoi <link> < 2tr` | Báo khi giá dưới mức này |
| `/theodoi <link>` | Báo mỗi khi giá đổi |
| `/ds` | Xem các món đang theo dõi |
| `/bo 3` | Ngừng theo dõi món số 3 |

## Cách làm

1. Lưu mỗi món: link, cách lấy giá, ngưỡng, giá lần trước, lần kiểm tra cuối.
2. Cứ 30–60 phút đọc lại từng món. Với trang HTML, dùng thư viện **Jsoup** của Java.
3. Chỉ nhắn khi giá **thay đổi** và **chạm ngưỡng**.
4. Lưu lịch sử giá để sau này vẽ biểu đồ và biết "giảm giá" có thật không.

```java
Document trang = Jsoup.connect(link).userAgent("WindPriceBot/1.0").timeout(10_000).get();
long gia = Long.parseLong(trang.selectFirst(oGia).text().replaceAll("[^0-9]", ""));
if (gia != mon.getGiaCu() && gia <= mon.getNguong()) bot.gui(mon, gia);
mon.setGiaCu(gia);
```

## Lưu ý

- Đọc `robots.txt` và điều khoản trước. Trang nào cấm thì bỏ, không tìm cách lách.
- Giãn cách các lần đọc, đừng gửi dồn dập.
- Trang đổi giao diện thì bot đọc sai. Không lấy được giá 3 lần liền thì phải **báo lỗi**, đừng im lặng.
- Bot chỉ báo, bạn tự mua.

## Xong khi

- [ ] Theo dõi 1 tỷ giá và 1 món hàng trong một tuần, không bị nhắn thừa
- [ ] Trang lỗi thì bot nói là lỗi
