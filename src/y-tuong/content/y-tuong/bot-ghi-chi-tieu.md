```luong
= Trả tiền xong, nhắn một tin
☕ | Vừa trả tiền | Đang cầm sẵn điện thoại
💬 | Nhắn `50k cafe` | Không cần mở app
🧮 | Bot hiểu | 50.000đ, nhóm Ăn uống
📊 | Ghi vào Google Sheet | Cuối tháng tự tổng kết
```

## Vấn đề

App quản lý chi tiêu nào cũng bắt mở app, chọn nhóm, nhập số, bấm lưu. Được vài hôm là bỏ. Nhắn tin thì ngày nào cũng làm.

## Thử ngay

Gõ như đang nhắn cho bot, gửi nhiều lần để thấy tổng theo nhóm. Không có gì được lưu lại.

```thu
chi-tieu
```

## Bot hiểu những cách viết nào

| Bạn nhắn | Bot ghi |
|---|---|
| `50k cafe` | 50.000đ, Ăn uống |
| `1tr2 tiền nhà` | 1.200.000đ, Nhà ở và hoá đơn |
| `1.200.000 shopee` | 1.200.000đ, Mua sắm |
| `/thang` | Tổng chi tháng này theo nhóm |
| `/xoa` | Xoá dòng vừa nhập |

```chat
= Cuối tháng
> /thang
< 📊 **Tháng 12** (ví dụ) // Ăn uống: 2.450.000đ // Nhà ở: 3.200.000đ // Đi lại: 610.000đ // **Tổng: 6.260.000đ**
```

## Cách làm (Apps Script + Google Sheet)

1. Tạo Google Sheet có 4 cột: **Thời gian, Số tiền, Nội dung, Nhóm**.
2. Trong Sheet: **Extensions → Apps Script**, dán khung `docTin` ở bài [tạo bot](#telegram/tao-bot-telegram-ca-nhan).
3. Thêm hàm `xuLy`:

```js
const NHOM = [["Ăn uống", /cafe|cơm|phở|trà|ăn/i], ["Đi lại", /grab|xăng|taxi|gửi xe/i], ["Mua sắm", /shopee|lazada|mua/i]];

function docTien(s) {
  let m;
  if ((m = s.match(/^(\d+)tr(\d{0,3})$/i))) return m[1] * 1e6 + (m[2] ? Number("0." + m[2]) * 1e6 : 0);
  if ((m = s.match(/^(\d+)k$/i))) return m[1] * 1e3;
  return /^\d{1,3}(\.\d{3})+$/.test(s) ? Number(s.replace(/\./g, "")) : 0;
}

function xuLy(tin) {
  const chu = tin.trim().split(/\s+/), tien = docTien(chu[0]);
  if (!tien) return "Chưa thấy số tiền. Ví dụ: 50k cafe";
  const nd = chu.slice(1).join(" "), nhom = (NHOM.find(n => n[1].test(nd)) || ["Khác"])[0];
  SpreadsheetApp.getActive().getSheets()[0].appendRow([new Date(), tien, nd, nhom]);
  return "✅ " + tien.toLocaleString("vi-VN") + "đ · " + nhom;
}
```

4. Trong Sheet tạo Pivot table theo tháng và nhóm là có báo cáo.

## Nên dùng cùng ý tưởng nào

[App đọc mail ngân hàng](#yt-tai-chinh/app-thu-chi-tu-gmail) bắt được khoản **chuyển khoản**. Bot này bắt khoản **tiền mặt**. Khoản nào đã có mail báo thì đừng nhắn nữa, để không bị tính hai lần.

## Xong khi

- [ ] Ghi được 7 ngày liền
- [ ] `/thang` khớp với tổng tự cộng trong Sheet

---

**Tài liệu tham khảo:** [Telegram Bot API](https://core.telegram.org/bots/api) · [Apps Script web app](https://developers.google.com/apps-script/guides/web) · [Apps Script với Google Sheet](https://developers.google.com/apps-script/guides/sheets)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
