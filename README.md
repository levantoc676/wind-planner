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
| **Tài khoản** | Kết nối một hoặc nhiều tài khoản Google, chọn lịch hiển thị, đồng bộ hai chiều với Google Calendar |
| **Lưu trữ / Cài đặt** | Việc đã xong; giao diện tối, thông báo, mở khi bật máy tính, sao lưu/khôi phục JSON |

Phím tắt: `N` thêm việc · `Ctrl+K` thêm nhanh · `1`–`6` chuyển trang · `Esc` đóng hộp thoại.

## Chạy nhanh

Nhấp đúp `run.bat`. Máy có Node.js và Rust thì mở bản app, không có thì mở bản web trong trình duyệt.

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
npm test             # chạy test phần dữ liệu (node --test, không cần cài thêm)
npm run build        # build bản cài đặt
```

Sau khi build xong:

- File chạy trực tiếp: `src-tauri\target\release\wind-planner.exe`
- Bộ cài đặt: `src-tauri\target\release\bundle\nsis\Wind Planner_1.0.0_x64-setup.exe`

### 3. Mở khi bật máy tính

Lần đầu mở bản .exe, app tự bật **mở khi bật máy tính** (cửa sổ mở to). Muốn tắt: **Cài đặt → Chung → Mở khi bật máy tính**. Mỗi lần mở app, nếu nút đang bật thì app ghi lại đường dẫn của chính nó, nên cập nhật hoặc chuyển thư mục vẫn chạy đúng.

Bản dev (`npm run dev`) không tự mở khi bật máy và ẩn nút này, vì file exe của bản dev chỉ chạy được khi máy chủ dev đang bật. Nếu máy còn mục khởi động cũ trỏ vào `target\debug`, bản dev tự xoá nó.

## Dữ liệu được lưu ở đâu?

- **Bản .exe**: file `%APPDATA%\vn.wind.planner\data.json` (thường là `C:\Users\<tên>\AppData\Roaming\vn.wind.planner\data.json`). Mỗi lần lưu, bản trước được giữ lại ở `data.json.bak`; thư mục `backups` giữ một bản mỗi ngày (7 ngày gần nhất) và một bản trước mỗi lần nâng cấp dữ liệu, khôi phục hoặc đặt lại. Mở nhanh: **Cài đặt → Nơi lưu dữ liệu → Mở thư mục**.
- **Bản dev** (`npm run dev`): thư mục riêng `%APPDATA%\vn.wind.planner.dev`, để thử nghiệm không làm hỏng dữ liệu thật. Lần đầu chạy, app đọc một bản sao từ thư mục của bản cài; sau đó hai bên tách hẳn.
- **Bản web** (mở `src/index.html`): localStorage của trình duyệt.
- Lần đầu chạy bản .exe, dữ liệu cũ trong localStorage của WebView được tự chuyển sang `data.json`.
- Mã truy cập Google cũng nằm trong `data.json`, không gửi đi đâu ngoài Google. Đừng chia sẻ file này. File xuất ra ở **Cài đặt → Sao lưu dữ liệu** thì không chứa mã này.

## Gửi app cho người khác (mỗi người đăng nhập Google của mình)

1. Tạo OAuth Client loại **Desktop app** trên Google Cloud (một lần). Ở mục **Audience**, bấm **Publish app** để không phải thêm email từng người và không bị đăng xuất sau 7 ngày.
2. Điền `googleClientId` và `googleClientSecret` vào `src/config.js`.
3. `npm run build`, rồi gửi file `src-tauri\target\release\bundle\nsis\Wind Planner_x.y.z_x64-setup.exe`.
4. Người nhận cài đặt. Nếu Windows báo "Windows protected your PC", bấm **More info → Run anyway**. Sau đó vào **Tài khoản → Đăng nhập bằng Google**. Khi Google báo "chưa xác minh", bấm **Nâng cao → Đi tới Wind Planner**.

App chưa xác minh với Google sẽ bị giới hạn **100 người dùng** trong suốt vòng đời project. Gửi cho bạn bè và người quen thì đủ dùng.

## Đồng bộ Google Calendar

1. Tạo OAuth Client loại **Desktop app** trên Google Cloud. Hướng dẫn từng bước có trong trang **Tài khoản** của app.
2. Dán Client ID và Client secret vào app, rồi bấm **+ Kết nối tài khoản Google**.
3. Cách đồng bộ:
   - Việc có ngày trong Wind được tạo thành sự kiện trong lịch chính (việc có giờ dài 30 phút, việc không có giờ là sự kiện cả ngày). Việc hoàn thành có thêm "✓ " ở đầu tên.
   - Việc sửa trên Google (tên, ngày, giờ, ghi chú, thêm/bỏ ✓) được cập nhật ngược về Wind.
   - Xoá ở bên nào thì bên kia cũng bị xoá.
   - Sự kiện Google khác hiện trong Wind ở chế độ chỉ xem (60 ngày trước → 180 ngày tới).
   - App tự đồng bộ khi mở, mỗi 10 phút, và vài giây sau mỗi lần bạn sửa việc.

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
