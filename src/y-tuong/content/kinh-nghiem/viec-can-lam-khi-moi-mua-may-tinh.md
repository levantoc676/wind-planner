```lotrinh
= Làm theo thứ tự này
Trong ngày | Kiểm tra hàng | Còn đổi trả được
Ngày đầu | Lưu mốc gốc, cập nhật | `pc-snapshot`, Windows Update
Ngày 2 | Dọn, chia ổ, bảo mật | Trước khi chép dữ liệu vào
Ngày 3 | Cài phần mềm, sao lưu | Một lệnh `winget`
```

## 1. Kiểm tra ngay khi nhận máy (càng sớm càng tốt, còn đổi trả được)

- **Ngoại hình:** vết xước, móp, ốc vít có dấu bị mở, tem bảo hành còn nguyên.
- **Cấu hình đúng như đã mua:** mở *Settings → System → About* hoặc chạy `dxdiag` để xem CPU, RAM, card màn hình, rồi đối chiếu với hoá đơn.
- **Ổ cứng mới thật:** dùng **CrystalDiskInfo** xem *Power On Hours* và *Power On Count*. Máy mới thì cả hai phải rất thấp (vài giờ, vài lần bật).
- **Màn hình:** mở ảnh toàn màu trắng, đen, đỏ, xanh lá, xanh dương để tìm điểm chết và hở sáng.
- **Bàn phím, touchpad, loa, mic, webcam, mọi cổng USB/HDMI/sạc, Wi-Fi, Bluetooth.**
- **Pin (laptop):** chạy `powercfg /batteryreport` rồi mở file `battery-report.html`. So *Full charge capacity* với *Design capacity*: máy mới thì hai số này phải gần bằng nhau.
- **Windows có bản quyền:** *Settings → System → Activation* phải ghi *Active*.
- **Giữ lại** hoá đơn, phiếu bảo hành, hộp. Chụp ảnh tem serial của máy.

```sosanh
= Đọc CrystalDiskInfo và pin
Máy mới thật | Đáng nghi, hỏi lại chỗ bán
Giờ chạy ổ cứng: vài giờ | Vài trăm giờ trở lên
Số lần bật: vài lần | Vài trăm lần
Pin còn gần 100% thiết kế | Pin đã tụt rõ rệt
```

## 2. Lưu "mốc gốc" của máy

Chạy [`pc-snapshot.bat`](#kn-may-tinh/mang-may-tinh-ra-quan) một lần để ghi lại serial linh kiện, BIOS và tình trạng ổ cứng lúc máy còn mới. Lưu thư mục kết quả ra cloud. Sau này mang máy đi bảo hành hay sửa chữa thì có cái để so.

## 3. Cập nhật

1. **Windows Update:** chạy nhiều lần cho tới khi hết bản cập nhật, tính cả mục *Optional updates*.
2. **Driver:** tải từ trang của hãng máy. Card NVIDIA thì cài driver mới nhất từ NVIDIA.
3. **BIOS:** chỉ cập nhật khi hãng có bản sửa lỗi liên quan tới máy mình, và làm khi máy đang cắm sạc.

## 4. Dọn và thiết lập

- **Gỡ phần mềm cài sẵn** không dùng (bản dùng thử antivirus, game, app quảng cáo). Xem bài [Rà soát phần mềm](#kn-may-tinh/ra-soat-phan-mem).
- **Chia ổ đĩa** trước khi cài nhiều thứ. Xem bài [Phân chia ổ đĩa hợp lý](#kn-may-tinh/phan-chia-o-dia).
- **Bảo mật:**
  - Đặt mã PIN, bật *Find my device*.
  - Nếu máy có BitLocker hoặc *Device encryption* thì **lưu recovery key** (vào tài khoản Microsoft hoặc in ra). Mất key là mất dữ liệu.
  - *Windows Security* có sẵn là đủ dùng, không cần cài thêm antivirus.
- **Tiện dụng:**
  - Hiện đuôi file (*File Explorer → View → Show → File name extensions*).
  - Chọn chế độ nguồn *Best performance* khi cắm sạc.
  - Tắt các chương trình khởi động không cần trong *Task Manager → Startup apps*.

## 5. Cài phần mềm hàng loạt bằng `winget`

Mở *Terminal* (Admin) rồi cài một lần cả bộ, khỏi phải tải từng file:

```powershell
winget install -e --id Google.Chrome
winget install -e --id 7zip.7zip
winget install -e --id Git.Git
winget install -e --id EclipseAdoptium.Temurin.21.JDK
winget install -e --id JetBrains.IntelliJIDEA.Community
winget install -e --id Microsoft.VisualStudioCode
winget install -e --id Docker.DockerDesktop
```

Tìm ID của phần mềm khác bằng lệnh `winget search <tên>`. Về sau, `winget upgrade --all` sẽ cập nhật tất cả cùng lúc.

```manhinh
= Bảng tự kiểm tra
[ ] Cấu hình khớp hoá đơn
[ ] Màn hình không có điểm chết
[ ] Mọi cổng và phím đều chạy
[ ] Windows ghi Active
[ ] Đã chụp tem serial
[ ] Đã lưu recovery key của BitLocker
! Mất recovery key là mất dữ liệu
```

## 6. Chốt lại

- Tạo **điểm khôi phục**: *Create a restore point → Create*.
- Thiết lập **sao lưu**: OneDrive hoặc Google Drive cho tài liệu, ổ ngoài cho dữ liệu lớn.
- Ghi lại những gì đã cài vào trang này, để lần sau mua máy mới chỉ việc làm lại theo danh sách.

---

**Tài liệu tham khảo:** [WinGet](https://learn.microsoft.com/en-us/windows/package-manager/winget/)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
