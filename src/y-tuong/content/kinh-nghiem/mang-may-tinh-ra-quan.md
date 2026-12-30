## Vì sao cần làm

Khi mang máy ra quán sửa hay vệ sinh, mình không thể ngồi canh suốt. Linh kiện có thể bị đổi (RAM, card, ổ cứng), BIOS/VBIOS có thể bị flash, hoặc có phần mềm lạ được cài thêm. Cách đơn giản nhất là **ghi lại mọi thứ trước khi mang đi**, rồi **chạy lại sau khi nhận về** để so sánh.

```luong
📸 | Trước khi đi | Chạy `pc-snapshot.bat`
☁️ | Cất kết quả | Điện thoại hoặc cloud
🔧 | Quán sửa | Bạn không cần ngồi canh
🔁 | Nhận về | Chạy lại, tự so sánh
```

## Cách làm

1. **Trước khi mang đi:** chép `pc-snapshot.bat` vào USB (hoặc một thư mục trên máy) rồi nháy đúp để chạy. Script tự xin quyền Administrator.
   - Nên đóng các app nặng và để máy nghỉ 1–2 phút trước khi chạy, để số đo nhiệt độ và tốc độ quạt GPU **lúc nghỉ** chính xác (so với mức quạt 82% hiện tại).
2. Script tạo thư mục `PC-Snapshot\<ngày-giờ>\` nằm cạnh file `.bat`. **Chép thư mục này ra điện thoại hoặc cloud** để quán không đụng được.
3. **Nhận máy về** (hoặc chạy ngay tại quán): chạy lại `pc-snapshot.bat` ở đúng chỗ cũ. Script tự so sánh với **lần chụp đầu tiên** và in ra:
   - 🔴 **Thay đổi cần chú ý:** linh kiện mất hoặc mới xuất hiện, serial / part number / VBIOS / BIOS khác, Windows hoặc kích hoạt thay đổi, ứng dụng hay chương trình khởi động mới.
   - 🟡 **Thông số thay đổi bình thường:** nhiệt độ, quạt, giờ chạy ổ cứng, dung lượng trống, bản cập nhật driver.
4. Mỗi lần mang máy đi sửa một lần mới thì xoá hoặc đổi tên thư mục `PC-Snapshot` cũ, để lần chụp đầu tiên đúng là "trước khi mang đi".

```manhinh
= Ví dụ kết quả so sánh (số liệu giả)
# 🔴 Cần chú ý
! RAM khe 2: serial A1B2… đổi thành 9F0C…
- Chương trình khởi động mới | RemoteHelper
# 🟡 Bình thường
- Nhiệt độ GPU | 48 → 41 °C
- Giờ chạy ổ cứng | 5.210 → 5.214
> [Hỏi quán về dòng đỏ trước khi trả tiền]
```

## Script ghi lại những gì

| Nhóm | Thông tin |
|---|---|
| Windows | Phiên bản, build, trạng thái kích hoạt, kênh license, 5 ký tự cuối key, ngày cài đặt |
| Mainboard & BIOS | Hãng, tên, số serial, phiên bản và ngày BIOS, UUID hệ thống |
| CPU | Tên, số nhân/luồng, socket |
| RAM | Từng thanh nằm ở khe nào, hãng, mã sản phẩm, serial, dung lượng, tốc độ |
| Card RTX 2060 | Serial, UUID, phiên bản VBIOS, driver, nhiệt độ, tốc độ quạt lúc nghỉ, công suất. Toàn bộ `nvidia-smi -q` lưu riêng vào `nvidia-smi-full.txt` |
| Ổ cứng | Model, serial, firmware, tình trạng sức khỏe, nhiệt độ, % hao mòn, số giờ đã chạy, số lỗi đọc/ghi; dung lượng còn trống của từng phân vùng |
| Card mạng | Địa chỉ MAC |
| Phần mềm | Danh sách ứng dụng đã cài (`installed-apps.csv`) và chương trình khởi động cùng Windows, gồm cả tác vụ Task Scheduler chạy lúc đăng nhập/khởi động (`startup-programs.csv`) |

### Các file trong mỗi lần chụp

- `report.txt` – báo cáo dễ đọc
- `snapshot.json` – dữ liệu dùng để so sánh
- `nvidia-smi-full.txt` – thông tin đầy đủ của card NVIDIA
- `installed-apps.csv`, `startup-programs.csv`
- `changes.txt` – kết quả so sánh (từ lần chạy thứ hai trở đi)

```the
= Chụp ảnh thêm bốn chỗ
🧠 | Tem RAM | Cả hai mặt
🎮 | Tem card màn hình | Serial hãng
💽 | Tem ổ cứng | Model và serial
🔩 | Toàn cảnh trong thùng | Vị trí từng món
```

## Lưu ý

- **Serial card GeForce** thường hiện `[N/A]` vì NVIDIA không cho đọc serial trên card dòng consumer. Bù lại có **UUID** và **VBIOS**, cộng thêm Sub-Device ID cho biết hãng sản xuất card. Vẫn nên **chụp ảnh tem serial** trên card, RAM, ổ cứng và mainboard trước khi mang đi.
- **CPU không có serial** đọc được bằng phần mềm. Nếu bị đổi sang một con cùng model thì script không phát hiện được, nên chụp ảnh nắp CPU nếu lo.
- Một số ổ (nhất là ổ qua cổng USB/RAID) không báo nhiệt độ hoặc % hao mòn qua Windows. Khi đó có thể bổ sung bằng **CrystalDiskInfo**.
- "Giờ đã chạy" của ổ cứng tăng nhiều bất thường sau khi nhận về nghĩa là máy đã được bật khá lâu ở quán.
- Ổ USB đang chứa script được bỏ qua để không làm nhiễu kết quả so sánh.

---

**Nguồn:** ghi chép riêng, không có bài gốc để dẫn link.
