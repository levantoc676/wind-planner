## Mục tiêu

- Máy **tự bật lúc 5h30** mỗi sáng.
- Nếu đến **6h30** vẫn chưa ai đăng nhập Windows → máy **tự tắt**.
- Bật máy vào giờ khác thì **không bị ảnh hưởng**.

Cách hoạt động: lúc máy tự bật, một task gắn "cờ". Đăng nhập thì cờ bị xoá. Đến 6h30, còn cờ của hôm nay thì tắt máy.

```lotrinh
= Một buổi sáng
5:30 | BIOS bật máy | Task A gắn cờ
5:31–6:29 | Bạn đăng nhập? | Có thì task B xoá cờ, máy chạy tiếp
6:30 | Task C xem cờ | Còn cờ nghĩa là không ai dùng
6:32 | Máy tự tắt | Có 2 phút để huỷ
```

Áp dụng cho PC có mainboard **ASRock B760M PG Lightning/D4**. Hãng khác thì tên mục trong BIOS khác (xem cuối bài).

> Thời gian làm: khoảng 20 phút.

**Thứ tự làm nên theo:** Phần 2 → Phần 3 → Phần 1 (đặt giờ BIOS là giờ test luôn) → Phần 4 (test) → vào BIOS lần nữa đặt 5:30. Như vậy chỉ phải vào BIOS 2 lần.

## Lợi ích và rủi ro

**Lợi ích**

- Ngồi vào bàn là máy đã sẵn sàng, app tự khởi động đã mở xong.
- Tạo thói quen bắt đầu ngày làm việc sớm.
- Vào máy từ xa (UltraViewer…) mà không cần ai bấm nút nguồn.
- Sao lưu, cập nhật có thể chạy sẵn trước giờ dùng.

**Rủi ro**

- Tốn điện vào ngày không dùng → chính là lý do có cơ chế tự tắt.
- Bảo mật: máy bật khi không có người → **bắt buộc đặt mật khẩu Windows, không tự đăng nhập**.
- Quạt, đèn LED lúc 5h30 có thể làm phiền nếu PC để trong phòng ngủ.
- Máy luôn cắm điện chờ bật → nên dùng ổ cắm chống sét hoặc UPS.
- Hao mòn phần cứng: không đáng kể (bật/tắt mỗi ngày một lần là bình thường).

## Phần 1 – Hẹn giờ bật trong BIOS (ASRock B760M)

1. Khởi động lại máy, bấm liên tục **F2** hoặc **Del** khi thấy logo ASRock.
2. Nếu đang ở EZ Mode, bấm **F6** để sang Advanced Mode.
3. Vào **Advanced** → **ACPI Configuration**.
4. **RTC Alarm Power On** → chọn **Enabled** (không chọn "By OS").
5. Điền các ô bên dưới:
   - RTC Alarm Date (Days): **0** (= mỗi ngày)
   - Hour: **5**, Minute: **30**, Second: **0**
6. Nếu có mục **Deep Sleep** → chọn **Disabled**.
7. Bấm **F10** → **Yes** để lưu và khởi động lại.

```manhinh
= Mục cần chỉnh trong BIOS ASRock
# Advanced › ACPI Configuration
- RTC Alarm Power On | Enabled
- RTC Alarm Date (Days) | 0
- Hour : Minute : Second | 5 : 30 : 0
- Deep Sleep | Disabled
> [F10 Lưu và thoát]
```

## Phần 2 – Tắt Fast Startup trong Windows

1. Bấm **Win + R**, gõ `powercfg.cpl`, Enter.
2. Bên trái chọn **Choose what the power buttons do**.
3. Bấm **Change settings that are currently unavailable**.
4. Bỏ tick **Turn on fast startup** → **Save changes**.

> **Quan trọng:** Windows phải **có mật khẩu** và **không bật tự đăng nhập**. Nếu máy tự đăng nhập, hệ thống sẽ hiểu là bạn đang dùng máy và sẽ không bao giờ tự tắt.

## Phần 3 – Tạo cơ chế tự tắt

1. Bấm **Start**, gõ `PowerShell`, chuột phải chọn **Run as administrator**.
2. Copy **toàn bộ** đoạn dưới, dán vào PowerShell, Enter.

**Đoạn lệnh làm gì:**

- Tạo thư mục `C:\ProgramData\AutoBoot` chứa 3 script nhỏ.
- Tạo 3 task trong Task Scheduler (thư mục **AutoBoot**):
  - **A-DanhDau**: mỗi lần máy khởi động, nếu lúc đó là 5h25–5h50 thì tạo file "cờ".
  - **B-HuyCo**: khi có người đăng nhập Windows thì xoá cờ.
  - **C-TatMay**: đúng 6h30, nếu cờ của hôm nay vẫn còn thì báo trước và tắt máy sau 2 phút.
- Không xoá/sửa gì khác trên máy, không kết nối mạng.

```powershell
$dir = "C:\ProgramData\AutoBoot"
New-Item -ItemType Directory -Path $dir -Force | Out-Null

# Script A: danh dau lan bat tu dong
Set-Content -Path "$dir\mark.ps1" -Encoding ASCII -Value @'
$Start = [TimeSpan]"05:25"
$End   = [TimeSpan]"05:50"
$flag  = "C:\ProgramData\AutoBoot\flag"
Remove-Item $flag -Force -ErrorAction SilentlyContinue
$now = (Get-Date).TimeOfDay
if ($now -ge $Start -and $now -le $End) {
    New-Item -ItemType File -Path $flag -Force | Out-Null
}
'@

# Script B: huy co khi dang nhap
Set-Content -Path "$dir\clear.ps1" -Encoding ASCII -Value @'
Remove-Item "C:\ProgramData\AutoBoot\flag" -Force -ErrorAction SilentlyContinue
'@

# Script C: tat may neu khong ai dung
Set-Content -Path "$dir\check.ps1" -Encoding ASCII -Value @'
$flag = "C:\ProgramData\AutoBoot\flag"
if (Test-Path $flag) {
    $made = (Get-Item $flag).LastWriteTime.Date
    Remove-Item $flag -Force
    if ($made -eq (Get-Date).Date) {
        shutdown.exe /s /t 120 /c "May tu bat luc 5h30 nhung khong ai dung. Se tat sau 2 phut. Huy: shutdown /a"
    }
}
'@

# Dang ky 3 task
$ps = "powershell.exe"
$fmt = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "{0}"'
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 5)

Register-ScheduledTask -TaskPath "\AutoBoot\" -TaskName "A-DanhDau" -Force `
  -Trigger (New-ScheduledTaskTrigger -AtStartup) `
  -Action (New-ScheduledTaskAction -Execute $ps -Argument ($fmt -f "$dir\mark.ps1")) `
  -Principal $principal -Settings $settings

Register-ScheduledTask -TaskPath "\AutoBoot\" -TaskName "B-HuyCo" -Force `
  -Trigger (New-ScheduledTaskTrigger -AtLogOn) `
  -Action (New-ScheduledTaskAction -Execute $ps -Argument ($fmt -f "$dir\clear.ps1")) `
  -Principal $principal -Settings $settings

Register-ScheduledTask -TaskPath "\AutoBoot\" -TaskName "C-TatMay" -Force `
  -Trigger (New-ScheduledTaskTrigger -Daily -At "06:30") `
  -Action (New-ScheduledTaskAction -Execute $ps -Argument ($fmt -f "$dir\check.ps1")) `
  -Principal $principal -Settings $settings

Get-ScheduledTask -TaskPath "\AutoBoot\" | Select TaskName, State
```

3. Cuối cùng hiện 3 task trạng thái **Ready** là thành công.

## Phần 4 – Kiểm tra trước khi dùng thật

Thử với mốc giờ gần hiện tại thay vì chờ sáng mai. Ví dụ bây giờ là **14:00**:

1. **Sửa khung giờ đánh dấu:** bấm Start, gõ `Notepad`, chuột phải → **Run as administrator** (Notepad thường không lưu được vào thư mục này), mở `C:\ProgramData\AutoBoot\mark.ps1`, đổi `05:25` → `14:00` và `05:50` → `14:20`, lưu.
2. **Đổi giờ tắt sang 14:15** (PowerShell admin; lệnh chỉ đổi giờ chạy của task C-TatMay):
   ```powershell
   Set-ScheduledTask -TaskPath "\AutoBoot\" -TaskName "C-TatMay" -Trigger (New-ScheduledTaskTrigger -Daily -At "14:15")
   ```
3. **Đổi giờ bật trong BIOS** thành **14:05**, lưu, rồi **Shut down** máy.
4. Máy tự bật lúc 14:05 → **đừng đăng nhập**, để ở màn hình khoá.
5. Khoảng 14:15 máy tự tắt (trễ tối đa 2 phút) → thành công.
6. **Thử trường hợp có người dùng:** lặp lại nhưng đăng nhập trước 14:15 → máy **không** tắt là đúng.

> **Test xong nhớ đổi lại:** `mark.ps1` về `05:25`/`05:50`, task C về `06:30`, BIOS về **5:30**.

```sosanh
= Hai lần thử phải ra kết quả này
Không đăng nhập | Có đăng nhập
Hiện cảnh báo lúc 14:15 | Không hiện gì
Tắt sau 2 phút | Máy chạy bình thường
```

## Phần 5 – Xử lý tình huống

- **Thấy cảnh báo tắt máy nhưng muốn dùng tiếp:** Win + R → gõ `shutdown /a` → Enter (huỷ lệnh tắt đang chờ).
- **Máy không tự bật:** kiểm tra lại Phần 1 (Deep Sleep = Disabled), Fast Startup đã tắt chưa, công tắc nguồn sau thùng máy có bật không.
- **Máy không tự tắt:** mở Task Scheduler → thư mục **AutoBoot** → xem cột *Last Run Result* của từng task (`0x0` là chạy thành công). Kiểm tra Windows có đang tự đăng nhập không.
- **Đã đăng nhập mà 6h30 vẫn hiện cảnh báo tắt máy:** hiếm, xảy ra khi đăng nhập quá nhanh lúc máy vừa bật (task A chạy sau task B nên tạo lại cờ). Gõ `shutdown /a` để huỷ; lần sau chờ khoảng 1 phút sau khi thấy màn hình khoá rồi hãy đăng nhập.
- **Muốn đổi giờ:** đổi đồng bộ 3 chỗ: giờ trong BIOS, khung giờ trong `mark.ps1`, giờ của task C.

## Phần 6 – Gỡ bỏ

PowerShell (admin) – xoá 3 task và thư mục script, không đụng gì khác:

```powershell
Get-ScheduledTask -TaskPath "\AutoBoot\" | Unregister-ScheduledTask -Confirm:$false
Remove-Item "C:\ProgramData\AutoBoot" -Recurse -Force
```

Sau đó vào BIOS chuyển **RTC Alarm Power On** về **Disabled**.

## Mainboard hãng khác

Xem hãng mainboard: PowerShell chạy `Get-CimInstance Win32_BaseBoard | Select Manufacturer, Product`.

| Hãng | Phím vào BIOS | Đường dẫn |
|---|---|---|
| ASUS | Del | Advanced → APM Configuration → Power On By RTC |
| MSI | Del | Settings → Advanced → Wake Up Event Setup → Resume By RTC Alarm |
| Gigabyte | Del | Settings → Platform Power → Resume by Alarm |
| ASRock | F2 / Del | Advanced → ACPI Configuration → RTC Alarm Power On |
| Dell / HP / Lenovo | F2 / F10 / F1 | Power Management → Auto On Time |

Laptop thường không có hẹn giờ bật trong BIOS → chỉ dùng được Task Scheduler với tuỳ chọn *Wake the computer to run this task* (máy phải đang Sleep/Hibernate và cắm sạc).

---

**Tài liệu tham khảo:** [Powercfg](https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
