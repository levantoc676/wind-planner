## NetLive là gì

Tool nhỏ viết bằng **PowerShell**, dùng trên Windows: hiện trực tiếp máy đang kết nối mạng tới đâu (chương trình nào, IP nào, cổng nào) và cho **chặn IP hoặc dải IP** bằng Windows Firewall.

- Nguồn: **Loki Hames** chia sẻ miễn phí trên một group Facebook (20/11/2026), tên gốc "BLOCK NET".
- Mình đã đọc toàn bộ mã nguồn: không có mã độc, không tự chạy cùng Windows, không gửi dữ liệu về cho tác giả.
- Mã nguồn lưu ở repo private `levantoc676/netlive`.

```luong
👀 | Nhìn | Chương trình nào nối đi đâu
🏷️ | Nhận diện | IP của Google hay của ai
⏳ | Theo dõi | Vài tiếng tới một ngày
⛔ | Chặn | Bằng Windows Firewall
```

## Cài đặt

Chỉ cần 2 file đặt chung một thư mục, ví dụ `E:\dev\opensource\NetLive\`:

| File | Vai trò |
|---|---|
| `Start.bat` | File khởi động: xin quyền Admin rồi chạy PowerShell ở chế độ ẩn |
| `netlive_gui.ps1` | Toàn bộ chương trình |

Nếu tải từ bài gốc, **xoá (hoặc chuyển sang thư mục khác) các file `*.json` và `*.log` đi kèm**. Đó là dữ liệu trên máy tác giả, gồm danh sách IP họ đã chặn, phần mềm trên máy họ và log kết nối. Riêng `desc_cache.json` (bảng "IP → tên tổ chức") có thể giữ lại cho đỡ phải tra cứu.

## Chạy lần đầu

1. Nháy đúp `Start.bat`. Windows hỏi quyền Admin thì chọn **Yes**. Tool cần quyền Admin để tạo luật firewall.
2. Trong **45 giây đầu**, tool tự ghi nhớ các chương trình đang ra mạng là "quen thuộc". Thanh trạng thái sẽ hiện *DANG HOC chuong trinh quen thuoc*.
3. Sau đó, chương trình nào **lần đầu ra mạng** sẽ được tô vàng ở cột *Chuong trinh* và hiện thông báo góc màn hình.

## Đọc bảng

| Cột | Ý nghĩa |
|---|---|
| Gio dau / Lan cuoi | Lúc thấy kết nối lần đầu và lần cuối |
| Chuong trinh | Tên tiến trình (Zalo, chrome, svchost…). Tô vàng nghĩa là chương trình lạ |
| IP | IP đích. **Click vào sẽ mở IP đó trong trình duyệt**, nên cẩn thận với IP lạ |
| Cong | Cổng: 443 là https, 80 là http… |
| So KN | Số kết nối đang mở tới IP đó |
| Ten mien | Tên miền, lấy từ DNS cache của Windows |
| Trang thai | `Starting` = đang kết nối · `Closed` = đã đóng · `CHAN IP` / `CHAN DAI` (chữ đỏ) = đang bị chặn |
| Mo ta | Tổ chức sở hữu IP và vị trí (cần bật tra cứu online) |
| Ghi chu cua toi | Ghi chú của mình. Click vào để sửa |

Click vào tiêu đề cột để sắp xếp. Khi sắp xếp, tool tự tắt *Tu cuon*; tick lại ô này để về thứ tự thời gian.

```manhinh
= Bảng NetLive, dữ liệu minh hoạ
# Chương trình | Trạng thái
- chrome → 142.250.x.x:443, Google | Starting
- Zalo → 203.0.113.9:443 | Closed
! Dòng vàng: updater.exe lần đầu ra mạng → 198.51.100.7:8080
- 192.0.2.44 | CHAN IP
> [Chan IP dang chon] [Bo chan IP dang chon]
```

## Các ô tick và ô lọc

| Ô | Nên để | Ghi chú |
|---|---|---|
| An mang LAN | Tuỳ | Ẩn các IP trong mạng nội bộ (192.168.x, 10.x…) |
| Tu cuon | Bật | Tự cuộn xuống dòng mới nhất |
| **Tra cuu online (ipinfo.io)** | **Bật** | Hiện tổ chức sở hữu IP (Google, Microsoft, VNPT…). Các IP mà máy kết nối sẽ được gửi lên ipinfo.io |
| **Lay tieu de web** | **Tắt** | Tool tự truy cập trang chủ của mọi tên miền máy kết nối. Tốn mạng và có thể chạm vào tên miền xấu |
| Bao chuong trinh la | Bật | Hiện thông báo khi có chương trình mới ra mạng |
| Loc | | Gõ để lọc theo tên chương trình, IP, tên miền, mô tả hoặc ghi chú |

## Chặn

**Chặn IP đang thấy trong bảng:** chọn một hoặc nhiều dòng (giữ Ctrl để chọn nhiều), bấm **Chan IP dang chon**, rồi xác nhận.

**Chặn cả dải IP:** click chuột phải vào dòng, chọn **Chan DAI IP (vd 142.250.\*)...**. Tool điền sẵn dải dạng `a.b.*`, sửa lại nếu muốn rồi bấm *Chan*.

**Chặn nhập tay:** bấm **Chan IP / dai IP**. Có thể nhập nhiều mục, mỗi mục một dòng hoặc ngăn cách bằng dấu phẩy:

```
1.2.3.4
192.138.*            (hoặc 192.138.***)
192.138.0.0/16
10.0.0.1-10.0.0.50
```

Dải IP chỉ hỗ trợ IPv4.

**Rào chắn an toàn có sẵn trong tool:**
- Không cho chặn gateway, DNS, loopback hay IP của chính máy mình.
- Không cho chặn dải rộng hơn `/8`.
- Hỏi lại khi chặn IP trong mạng nội bộ.

```the
= Gặp IP lạ thì làm gì
🏢 | Mô tả là Google, Microsoft, Cloudflare | Thường bình thường, đừng chặn cả dải
🔍 | Không rõ tổ chức | Xem chương trình nào đang nối, ghi chú lại
🚨 | Chương trình lạ và IP lạ | Chặn IP đó, quét máy bằng Windows Security
```

## Bỏ chặn

| Cách | Khi nào dùng |
|---|---|
| Chọn dòng, bấm **Bo chan IP dang chon** | IP đang hiện trong bảng. Nếu IP thuộc một dải đang chặn, tool hỏi có bỏ chặn **cả dải** không |
| **Bo chan trang web** | Có web không vào được. Nhập tên miền (vd `example.com`), tool tự tìm IP và gỡ đúng luật đang chặn |
| **Danh sach IP da chan** | Xem tất cả IP và dải đã chặn, chọn mục cần gỡ rồi bấm OK |

## Ghi chú

- Click cột *Ghi chu cua toi*, hoặc chuột phải và chọn **Ghi chu cho IP nay...**: ghi chú riêng cho một IP.
- Chuột phải, chọn **Ghi chu cho DAI IP...**: ghi chú cho cả dải, ví dụ `142.250.*` là "Google". Ghi chú riêng của từng IP được ưu tiên hơn ghi chú dải.
- **Quan ly ghi chu**: xem và xoá ghi chú.

## Menu chuột phải khác

- Mở trong trình duyệt: tool tự chọn http hoặc https, hoặc bạn ép dùng một trong hai.
- Tra cứu IP trên ipinfo.io.
- Copy IP, copy mô tả.
- **Danh dau chuong trinh nay la an toan**: bỏ tô vàng cho chương trình đó.

## Danh sách chặn và đồng bộ

- Mỗi lần chặn hoặc bỏ chặn, tool tự lưu vào `blocked_list.json`.
- Có thể **sửa tay** file này (thêm hoặc xoá IP), rồi bấm **Dong bo danh sach chan** để áp vào firewall. Tool sẽ hiện danh sách *sẽ chặn thêm* và *sẽ bỏ chặn* để bạn xác nhận.
- Thanh trạng thái hiện *Chua dong bo: N muc* khi file và firewall đang lệch nhau.
- Dùng để mang danh sách chặn sang máy khác: chép `blocked_list.json` sang rồi bấm Đồng bộ.

## Xuất CSV

Bấm **Xuat CSV** để lưu các dòng đang hiển thị ra file `.csv`, mở được bằng Excel.

## Tắt tool

- Đóng cửa sổ là tool tắt hẳn: ngừng theo dõi, ngừng báo, không chạy ngầm, không tự bật lại cùng Windows.
- **Các IP đã chặn vẫn bị chặn**, kể cả khi khởi động lại máy. Đó là luật của Windows Firewall, không phụ thuộc vào tool.

## Gỡ toàn bộ luật chặn (khi lỡ chặn nhầm, mạng lỗi)

Mở *Windows Defender Firewall with Advanced Security*, vào **Inbound Rules** và **Outbound Rules**, xoá các luật có tên bắt đầu bằng `NETLIVE_`.

Hoặc chạy PowerShell với quyền Admin:

```powershell
Remove-NetFirewallRule -DisplayName 'NETLIVE_*'
```

## Các file tool tạo ra

| File | Nội dung |
|---|---|
| `blocked_list.json` | Danh sách IP và dải đã chặn |
| `desc_cache.json` | Kết quả tra cứu "IP → tổ chức" đã lưu |
| `known_procs.json` | Các chương trình "quen thuộc" |
| `notes.json`, `range_notes.json` | Ghi chú theo IP và theo dải |
| `net_live_YYYYMMDD.log` | Log kết nối trong ngày |
| `net_live_error.log` | Log lỗi |

## Kinh nghiệm khi dùng

- **Quan sát vài tiếng hoặc một ngày rồi mới chặn.** Ghi chú trước những IP thấy lạ.
- **Ưu tiên chặn từng IP.** Hạn chế chặn cả dải lớn của Google, Microsoft, Amazon (AS16509) hay Cloudflare, vì chúng dùng chung IP cho rất nhiều dịch vụ.
- Web hoặc ứng dụng nào tự nhiên lỗi, việc đầu tiên là kiểm tra xem có đang chặn nhầm không.
- Đừng click mở trong trình duyệt những IP hoặc tên miền lạ.

## Mình đã chỉnh gì so với bản gốc

- Đổi chữ trạng thái `Dang mo` / `Da dong` thành `Starting` / `Closed`.
- Sửa lỗi **giao diện nháy liên tục**. Bản gốc vẽ lại toàn bộ bảng mỗi 0,7 giây; bản sửa chỉ vẽ lại dòng nào có thay đổi, và quét mỗi 1 giây.
- Hệ quả của bản sửa: cột *Lan cuoi* chỉ cập nhật khi số kết nối thay đổi hoặc khi kết nối đóng lại.

---

**Nguồn:** bài gốc nằm trong một group Facebook, chưa lưu link nên không gắn được.
