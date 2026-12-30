```luong
= File quan trọng có thêm một bản ở ngoài
💾 | File trên máy | Excel, database nhỏ
🗜️ | Nén, đặt mật khẩu | Bằng 7-Zip
🤖 | Bot gửi lên | Mỗi tối, tự động
📦 | Channel riêng tư | Có lịch sử theo ngày
```

## Vấn đề

Ổ cứng hỏng hoặc lỡ tay xoá là mất file. Mua thêm dung lượng đám mây thì tốn tiền cho vài file nhỏ.

```chat
= Channel "Kho backup"
# Thứ Tư, 22:00
< 📎 `backup-2026-12-30.7z` (3,2 MB) // DanhSachBanBe.xlsx, wind-data.json
# Thứ Năm, 22:00
< 📎 `backup-2026-12-31.7z` (3,2 MB)
```

## Hợp và không hợp

```sosanh
Không hợp | Hợp
Ảnh, video nhiều GB | File Excel, ghi chú
Bản sao duy nhất | Bản sao **thứ hai** hoặc thứ ba
Giấy tờ tuỳ thân để trần | File đã nén kèm mật khẩu
```

## Làm từng bước

1. Tạo **channel private**, thêm bot làm **admin** có quyền đăng bài.
2. Đăng một tin trong channel, mở `getUpdates` để lấy chat_id. Số này bắt đầu bằng `-100`.
3. Tạo script `backup.ps1`:

```powershell
$token = $env:TG_TOKEN; $chat = $env:TG_BACKUP_CHAT; $mk = $env:BACKUP_PASS
$file  = "$env:TEMP\backup-$(Get-Date -Format yyyy-MM-dd).7z"
& "C:\Program Files\7-Zip\7z.exe" a -mhe=on "-p$mk" $file "D:\personal\QuanTrong\*"
if ((Get-Item $file).Length -gt 49MB) { Write-Error "File qua 50 MB, can chia nho"; exit 1 }
curl.exe -s -F "chat_id=$chat" -F "document=@$file" "https://api.telegram.org/bot$token/sendDocument"
Remove-Item $file
```

4. Đặt Task Scheduler chạy mỗi tối, chọn thêm **Run task as soon as possible after a scheduled start is missed** phòng khi máy tắt.

## Giới hạn cần nhớ

| Việc | Giới hạn của bot |
|---|---|
| Bot gửi file lên | 50 MB mỗi file |
| Bot tải file về | 20 MB mỗi file (bạn vẫn tải tay bằng app được) |

File lớn hơn thì chia nhỏ: thêm `-v45m` vào lệnh 7z rồi gửi từng phần. Số liệu theo [trang hỏi đáp của Telegram](https://core.telegram.org/bots/faq).

## Lưu ý

- Mất tài khoản Telegram là mất kho này. Vì vậy chỉ coi là **bản phụ**.
- Nhớ mật khẩu file nén. Quên là không mở lại được.
- Backup chưa thử khôi phục thì chưa tính là backup.

## Xong khi

- [ ] Ba tối liền có file mới
- [ ] Tải một file về, giải nén và mở được
