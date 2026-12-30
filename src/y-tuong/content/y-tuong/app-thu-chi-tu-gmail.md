```luong
= Tiền ra khỏi tài khoản, app tự biết
🏦 | Chuyển khoản | Như mọi ngày
📧 | Ngân hàng gửi mail | Về Gmail
🔍 | App đọc mail | Ngày, số tiền, nội dung
🏷️ | Bạn chọn loại | Một chạm
📊 | Có báo cáo | Cuối tháng khỏi ngồi nhớ
```

> **Ý tưởng gốc:** Hiện tại mỗi khi chuyển khoản thì ngân hàng sẽ gửi mail về Gmail của tôi. Tôi muốn viết app đọc tin nhắn Gmail rồi list ra ngày + các khoản chi. Xong rồi chọn type cho khoản chi đó, thêm nội dung chi.

## Vấn đề

- Chi tiêu chủ yếu bằng chuyển khoản, nhưng cuối tháng nhìn sao kê **không nhớ khoản nào chi cho việc gì**.
- Ghi chép thu chi bằng tay thì lười, được vài hôm là bỏ.
- Dữ liệu thật ra **đã có sẵn**: mỗi giao dịch ngân hàng đều gửi mail báo về Gmail. Chỉ thiếu một chỗ gom lại và gắn loại.

## Cách giải quyết

App tự đọc mail báo giao dịch → tách ra **ngày, giờ, số tiền, nội dung chuyển khoản** → hiện danh sách theo ngày. Mình chỉ việc **chọn loại** và **ghi thêm nội dung**, mỗi khoản mất vài giây.

---

## 1. Luồng sử dụng

1. Đăng nhập Google một lần, cho app quyền **chỉ đọc** Gmail.
2. App lọc mail của ngân hàng (theo địa chỉ người gửi + tiêu đề), đọc các mail mới.
3. Tách thông tin từng giao dịch, lưu vào database. Mỗi mail chỉ lưu 1 lần (chống trùng theo `messageId`).
4. Màn hình chính: **danh sách theo ngày**, mỗi ngày có tổng chi.
5. Khoản nào chưa có loại thì đánh dấu **"chưa phân loại"** → bấm vào, chọn loại, thêm ghi chú.

## 2. Màn hình chính

```dienthoai
= Bản phác hoạ trên điện thoại
# Chủ nhật 22/11 · 385.000đ
[x] GRAB · đi làm | Đi lại · 45.000
[x] NGUYEN VAN A · cơm trưa | Ăn uống · 60.000
! SHOPEEPAY 88812 | 280.000
> [Mua sắm] [Học tập] [Khác]
~ Đã phân loại | 67 | 2/3
```

```text
Chủ nhật, 22/11/2026                         Tổng chi: 385.000 đ
  ● 08:12   -45.000    GRAB*A-123XYZ          [Đi lại]     "đi làm"
  ● 12:30   -60.000    NGUYEN VAN A CK        [Ăn uống]    "cơm trưa"
  ○ 19:45  -280.000    SHOPEEPAY 88812        [ chọn loại ▾ ]  + ghi chú

Thứ bảy, 21/11/2026                          Tổng chi: 1.200.000 đ
  ...
```

- ● đã phân loại, ○ chưa phân loại. Có bộ lọc **"chỉ hiện khoản chưa phân loại"** để dọn nhanh.
- Có cả **tiền vào** (lương, người khác trả), hiện màu xanh, tách riêng khỏi tổng chi.

## 3. Thông tin tách ra từ mỗi mail

| Trường | Ví dụ |
|---|---|
| Ngày giờ giao dịch | 22/11/2026 19:45 |
| Số tiền | -280.000 (âm = chi, dương = thu) |
| Nội dung CK | SHOPEEPAY 88812 |
| Tài khoản / ngân hàng | VCB *1234 (chỉ lưu 4 số cuối) |
| Mã mail | `messageId` của Gmail, để không lưu trùng |
| **Loại** (mình chọn) | Mua sắm |
| **Ghi chú** (mình viết) | mua tai nghe |

Mỗi ngân hàng có mẫu mail khác nhau, nên viết **một bộ tách (parser) cho mỗi ngân hàng** bằng regex. Mail nào không tách được thì cho vào danh sách "cần xem lại", không bỏ mất.

## 4. Loại chi (type)

Danh sách mặc định, sửa / thêm được:

🍜 Ăn uống · 🛵 Đi lại · 🏠 Nhà ở & hoá đơn · 🛒 Mua sắm · 🎮 Giải trí · 💊 Sức khoẻ · 👨‍👩‍👧 Gia đình · 📚 Học tập · 🎁 Quà / hiếu hỉ · 💸 Chuyển cho người khác · ❓ Khác

**Tự gợi ý loại** cho đỡ phải chọn:
- Nội dung chứa `GRAB`, `BE`, `XANH SM` → Đi lại; `SHOPEE`, `LAZADA` → Mua sắm.
- Chuyển cho **cùng người nhận** như lần trước → gợi ý cùng loại lần trước.
- Gợi ý chỉ hiện sẵn, mình vẫn bấm xác nhận hoặc đổi.

## 5. Báo cáo

- **Tháng này chi bao nhiêu**, chia theo loại (biểu đồ tròn).
- So với tháng trước: loại nào tăng mạnh.
- **Ngân sách theo loại** (vd. Ăn uống 4 triệu/tháng): sắp chạm hạn mức thì báo.
- Xuất Excel / CSV.

## 6. Làm theo từng giai đoạn

| Giai đoạn | Tính năng |
|---|---|
| **MVP** | Đọc mail 1 ngân hàng, list theo ngày, chọn loại + ghi chú, lưu database |
| **v2** | Nhiều ngân hàng, tự gợi ý loại, lọc "chưa phân loại", tiền vào |
| **v3** | Báo cáo tháng, ngân sách theo loại, xuất Excel |
| **v4** | Tự đọc mail mới mỗi 15 phút; nhắn **Telegram bot** khi có giao dịch, bấm nút chọn loại ngay trong Telegram |

## 7. Gợi ý công nghệ

**Cách nhanh nhất để thử (không cần server):** Google Apps Script chạy ngay trong tài khoản Google của mình, đọc Gmail (`GmailApp.search`) rồi ghi vào **Google Sheets**. Cột Loại dùng dropdown, cột Ghi chú gõ tay. Đặt trigger chạy mỗi 15 phút. Làm trong 1 buổi là có bản dùng được.

**Bản app thật:**
- **Backend Java:** Spring Boot + thư viện Gmail API cho Java, OAuth2 với quyền `gmail.readonly`.
- **Hoặc web trên Vercel:** Next.js + Supabase (Postgres + đăng nhập). Phù hợp nếu muốn 2 người (vd. vợ chồng) cùng xem và phân loại.
- **Lọc mail:** dùng cú pháp tìm kiếm của Gmail, vd. `from:(địa-chỉ-mail-ngân-hàng) newer_than:7d`.
- **Database:** bảng `transactions` (id, message_id unique, time, amount, description, bank, category_id, note) + bảng `categories`.

### Từ mail tới dữ liệu

```text
Mail:   "TK 1234 GD -280,000VND luc 22/11/2026 19:45. ND: SHOPEEPAY 88812"
Regex:  GD ([+-][\d,]+)VND luc (\S+ \S+)\. ND: (.+)
Ra:     -280000 | 22/11/2026 19:45 | SHOPEEPAY 88812
```

Câu mail trên chỉ là mẫu. Mỗi ngân hàng viết một kiểu, nên mở mail thật rồi viết regex theo.

### Nối với Wind Planner

Wind Planner đã có mục **Chi tiêu** và nhập được file CSV. Vì vậy bản đầu tiên chỉ cần Apps Script ghi ra Google Sheet, xuất CSV rồi nhập vào Wind là có biểu đồ, chưa cần làm app mới.

## 8. Lưu ý bảo mật

- Chỉ xin quyền **đọc** (`gmail.readonly`), không xin quyền gửi / xoá mail.
- Chỉ đọc mail của ngân hàng (lọc theo người gửi), không quét toàn bộ hộp thư.
- Không lưu số tài khoản đầy đủ, chỉ 4 số cuối. Không lưu số dư nếu không cần.
- App Google OAuth để ở chế độ *Testing* (chỉ mình dùng) thì không cần Google duyệt, nhưng token có thể hết hạn sau vài ngày và phải đăng nhập lại. Dùng Apps Script thì không gặp vấn đề này.
- Cẩn thận mail giả mạo ngân hàng: chỉ tin mail đúng địa chỉ người gửi chính thức.

---

**Tài liệu tham khảo:** [Gmail API](https://developers.google.com/workspace/gmail/api/reference/rest)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
