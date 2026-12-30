```luong
= Bốn bước của công cụ
🔍 | Quét và khớp | Đọc mã phần cứng (HWID)
📦 | Giải nén gói | Chỉ lấy driver cần dùng
✅ | Cài đặt | Kiểm tra chữ ký rồi cài
🎉 | Hoàn tất | Báo cái nào xong, cái nào lỗi
```

## Vấn đề

Cài lại Windows xong thường **mất Wi-Fi vì thiếu driver mạng**, mà muốn tải driver mạng thì lại cần mạng. Người đi sửa máy gặp việc này suốt.

```sosanh
Bây giờ | Với bộ cài offline
Phát mạng từ điện thoại qua cáp USB | Cắm USB, không cần mạng
Tra tên máy, tìm từng driver trên web hãng | Tự nhận ra máy, chọn sẵn driver
Cài nhầm thì màn hình lỗi | Khớp theo HWID nên ít nhầm
```

## Giao diện bản đang làm

![Driver Offline Install All in 1](images/may-tinh/driver-offline-all-in-1.jpg)

## Tính năng

- Một file EXE chứa sẵn kho driver WHQL chính hãng (1068 gói), cài hoàn toàn offline.
- Quét theo HWID, nhận ra CPU, mainboard hoặc model laptop, VGA, bản Windows.
- Tự tìm driver còn thiếu, chọn sẵn, cài một chạm.
- Chia nhóm: Wi-Fi/LAN, VGA, âm thanh, COM và LPT, USB và camera, vân tay, touchpad, Bluetooth, chipset.
- Công cụ kèm: sao lưu driver, trích xuất gói, thêm INF, mở Device Manager, nhật ký trực tiếp, chế độ tối.

## HWID là gì

Mỗi linh kiện có một mã, giống biển số xe. Ví dụ `PCI\VEN_8086&DEV_2723`: `VEN_8086` là hãng Intel, `DEV_2723` là đời card. File `.inf` của driver ghi sẵn nó hỗ trợ những mã nào. Công cụ chỉ việc **ghép hai bên**.

Tự xem trên máy mình:

```powershell
# Thiết bị đang lỗi hoặc thiếu driver
Get-PnpDevice -PresentOnly | Where-Object Status -ne 'OK' | Select-Object FriendlyName, InstanceId

# Sao lưu mọi driver đang có (nên làm trước khi cài lại Windows)
pnputil /export-driver * D:\DriverBackup

# Cài lại từ bản sao lưu
pnputil /add-driver D:\DriverBackup\*.inf /subdirs /install
```

Hai lệnh `pnputil` cần chạy bằng quyền Admin, và thư mục phải có sẵn. Đây đã là bản tối giản của ý tưởng cho **chính máy của mình**.

## Tiến độ

```manhinh
= Đã ghi: 60%
~ Tổng thể | 60
- Mục tiêu | Thay hẳn Snappy Driver, Easy WanDriver
```

## Thứ tự nên làm tiếp

```lotrinh
Trước | Driver mạng | Có mạng là cứu được phần còn lại
Tiếp | Chipset, âm thanh, touchpad | Hay thiếu nhất trên laptop
Sau | VGA | Nặng và ra bản mới liên tục
Cuối | Vân tay, camera | Nhiều hãng, khó thử hết
```

## Lưu ý

- Luôn tạo **điểm khôi phục** trước khi cài.
- Chỉ dùng driver có chữ ký. Không tắt kiểm tra chữ ký của Windows để cài cho được.
- Driver là của từng hãng. Trước khi **phát cho người khác**, xem giấy phép có cho phân phối lại không.
- Một file EXE quá lớn mở rất chậm. Có thể tách app và kho driver thành hai phần trên cùng USB.

## Xong khi

- [ ] Cài Windows mới, rút mạng, chạy công cụ, có Wi-Fi
- [ ] Thử trên ít nhất 3 máy khác hãng
- [ ] Cài lỗi thì quay lại được trạng thái trước

---

**Tài liệu tham khảo:** [PnPUtil, ví dụ lệnh](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/pnputil-examples)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
