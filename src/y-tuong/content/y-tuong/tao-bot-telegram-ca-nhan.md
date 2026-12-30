```luong
= Từ con số 0 tới tin nhắn đầu tiên
🤖 | Tạo bot | Chat với @BotFather, gõ `/newbot`
🔑 | Nhận token | Chìa khoá của bot, giữ kín như mật khẩu
👋 | Nhắn cho bot | Gửi "hi" để bot biết bạn là ai
🆔 | Lấy chat_id | Địa chỉ để bot nhắn lại cho bạn
📨 | Gửi thử | Điện thoại rung là xong
```

## Bot Telegram là gì

Bot là một tài khoản Telegram do chương trình của bạn điều khiển. Bạn nhắn cho nó như nhắn cho người. Chương trình đọc tin, làm việc, rồi trả lời. Mọi ý tưởng trong mục Telegram đều cần bước này trước.

```chat
= Tạo bot với @BotFather
> /newbot
< Alright, a new bot. How are we going to call it?
> Wind trợ lý
< Now let's choose a username. It must end in `bot`.
> wind_tro_ly_2026_bot
< Done! Use this token to access the HTTP API: // `7712345678:AAHk3x...`
```

## Làm từng bước

1. Mở Telegram, tìm **@BotFather** (có dấu tích xanh), gõ `/newbot`, đặt tên. Username phải kết thúc bằng `bot`.
2. Chép **token** vào chỗ kín.
3. Mở chat với **bot của mình** (không phải BotFather), bấm Start, gửi `hi`.
4. Mở `https://api.telegram.org/bot<TOKEN>/getUpdates` trên trình duyệt, tìm `"chat":{"id": ...}`. Số đó là **chat_id**.
5. Gửi thử bằng PowerShell:

```powershell
$t="<TOKEN>"; $c="<CHAT_ID>"
Invoke-RestMethod "https://api.telegram.org/bot$t/sendMessage" -Method Post -Body @{chat_id=$c; text="Xin chao tu may tinh!"}
```

## Chọn nơi chạy bot

| Cách chạy | Hợp với | Điểm cần biết |
|---|---|---|
| **Google Apps Script** | Lịch sáng, chi tiêu, mừng cưới | Miễn phí, tắt máy vẫn chạy. Đọc tin mỗi phút một lần nên trả lời hơi chậm |
| **PowerShell + Task Scheduler** | Báo bật máy, gửi file backup | Chỉ gửi đi, không cần chờ lệnh |
| **Java Spring Boot** (thư viện TelegramBots) | Bot nhiều lệnh, trả lời ngay | Máy chạy bot phải luôn bật |

## Khung dùng chung cho bot nhận lệnh (Apps Script)

Dán vào [script.google.com](https://script.google.com), lưu `TOKEN` và `CHAT_ID` ở **Project Settings → Script Properties**, rồi đặt trigger chạy `docTin` mỗi phút.

```js
function docTin() {
  const kho = PropertiesService.getScriptProperties();
  const api = "https://api.telegram.org/bot" + kho.getProperty("TOKEN");
  let tu = Number(kho.getProperty("OFFSET") || 0);
  const r = JSON.parse(UrlFetchApp.fetch(api + "/getUpdates?offset=" + tu).getContentText());
  for (const u of r.result) {
    tu = u.update_id + 1;
    kho.setProperty("OFFSET", String(tu));
    const m = u.message;
    // Bỏ qua mọi người lạ
    if (!m || !m.text || String(m.chat.id) !== kho.getProperty("CHAT_ID")) continue;
    const tra = xuLy(m.text);   // hàm riêng của từng ý tưởng
    if (tra) UrlFetchApp.fetch(api + "/sendMessage", { method: "post", payload: { chat_id: String(m.chat.id), text: tra } });
  }
}
```

## Lưu ý

- **Mỗi bot chỉ có một chương trình đọc tin.** Hai chương trình cùng gọi `getUpdates` sẽ báo lỗi 409. Muốn nhiều tính năng thì gom vào một bot nhiều lệnh, hoặc tạo nhiều bot.
- **Chỉ xử lý tin từ chat_id của mình.** Ai cũng tìm được bot của bạn.
- **Không đưa token lên Git.** Để trong biến môi trường, file `.env` hoặc Script Properties. Lỡ lộ thì vào BotFather gõ `/revoke`.
- Gửi không quá 1 tin mỗi giây cho một người, nếu không sẽ gặp lỗi 429 ([giới hạn của Telegram](https://core.telegram.org/bots/faq)).

## Việc cần làm

- [ ] Tạo bot, lấy token và chat_id
- [ ] Gửi được tin "Xin chào từ máy tính"
- [ ] Chọn ý tưởng đầu tiên. Dễ nhất: [bot gửi lịch mỗi sáng](#telegram/bot-lich-trinh-moi-sang) hoặc [bot ghi chi tiêu](#telegram/bot-ghi-chi-tieu)
