# Wind Planner

Một app cho cả kế hoạch, lịch, to-do, ghi chú, thói quen, học tập, Pomodoro và chi tiêu. Dữ liệu nằm trên máy bạn, không cần tài khoản.

## Có gì bên trong

| Trang | Chức năng |
|---|---|
| **Kế hoạch** | Dòng thời gian theo ngày + lịch tháng; kho công việc (việc chưa có ngày); nhắc nhở: Quá hạn / Hôm nay / Quan trọng / Sắp tới; việc lặp hằng ngày/tuần/tháng; dời sang mai, bỏ qua một lần |
| **Ghi chú** | Ghi chú có tìm kiếm, ghim, tạo việc từ ghi chú; ô "Ghi nhanh" ở sidebar (Ctrl+Enter) |
| **Thói quen** | Tick theo tuần, chuỗi ngày 🔥, tỉ lệ 30 ngày |
| **Học tập & mục tiêu** | Mục tiêu có hạn chót, các bước, thanh tiến độ; đẩy một bước vào kế hoạch hôm nay |
| **Tập trung** | Pomodoro 25/5, gắn với một việc, thống kê phút tập trung |
| **Chi tiêu** | Thu/chi theo tháng, nhập nhanh kiểu `45k`, `2tr`; chi theo nhóm |
| **Lưu trữ / Cài đặt** | Việc đã xong; giao diện tối, thông báo, mở cùng Windows, sao lưu/khôi phục JSON |

Phím tắt: `N` thêm việc · `Ctrl+K` thêm nhanh · `1`–`6` chuyển trang · `Esc` đóng hộp thoại.

## Chạy thử ngay (không cần cài gì)

Mở `src/index.html` bằng Chrome/Edge.

## Build ra file .exe bằng Tauri (trên Windows)

### 1. Cài công cụ (làm một lần)

1. **Microsoft C++ Build Tools**: https://visualstudio.microsoft.com/visual-cpp-build-tools/ → khi cài, tick **"Desktop development with C++"**.
2. **WebView2**: Windows 10/11 thường có sẵn.
3. **Rust**: https://rustup.rs → tải `rustup-init.exe`, chạy, chọn mặc định.
4. **Node.js LTS**: https://nodejs.org

Mở PowerShell **mới** và kiểm tra: `rustc -V`, `node -v`.

### 2. Chạy và build

```powershell
cd đường\dẫn\tới\wind-planner
npm install          # cài Tauri CLI
npm run dev          # mở app ở chế độ phát triển (lần đầu biên dịch Rust ~3–8 phút)
npm run build        # build bản cài đặt
```

Sau khi build xong:

- File chạy trực tiếp: `src-tauri\target\release\wind-planner.exe`
- Bộ cài đặt: `src-tauri\target\release\bundle\nsis\Wind Planner_1.0.0_x64-setup.exe`

### 3. Mở cùng Windows

Lần đầu mở bản .exe, app tự bật **mở cùng Windows**. Muốn tắt: **Cài đặt → Mở cùng Windows**.

## Dữ liệu được lưu ở đâu?

- Bản .exe: trong WebView2 của app (`%LOCALAPPDATA%\vn.wind.planner\`).
- Bản mở bằng trình duyệt: localStorage của trình duyệt đó.

Hai nơi này **không dùng chung**. Để chuyển dữ liệu sang chỗ khác: **Cài đặt → Xuất file** rồi **Nhập file** ở bên kia. Nên sao lưu định kỳ.

## Đổi icon

Thay `app-icon.png` (vuông, 1024×1024), rồi chạy `npx tauri icon app-icon.png`.

## Cấu trúc

```
wind-planner/
├─ src/                 # Giao diện web (HTML/CSS/JS thuần, không cần build)
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
├─ src-tauri/           # Vỏ app desktop (Rust + Tauri v2)
│  ├─ tauri.conf.json
│  ├─ capabilities/default.json
│  ├─ src/lib.rs        # plugin: autostart, notification, single-instance
│  └─ icons/
└─ package.json
```
