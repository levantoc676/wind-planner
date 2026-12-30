```luong
= Máy vừa mở là điện thoại biết
💻 | Máy được bật hoặc mở khoá | Windows ghi nhận
⚙️ | Task Scheduler gọi script | Chạy ngầm
📨 | Script nhắn Telegram | Kèm giờ, tên máy
📱 | Bạn biết ngay | Kể cả đang ở chỗ làm
```

## Vấn đề

Đi làm cả ngày, muốn biết máy tính ở nhà của mình có ai mở không và mở lúc nào.

```chat
= Ví dụ một ngày
# 10:32
< 💻 PC vừa được **BẬT** lúc 10:32:05
# 10:33
< 🔓 PC vừa được **MỞ KHOÁ** lúc 10:33:11
> /lock
< 🔒 Đã khoá máy.
```

## Phần nào đã có, phần nào còn thiếu

```manhinh
= Tiến độ
[x] Báo khi máy bật | đã có script
[x] Báo khi máy thức dậy | đã có script
[ ] Báo khi mở khoá màn hình | thêm một trigger
[ ] Xem `/status`, khoá máy `/lock` từ xa | cần bot nhận lệnh
```

Bước cài đặt và file tải về nằm ở bài [Theo dõi ai đã dùng máy](#yt-may-tinh/theo-doi-ai-dung-may-tinh). Bài này ghi phần **mở rộng**.

## Thêm báo khi mở khoá

1. `Win + R` → `taskschd.msc` → **Create Task**.
2. **Triggers → New → On workstation unlock**.
3. **Actions → Start a program**: `powershell`, tham số `-WindowStyle Hidden -ExecutionPolicy Bypass -File "đường-dẫn\mo-khoa.ps1"`.
4. File `mo-khoa.ps1` chép từ script báo bật máy, đổi câu chữ thành "PC vừa được MỞ KHOÁ".

## Lệnh điều khiển từ xa

| Lệnh | Việc máy làm | Câu lệnh Windows |
|---|---|---|
| `/lock` | Khoá màn hình | `rundll32.exe user32.dll,LockWorkStation` |
| `/status` | Báo CPU, RAM, thời gian đã bật | `Get-CimInstance Win32_OperatingSystem` |
| `/screenshot` | Chụp màn hình rồi gửi | PowerShell + `sendPhoto` |

`/lock` và `/screenshot` phải chạy trong phiên của người đang đăng nhập. Chạy bằng tài khoản SYSTEM thì không có tác dụng.

## Lưu ý

- Bot nhận lệnh là **có quyền trên máy**. Chỉ xử lý đúng chat_id của mình và chỉ cho phép vài lệnh cố định, không nhận câu lệnh tự do.
- Chỉ cài trên **máy của mình**. Nếu người nhà cũng dùng máy đó, nên nói cho họ biết, nhất là khi bật chụp màn hình: ảnh có thể dính tin nhắn riêng của họ.
- Cách chặn tận gốc là tạo tài khoản Windows riêng cho người khác và đổi mật khẩu của mình.

## Xong khi

- [ ] Khoá rồi mở khoá máy, điện thoại nhận tin
- [ ] `/lock` khoá được máy; người khác nhắn `/lock` thì không

---

**Tài liệu tham khảo:** [Telegram Bot API](https://core.telegram.org/bots/api)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
