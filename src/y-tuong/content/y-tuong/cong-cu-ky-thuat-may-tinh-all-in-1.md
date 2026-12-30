```sosanh
= Đi sửa một cái máy
Bây giờ | Với công cụ All in 1
CPU-Z xem cấu hình | Mở một cửa sổ
CrystalDiskInfo xem ổ cứng | Mọi thứ nằm sẵn trong menu
Tool khác để dọn rác, cài driver | Xuất luôn phiếu tình trạng máy
```

## Vấn đề

Kiểm tra một cái máy phải mở 5–6 phần mềm rời, mỗi cái một kiểu. Làm xong cũng không có gì để đưa cho chủ máy xem.

## Giao diện tham khảo

Tham khảo Bạch Tịnh Phong Tool Pro ([bài giới thiệu BTP Tool](https://www.thuthuatblogspot.com/2026/02/btp-tool-cong-cu-fix-loi-may-tinh-may-in.html)).

> Đây là trang của bên thứ ba, chỉ để xem tính năng. File tải ở đó chưa được kiểm tra, và công cụ có phần kích hoạt Windows/Office không nên dùng.

![Công cụ kỹ thuật máy tính](images/may-tinh/cong-cu-ky-thuat-may-tinh.png)

## Các nhóm chức năng

```the
📊 | Xem cấu hình | CPU, RAM, GPU, ổ cứng, mainboard, BIOS, serial
🩺 | Chẩn đoán | Bàn phím, loa, camera, tốc độ ổ, laptop đã sửa chưa
🔧 | Sửa lỗi Windows | Quét file hệ thống, mạng, máy in
💿 | Driver | Thiếu gì cài nấy
🧹 | Dọn dẹp, tối ưu | File rác, phần mềm khởi động cùng máy
📥 | Cài phần mềm | Chọn bộ, cài một lượt
💾 | Sao lưu, USB boot | Chép dữ liệu trước khi cài lại
🛡️ | Bảo mật | Trạng thái Defender, tường lửa
```

Thêm: đồng hồ CPU/RAM theo thời gian thực, xuất Excel và PDF, kiểm tra key Windows và Office, nhiều theme (Ngọc Bích, Lục Bảo, Hoàng Kim, Đêm Xanh), song ngữ Việt / Anh, ô tìm nhanh.

## Bản 1 nên gọn: phiếu tình trạng máy

```manhinh
= Phiếu kiểm tra (số liệu ví dụ)
- Máy | Laptop A, i5, 16 GB RAM
~ Ổ C đã dùng | 91 | 91%
! Ổ C sắp đầy | nên dọn
[x] Bàn phím, loa, camera | tốt
[ ] Driver âm thanh | đang thiếu
> [Xuất PDF] [Sao chép]
```

Một tờ phiếu rõ ràng đã giúp được người sửa máy, và làm nhanh hơn nhiều so với 40 chức năng.

## Bên dưới chỉ là lệnh Windows

| Chức năng | Lệnh có sẵn |
|---|---|
| Cấu hình máy | `Get-ComputerInfo`, `Get-CimInstance Win32_Processor` |
| Sức khoẻ ổ cứng | `Get-PhysicalDisk`, `Get-StorageReliabilityCounter` |
| Pin laptop | `powercfg /batteryreport` |
| Sửa file hệ thống | `DISM /Online /Cleanup-Image /RestoreHealth` rồi `sfc /scannow` |
| Phần mềm khởi động cùng máy | `Get-CimInstance Win32_StartupCommand` |

Phần khó là **gom lại, giải thích bằng tiếng dễ hiểu và không làm hỏng máy**.

## Làm theo giai đoạn

```lotrinh
Bản 1 | Xem cấu hình, xuất phiếu | Chỉ đọc, không thay đổi gì trên máy
Bản 2 | Thử bàn phím, loa, camera | Vẫn chưa đụng vào hệ thống
Bản 3 | Cài phần mềm, driver | Ghép hai ý tưởng bên dưới
Bản 4 | Dọn dẹp, sửa lỗi | Bắt buộc có điểm khôi phục và nút hoàn tác
```

## Lưu ý

- Chức năng nào **thay đổi máy** phải nói rõ sẽ làm gì và hỏi trước.
- Tránh "dọn registry" và "tối ưu một chạm": lợi ít, dễ gây lỗi.
- App xin quyền Admin mà chưa ký số thì hay bị phần mềm diệt virus cảnh báo.
- Tham khảo cách sắp xếp thôi, giao diện và tên nên là của riêng mình.

Ghép với: [bộ cài driver offline](#yt-may-tinh/driver-offline-install-all-in-1) · [script .bat cài phần mềm](#yt-may-tinh/script-bat-cai-phan-mem)
