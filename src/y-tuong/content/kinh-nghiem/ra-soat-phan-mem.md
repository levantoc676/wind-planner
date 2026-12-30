## Khi nào nên làm

- Định kỳ **3–6 tháng** một lần.
- Khi máy khởi động chậm, ổ C sắp đầy, hoặc vừa mua máy mới (có nhiều phần mềm cài sẵn).

```luong
📋 | Liệt kê | `app-audit.bat`
🤔 | Phân loại | Giữ hay xoá
🗑️ | Gỡ | Có điểm khôi phục
🚀 | Tắt khởi động thừa | Task Manager
🧹 | Dọn rác | Storage, WizTree
```

## Bước 1 – Liệt kê toàn bộ phần mềm

Tải [`app-audit.bat`](files/app-audit.bat), nháy đúp để chạy (script tự xin quyền Admin). Script tạo thư mục `App-Audit_<ngày-giờ>\` gồm:

- `apps.csv`: mọi phần mềm đã cài, kèm **dung lượng, ngày cài, lần chạy gần nhất (ước tính), số ngày chưa mở, có khởi động cùng Windows không**, đã chia sẵn thành 5 nhóm:

| Nhóm | Ý nghĩa |
|---|---|
| 1. Hệ thống / driver – GIỮ | Driver, runtime của Microsoft, Intel, NVIDIA, Realtek… |
| 2. Đang dùng | Có chạy trong 30 ngày qua |
| 3. Ít dùng | 31–90 ngày chưa mở |
| 4. **CÂN NHẮC XOÁ** | Hơn 90 ngày chưa mở |
| 5. Không thấy chạy gần đây | Không có lịch sử chạy. Có thể chưa dùng bao giờ, hoặc là phần mềm chạy ngầm. Cần tự kiểm tra |

- `store-apps.csv`: các ứng dụng cài từ Microsoft Store.

> "Lần chạy gần nhất" được lấy từ Windows Prefetch, nơi chỉ nhớ khoảng 1024 chương trình gần nhất, nên đây chỉ là **ước tính**. Hãy xem lại trước khi xoá.

```manhinh
= apps.csv sau khi mở bằng Excel (số liệu ví dụ)
# Phần mềm | Nhóm
- IntelliJ IDEA, hôm qua | 2. Đang dùng
- Realtek Audio, chạy ngầm | 1. Giữ
- PC Cleaner Trial, 210 ngày | 4. Cân nhắc xoá
- Không rõ tên, không có lịch sử | 5. Tra trước đã
```

## Bước 2 – Phân loại: Giữ / Xoá

Mở `apps.csv` bằng Excel, thêm cột **Quyết định** rồi tự hỏi với từng phần mềm:

1. **3 tháng qua mình có mở nó không?** Không mở và không có lý do giữ thì xoá.
2. **Có phần mềm khác làm cùng việc không?** Ví dụ 2 trình duyệt phụ, 3 trình nén file, 2 trình xem PDF: giữ 1 cái tốt nhất.
3. **Có phải bản dùng thử, quảng cáo, hay "tối ưu máy" không?** (McAfee/Norton trial, "PC Cleaner", "Driver Booster"…) Xoá.
4. **Không biết nó là gì?** Tra tên và hãng trên Google trước, **đừng xoá mò**.

**Không được xoá:**

- Driver: Intel, AMD, NVIDIA, Realtek, phần mềm của hãng máy điều khiển phím Fn hay quạt.
- **Microsoft Visual C++ Redistributable**, **.NET**, **WebView2**: nhiều phần mềm khác cần chúng để chạy.
- Phần mềm của công việc đang làm (VPN công ty, JDK, Docker…).

```the
= Quyết định trong 10 giây
🔧 | Driver, runtime | Giữ, không cần nghĩ
📅 | 3 tháng không mở | Xoá
👯 | Trùng việc với app khác | Giữ một cái
❓ | Không biết là gì | Tra tên và hãng, chưa xoá
```

## Bước 3 – Gỡ đúng cách

1. Tạo **điểm khôi phục** trước khi gỡ nhiều thứ cùng lúc.
2. Gỡ qua *Settings → Apps → Installed apps*, hoặc dùng lệnh `winget uninstall --id <ID>`.
3. Gỡ xong thì khởi động lại máy, kiểm tra các phần mềm còn lại vẫn chạy bình thường.
4. Ghi vào trang này những phần mềm đã gỡ, để lần sau khỏi phải cân nhắc lại.

## Bước 4 – Tắt khởi động thừa

Mở *Task Manager → Startup apps*, đặt **Disable** cho những phần mềm không cần chạy ngay khi bật máy (Teams, Spotify, launcher game, updater…). Cột `InStartup` trong `apps.csv` cho biết phần mềm nào đang khởi động cùng Windows.

## Bước 5 – Dọn rác và tìm file lớn

- *Settings → System → Storage → Temporary files* để xoá file tạm; nên bật thêm **Storage Sense**.
- Dùng **WizTree** để xem thư mục nào đang chiếm chỗ.
- Với lập trình viên:
  - `~/.m2/repository` và `~/.gradle/caches` có thể xoá để tải lại.
  - `docker system prune -a` dọn image và container không dùng.
  - Thư mục `node_modules` và `target` cũ của các project bỏ dở.
- **Không cài phần mềm "cleaner"** (CCleaner…): Windows đã tự làm đủ, mà các phần mềm này hay đi kèm quảng cáo.

---

**Tài liệu tham khảo:** [WinGet](https://learn.microsoft.com/en-us/windows/package-manager/winget/)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
