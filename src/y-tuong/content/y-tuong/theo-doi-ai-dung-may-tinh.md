```luong
= Hai lớp ghi lại
💻 | Máy được bật | Lúc bạn đi làm
📜 | Windows tự ghi | Event Log, xem lại buổi tối
📨 | Script nhắn Telegram | Biết ngay trong giờ làm
🔍 | Đối chiếu hai bên | Lệch nhau là có vấn đề
```

```chat
= Tin nhận được trên điện thoại
# 10:32
< PC vua duoc BAT / danh thuc luc 10:32:05 21/11/2026
```

## Vấn đề

Tôi đi làm cả ngày, tối về mới dùng máy tính. Trong lúc tôi đi làm, tôi muốn biết **có ai đã sử dụng máy tính của tôi và làm gì**.

Người đó có thể biết mật khẩu PC của tôi, nên đặt mật khẩu không giải quyết được. Tôi chỉ muốn **hiển thị log ra đâu đó**, ghi lại **thời điểm bật máy và thời điểm tắt máy**.

## Ý tưởng

Windows đã tự ghi giờ bật/tắt máy vào Event Log. Việc cần làm chỉ là **lọc các sự kiện đó ra cho dễ đọc**. Sau đó có thể **báo về điện thoại** để người kia không xoá được.

| Phần | Làm gì | Trạng thái |
|---|---|---|
| 1. File lịch sử bật/tắt máy | Script đọc Event Log và ghi ra file txt dễ đọc | Đã có script |
| 2. Báo về Telegram | Mỗi lần máy bật hoặc thức dậy thì gửi tin nhắn về điện thoại | Đã có script, đang cài |

## Phần 1 – File lịch sử bật/tắt máy

Tải [`cai-dat-lich-su-bat-may.bat`](files/cai-dat-lich-su-bat-may.bat) và nháy đúp **một lần**. Không cần quyền Admin. Script sẽ:

1. Tạo thư mục `C:\PowerLog`
2. Tạo script `C:\PowerLog\lich-su.ps1`
3. Tạo shortcut **"Lich su bat may"** trên Desktop
4. Mở lịch sử lần đầu để xem thử

Từ lần sau chỉ cần nháy đúp vào shortcut. Script hỏi số ngày muốn xem:

```
Xem lich su bao nhieu ngay gan nhat? (1-30, Enter = 7)
```

- Bấm Enter thì xem 7 ngày.
- Nhập số từ 1 đến 30 thì xem đúng số ngày đó. Nhập 1 là xem hôm nay.
- Nhập sai (chữ, số âm, quá 30…) thì báo lỗi và hỏi lại.

Kết quả mở bằng Notepad:

```
LICH SU BAT/TAT MAY - 7 ngay (15/11/2026 -> 21/11/2026)
============================================================
2026-11-21  07:50:12   TAT MAY
2026-11-21  10:32:05   BAT MAY      <- có người bật lúc tôi đi làm
2026-11-21  11:15:40   TAT MAY
```

Các sự kiện được lọc:

| Nhãn | Nguồn (Event Log → System) |
|---|---|
| BAT MAY | Kernel-General, ID 12 |
| TAT MAY | Kernel-General, ID 13 |
| THUC DAY (tu che do ngu) | Power-Troubleshooter, ID 1 |
| Vao che do ngu | Kernel-Power, ID 42 |
| Tat dot ngot | Kernel-Power, ID 41 |
| **!!! CO NGUOI XOA LOG** | Eventlog, ID 104 |

> Người biết mật khẩu vẫn có thể xoá Event Log, nhưng việc xoá log cũng để lại dòng **CO NGUOI XOA LOG**.

## Phần 2 – Báo về điện thoại qua Telegram

### Lợi ích

- **Biết ngay trong giờ làm.** Máy vừa bật là điện thoại rung, không phải đợi đến tối.
- **Người kia không xoá được.** Tin nhắn nằm trên điện thoại, không nằm trên máy tính.
- **Họ khó nhận ra.** Script chạy ẩn, không hiện cửa sổ nào.
- **Miễn phí, dễ làm.** Tạo bot mất 2 phút, không phải cài thêm phần mềm.
- **Lịch sử lưu mãi.** Kéo lên trong khung chat là xem lại được.
- **Dễ mở rộng.** Sau này có thể báo thêm khi đăng nhập sai, mở khoá màn hình, ứng dụng đang chạy, chụp màn hình…

### Hạn chế

- Máy bật mà không có mạng thì tin không đến được. Vẫn nên giữ Phần 1 để đối chiếu.
- Người rành máy có thể xoá task trong Task Scheduler. Nhưng file log có lần bật máy mà Telegram không có tin báo thì chính điều đó đã là dấu hiệu bất thường.
- Phải giữ kín token của bot.

### Cách làm

Cần khoảng 10 phút. Bước 1–2 làm trên điện thoại cũng được, các bước còn lại làm trên máy tính.

#### Bước 1 – Tạo bot, lấy token

1. Mở Telegram, tìm **@BotFather** (chọn tài khoản có dấu tích xanh), bấm **Start**, gõ `/newbot`.
2. BotFather hỏi lần lượt:
   - **Tên hiển thị:** đặt gì cũng được, vd. `wind_pc_canh_bao_bat_may_bot`. Sau này đổi được.
   - **Username:** phải kết thúc bằng `bot`, dài 5–32 ký tự, chỉ gồm chữ không dấu, số và `_`, chưa ai dùng. Nếu bị báo *"already taken"* thì thêm số, vd. `wind_pc_canh_bao_2026_bot`.
3. BotFather trả về **token** (sau dòng *"Use this token to access the HTTP API"*), dạng `7712345678:AAHk3xY9abc...`. **Lưu lại, không đưa cho ai.**

#### Bước 2 – Lấy chat_id

1. Bấm vào link `t.me/<username>_bot` trong tin của BotFather để mở chat **với bot của mình**, bấm **Start**, gửi `hi`.
2. Mở trình duyệt, vào (thay `<TOKEN>`, xoá cả dấu `< >`):
   ```
   https://api.telegram.org/bot<TOKEN>/getUpdates
   ```
3. Tìm đoạn `"chat":{"id":123456789,...}`: con số đó là **chat_id**. chat_id không cần giấu, chỉ có nó thì không ai làm được gì.

> Nếu trang hiện `{"ok":true,"result":[]}` nghĩa là bot chưa nhận tin nào. Thường do nhắn "hi" cho **@BotFather** thay vì cho bot của mình. Nhắn đúng bot rồi tải lại trang.
> Nếu báo `401 Unauthorized` thì token sai.

#### Bước 3 – Thử gửi tin

Mở **PowerShell** (không cần Admin), thay token và chat_id:

```powershell
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
Invoke-RestMethod "https://api.telegram.org/botTOKEN_CUA_BAN/sendMessage" -Method Post -Body @{chat_id='CHAT_ID_CUA_BAN'; text='Test tu PC'}
```

Điện thoại nhận được **"Test tu PC"** thì làm tiếp.

#### Bước 4 – Tạo script gửi tin

1. Tạo một thư mục cố định, vd. `E:\dev\personal\telegram-pc-notification\`.
2. Mở Notepad, dán đoạn sau, thay token và chat_id (giữ nguyên dấu nháy đơn):
   ```powershell
   [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
   $token = 'TOKEN_CUA_BAN'
   $chat  = 'CHAT_ID_CUA_BAN'
   $msg   = "PC vua duoc BAT / danh thuc luc $(Get-Date -Format 'HH:mm:ss dd/MM/yyyy')"
   for ($i=0; $i -lt 10; $i++) {   # thử lại vì lúc mới bật mạng có thể chưa sẵn sàng
     try { Invoke-RestMethod "https://api.telegram.org/bot$token/sendMessage" -Method Post -Body @{chat_id=$chat; text=$msg}; break }
     catch { Start-Sleep 15 }
   }
   ```
3. **File → Save As** → *Save as type:* **All files (\*.\*)** → tên `telegram-pc-notification.ps1` → lưu vào thư mục trên.
4. Chạy thử: `powershell -ExecutionPolicy Bypass -File E:\dev\personal\telegram-pc-notification\telegram-pc-notification.ps1`. Điện thoại nhận tin "PC vua duoc BAT..." là đúng.

> Chữ trong script viết **không dấu** là cố ý: Notepad lưu file theo cách khiến PowerShell trên Windows đọc sai tiếng Việt có dấu.

#### Bước 5 – Cài tự động (chạy 1 lần)

Tải [`telegram-pc-notification.bat`](files/telegram-pc-notification.bat), đặt **cùng thư mục và cùng tên** với file `.ps1`:

```
E:\dev\personal\telegram-pc-notification\
├── telegram-pc-notification.bat
└── telegram-pc-notification.ps1   <- script ở Bước 4, có token + chat_id
```

Nháy đúp file `.bat`, bấm **Yes** khi Windows xin quyền Admin. Script tự làm:

1. Kiểm tra có file `.ps1` cùng tên cùng thư mục chưa (chưa có thì báo lỗi).
2. **Tắt Fast Startup** (`powercfg /h off`). Khi Fast Startup bật, "Shut down" thực chất là ngủ đông, nên task "khi khởi động" sẽ không chạy.
3. Tạo task **BaoBatMay**: gửi tin mỗi khi máy khởi động (chạy ngầm bằng SYSTEM, kể cả chưa ai đăng nhập).
4. Tạo task **BaoThucDay**: gửi tin mỗi khi máy thức dậy từ chế độ ngủ.
5. Hỏi có **khoá file `.ps1`** không. Chọn `Y` thì chỉ SYSTEM và Admin đọc được token; muốn sửa token sau này phải mở Notepad bằng quyền Admin.
6. Chạy thử task ngay: điện thoại nhận tin "PC vua duoc BAT...".

**Chỉ cần chạy 1 lần.** Task được lưu hẳn trong Windows. Chỉ chạy lại khi:
- Task bị xoá (không thấy `BaoBatMay` / `BaoThucDay` trong Task Scheduler).
- Cài lại / reset Windows, hoặc sau bản cập nhật lớn (có thể tự bật lại Fast Startup).
- Đổi tên hoặc di chuyển thư mục (chuyển cả 2 file rồi chạy lại).

Đổi token thì **không cần** chạy lại, chỉ sửa trong file `.ps1`. Chạy lại nhiều lần cũng không sao, task cũ bị ghi đè, không bị báo đôi.

> **Không** đổi tên, di chuyển hay xoá thư mục chứa script sau khi cài, vì task trỏ thẳng vào đó.

#### Bước 6 – Kiểm tra

1. `Win + R` → `taskschd.msc` → **Task Scheduler Library**: có `BaoBatMay` và `BaoThucDay`. Chuột phải → **Run** thì điện thoại nhận tin.
2. **Restart** máy: sau khoảng 30 giây đến 1 phút có tin.
3. **Sleep**, đợi 1 phút rồi bật lại: có tin.

#### Lỗi thường gặp

| Hiện tượng | Nguyên nhân / cách sửa |
|---|---|
| `401 Unauthorized` | Token sai. Copy lại, kiểm tra không thừa dấu cách |
| `400 Bad Request: chat not found` | chat_id sai, hoặc chưa bấm **Start** với bot |
| *"Could not create SSL/TLS secure channel"* | Thiếu dòng `Tls12` ở đầu script |
| `.bat` báo *"Khong tim thay ...ps1"* | File `.ps1` chưa nằm cùng thư mục, hoặc khác tên với file `.bat` |
| Chạy tay có tin, restart thì không | Kiểm tra Fast Startup đã tắt chưa; xem cột *Last Run Result* trong Task Scheduler |
| Máy không có mạng | Tin không đến được; đối chiếu với file log ở Phần 1 |

#### Gỡ bỏ

PowerShell (Admin):
```powershell
schtasks /delete /tn "BaoBatMay" /f
schtasks /delete /tn "BaoThucDay" /f
powercfg /h on
```

### Lộ token thì sao?

**Không hack được vào máy tính.** Token chỉ là chìa khoá của con bot, mà bot nằm trên máy chủ Telegram. Script chỉ **gửi tin đi**, không nhận hay chạy lệnh nào từ Telegram.

| Không làm được | Làm được |
|---|---|
| Vào máy tính của tôi | Gửi tin giả dưới tên bot (gây hoang mang, gửi link lừa đảo) |
| Vào tài khoản Telegram, đọc chat khác, danh bạ | **Xoá tin cảnh báo** bot đã gửi (trong vòng 48 giờ) – rủi ro đáng lo nhất |
| Đọc lại lịch sử tin bot đã gửi | Đổi tên, mô tả, ảnh bot, hoặc làm bot ngừng hoạt động |
| | Đọc tin tôi gửi cho bot (chỉ có "hi") |

**Rủi ro thật:** token nằm ngay trong file `.ps1` trên máy mà người kia dùng được. Cách giảm rủi ro:
- Chọn `Y` ở bước khoá file khi chạy `.bat` (hoặc tự chạy `icacls "<đường dẫn .ps1>" /inheritance:r /grant:r SYSTEM:F Administrators:F`). Cách này chặn được người dùng thường, nhưng người đăng nhập bằng tài khoản Admin và rành máy vẫn gỡ được.
- Nghi bị lộ: chat **@BotFather** → `/revoke` để huỷ token cũ, lấy token mới, sửa trong `.ps1`.
- Luôn **đối chiếu với file log Phần 1**: Telegram trống nhưng log có **BAT MAY** trong giờ đi làm nghĩa là có người động vào.

## Xem thêm: người đó đã làm gì

- **File vừa mở:** `Win + R` → `shell:recent`, sắp xếp theo *Date modified*.
- **Ứng dụng vừa chạy:** `C:\Windows\Prefetch` (cần quyền Admin), sắp xếp theo *Date modified*.
- **Web đã vào:** `Ctrl + H` trong trình duyệt (không có nếu người đó dùng ẩn danh).
- **Đăng nhập / mở khoá:** Event Viewer → Security, ID **4624** (đăng nhập), **4625** (sai mật khẩu), **4800/4801** (khoá/mở khoá; mặc định bị tắt, bật bằng `auditpol /set /subcategory:"Other Logon/Logoff Events" /success:enable /failure:enable`).
