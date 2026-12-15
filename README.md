# Wind Planner

Một app cho cả kế hoạch, lịch, to-do, ghi chú, thói quen, học tập, Pomodoro và chi tiêu. Dữ liệu nằm trên máy bạn, không cần tài khoản.

## Có gì bên trong

| Trang | Chức năng |
|---|---|
| **Kế hoạch** | Dòng thời gian theo ngày + lịch tháng; kho công việc (việc chưa có ngày); nhắc nhở: Quá hạn / Hôm nay / Quan trọng / Sắp tới; việc lặp hằng ngày/tuần/tháng; dời sang mai, bỏ qua một lần |
| **Ghi chú** | Ghi chú có tìm kiếm, ghim, tạo việc từ ghi chú; ô "Ghi nhanh" ở sidebar (Ctrl+Enter) |
| **Thói quen** | Tick theo tuần, chuỗi ngày 🔥, tỉ lệ 30 ngày |
| **Học tập** | Môn học → nhiệm vụ → buổi học. Chọn ngày học trong tuần, Wind tự xếp buổi (môn ưu tiên cao trước, tối đa 2 môn xen kẽ, lỡ buổi thì dời). Buổi học 14 ngày tới hiện trong Kế hoạch và Google Calendar; tick hay dời ở đâu cũng cập nhật. Dán danh sách để tạo nhanh. Mục tiêu kiểu cũ vẫn dùng được và chuyển thành môn học bằng một nút |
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

## Phát hành và tự cập nhật

App kiểm tra bản mới khi mở và mỗi 6 giờ, hỏi trước khi cập nhật. Bản mới được build và ký trên GitHub Actions ([.github/workflows/release.yml](.github/workflows/release.yml)), rồi đăng lên repo public `wind-planner-releases`. Địa chỉ kiểm tra là `https://wind-planner.vercel.app/latest.json` (Vercel chuyển tiếp sang bản mới nhất trên GitHub); nếu chuyển tiếp không chạy, app thử thẳng địa chỉ GitHub.

### Làm một lần

1. Tạo repo **public** `wind-planner-releases` trên GitHub, có sẵn một file README (repo trống thì không tạo release được).
2. Tạo khoá ký Tauri: `npx tauri signer generate -w %USERPROFILE%\.tauri\wind-planner.key`. Đặt mật khẩu. **Cất file khoá và mật khẩu ở ít nhất 2 nơi khác nhau** (ví dụ USB và trình quản lý mật khẩu). Mất khoá là các máy đã cài không nhận được bản cập nhật nào nữa.
3. Mở `src-tauri/tauri.conf.json`, thay chuỗi `CHUA_CO_KHOA__...` ở `plugins.updater.pubkey` bằng nội dung file `wind-planner.key.pub`, rồi commit.
4. Trong repo chính, vào **Settings → Secrets and variables → Actions**, thêm:
   - `TAURI_SIGNING_PRIVATE_KEY`: nội dung file `wind-planner.key`
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: mật khẩu khoá
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: OAuth client loại **Desktop app**
   - `RELEASES_TOKEN`: fine-grained token chỉ cho repo `wind-planner-releases`, quyền **Contents: Read and write**

### Mỗi lần phát hành

```powershell
git switch main
npm run release -- patch --notes "Sửa lỗi A\nThêm tính năng B"   # hoặc minor, major, 1.2.3
```

Script chạy test, tăng version (chỉ ghi ở `package.json`; `tauri.conf.json` đọc từ đó, script chép sang `Cargo.toml`), commit, tạo tag `v…` rồi push. GitHub Actions build, ký và đăng bộ cài kèm `latest.json`. Ghi chú `--notes` hiện trong hộp hỏi cập nhật. Thêm `--dry-run` để xem trước mà không ghi gì.

Trước khi cài, app tải xong bản mới, lưu dữ liệu, tạo bản sao lưu `backups\snap-…-pre-update-<version>.json`, rồi mới đóng lại để cài và tự mở lại.

`npm run build` trên máy vẫn build được bộ cài để thử, không cần khoá ký (file ở `src-tauri\target\release\bundle\nsis\`).

### Gửi cho người dùng thử

Gửi link trang release mới nhất kèm [docs/huong-dan-cai-dat.md](docs/huong-dan-cai-dat.md). Windows vẫn cảnh báo khi cài vì file .exe chưa ký số; khoá ký của Tauri không thay được chứng chỉ ký số.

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
│  ├─ core.js          # dữ liệu: đọc tiền, chuyển đổi, xoá/hoàn tác, sao lưu (có test)
│  └─ app.js
├─ src-tauri/           # Vỏ app desktop (Rust + Tauri v2)
│  ├─ tauri.conf.json  # version đọc từ package.json; cấu hình updater
│  ├─ tauri.dev.conf.json, tauri.release.conf.json
│  ├─ capabilities/default.json
│  ├─ src/lib.rs        # dữ liệu, sao lưu, Google OAuth; plugin: autostart, notification, single-instance, updater
│  └─ icons/
├─ test/                # npm test
├─ scripts/release.js   # npm run release
├─ .github/workflows/   # build và phát hành
└─ package.json
```
