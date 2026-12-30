# Wind Planner

> **Web gộp (30/12/2026).** Một địa chỉ, một menu cho: Hôm nay, Planner, Tin tức, Ý tưởng, Phỏng vấn Java, System Design, Lộ trình AIE, Môn học và các công cụ.
>
> | Phần | Nằm ở | Sửa thế nào |
> |---|---|---|
> | Khung chung, Hôm nay, Tin tức, giao diện điện thoại | `src/index.html`, `src/gop.js`, `src/gop.css` | sửa thẳng |
> | Ba trang con dùng chung màu và chữ | `src/nhung.css` | sửa thẳng |
> | Phỏng vấn Java | `src/phong-van/` (câu hỏi ở `js/bank.js`, `js/deep.js`, lịch ở `js/plan.js`) | sửa thẳng, rồi `npm run sd` vì System Design dùng chung câu hỏi |
> | Cắt SFX từ video | `api/tai-tieng.py` (máy chủ, thư viện ở `requirements.txt`) và `src/y-tuong/tai-tieng.js` (cắt, gộp, tạo video, MP3; đóng gói thư viện bằng `scripts/dong-goi-cat-video.sh`, `scripts/dong-goi-tach-ai.sh`). Link đã lưu chung: `src/y-tuong/data/link-da-luu.json` | Facebook, TikTok đổi cách chặn thì nâng số phiên bản `yt-dlp` trong `requirements.txt` |
> | System Design và Git | nguồn ở `nguon/system-design/`, bản chạy ở `src/system-design/` | sửa ở `nguon/`, chạy `npm run sd`, commit cả hai |
> | Lộ trình AIE | `src/lo-trinh/trang.html`, ghi chú video ở `src/lo-trinh/notes/` | sửa thẳng, rồi `node scripts/muc-lo-trinh.js` |
> | Lab thực hành | `src/data/lab/`, mỗi bài toán một file `.md`; giao diện ở `src/lab.js` | cách viết: `docs/cach-viet-lab.md`, viết xong chạy `node scripts/lab.js` |
> | Ý tưởng, Study, Kinh nghiệm, công thức | `src/y-tuong/data/` và `src/y-tuong/content/` | thêm object vào file JSON của mục; hình trong bài viết: `src/y-tuong/HINH.md` |
> | Tin mỗi sáng | `src/data/tin-ai.json`, `src/data/tin-tiktok.json` | `node scripts/them-tin.js ai\|tiktok <file.json> [ngày]` |
> | Nguồn tin: trang, blog, kênh, từ khóa TikTok | `src/data/nguon-tin.json` | sửa trên web (Tin tức → Nguồn tin) hoặc sửa file. `nhip`: `ngay` là hằng ngày, `tuan` là Chủ nhật; `"tat": true` để tạm tắt. Hai tác vụ buổi sáng đọc bằng `node scripts/nguon-tin.js ai\|tiktok` |
>
> Đẩy lên `main` là Vercel tự cập nhật web. Bản `.exe` lấy tin và bài lab từ web nên có tin mới, bài lab mới không cần cập nhật app; các phần khác cần `npm run release`.
> Tiến độ học lưu trong trình duyệt theo từng địa chỉ. Mang tiến độ Java từ web cũ sang: ở web cũ bấm “Copy mã”, ở trang Phỏng vấn Java mới bấm “Gộp mã vừa dán” (cuối trang Lịch học).

Một app cho cả kế hoạch, lịch, to-do, ghi chú, thói quen, học tập, Pomodoro và chi tiêu. Dữ liệu nằm trên máy bạn, không cần tài khoản.

## Có gì bên trong

| Trang | Chức năng |
|---|---|
| **Kế hoạch** | Chia đôi màn hình: Dòng thời gian (sự kiện, mỗi mục một dòng: giờ và tên) và Lịch tháng (việc, ngày lễ); việc chưa có ngày mở từ nút ở đầu trang; việc lặp hằng ngày/tuần/tháng; dời sang mai, bỏ qua một lần |
| **Ghi chú** | Ghi chú có tìm kiếm, ghim, tạo việc từ ghi chú; ô "Ghi nhanh" ở sidebar (Ctrl+Enter) |
| **Thói quen** | Tick theo tuần, chuỗi ngày 🔥, tỉ lệ 30 ngày |
| **Học tập** | Bản đồ từng môn (đã xong, đang học, đang khoá) và ngày dự kiến học xong; lộ trình giữa các môn kéo thả để đổi thứ tự. Môn học → nhiệm vụ → buổi học. Chọn ngày học trong tuần, Wind tự xếp buổi (môn ưu tiên cao trước, tối đa 2 môn xen kẽ, lỡ buổi thì dời). Buổi học 14 ngày tới hiện trong Kế hoạch và Google Calendar; tick hay dời ở đâu cũng cập nhật. Dán danh sách để tạo nhanh. Mục tiêu kiểu cũ vẫn dùng được và chuyển thành môn học bằng một nút |
| **Tập trung** | Pomodoro 25/5, gắn với một việc, thống kê phút tập trung |
| **Chi tiêu** | Thu/chi theo tháng, nhập nhanh kiểu `45k`, `2tr`; chi theo nhóm |
| **Tài khoản** | Kết nối một hoặc nhiều tài khoản Google, chọn lịch hiển thị, đồng bộ hai chiều với Google Calendar |
| **Lưu trữ / Cài đặt** | Việc đã xong; giao diện tối, thông báo, mở khi bật máy tính, sao lưu/khôi phục JSON |

Nhập giờ: gõ số rồi Tab hoặc Enter (`9` = 09:00, `930` = 09:30, `15h30`, `3h chiều`, `0` = 00:00), phím ↑ ↓ chỉnh 15 phút. Ở ô thêm nhanh có thể gõ luôn `15h họp nhóm` hoặc `9h-11h học Java`.

Phím tắt: `N` thêm việc · `Ctrl+K` thêm nhanh · `1`–`9` chuyển trang · `Esc` đóng hộp thoại.

Mỗi mục có địa chỉ riêng, ví dụ `/app/#/planner`, `/app/#/y-tuong/telegram/bot-nhac-viec`. Nút Quay lại của trình duyệt về đúng chỗ trước đó. Bảng tên địa chỉ: `DUONG` trong `src/app.js`.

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
- Mã truy cập Google (refresh token) nằm trong **Windows Credential Manager**, không nằm trong `data.json`, các bản sao lưu hay Google Drive. Dữ liệu của bản cũ có token trong file: lần lưu đầu tiên sẽ chuyển token sang Credential Manager. Bản dev có kho riêng, nên phải đăng nhập Google lại một lần.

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
   - **Lịch tháng** hiện việc và ngày lễ (lịch chỉ xem), **Dòng thời gian** chỉ hiện sự kiện. Việc tạo ở Lịch tháng (hoặc nơi khác) thành việc trong Google Tasks; tạo ở Dòng thời gian thành sự kiện trên Google. Google Tasks chỉ lưu ngày, giờ chỉ giữ trong Wind; việc lặp lại vẫn thành sự kiện. Cần bật Google Tasks API cho project.
   - Sự kiện Google mà bạn sửa được và gọn trong một ngày trở thành việc trong Wind. Sửa, tick hay xoá việc đó sẽ đổi sự kiện gốc.
   - Sự kiện còn lại (lịch chỉ xem, nhiều ngày, sinh nhật…) hiện trong Wind ở chế độ chỉ xem (60 ngày trước → 180 ngày tới).
   - **Chỉ đồng bộ lịch học** (mặc định bật, tắt ở trang Tài khoản): chỉ buổi học, việc loại Học tập và sự kiện có tên là buổi học mới đi hai chiều. Việc khác không đẩy lên, không kéo về; bản đang có trên Google giữ nguyên.
   - App tự đồng bộ khi mở, mỗi 10 phút, và vài giây sau mỗi lần bạn sửa việc.
   - ID sự kiện sinh từ ID việc, nên hai máy cùng đẩy một việc thì không tạo hai sự kiện.

## Đồng bộ dữ liệu giữa các máy (Google Drive)

Chỉ có trong bản .exe, tuỳ chọn. Bật ở **Cài đặt → Dữ liệu → Đồng bộ qua Google Drive** (bấm **Cấp quyền Drive** rồi tick quyền Drive trên trang Google).

- Chuẩn bị trên Google Cloud: bật **Google Drive API** và thêm quyền `.../auth/drive.file` vào màn hình xin quyền (OAuth consent screen).
- Thư mục `Wind Planner` trong Drive của tài khoản chính; mỗi máy ghi một file `wind-<máy>.json`. App chỉ thấy file do chính nó tạo.
- Máy nào cũng đọc file của máy khác rồi gộp theo từng mục: bản sửa sau thắng; thói quen gộp theo từng ngày; mục đã xoá không sống lại. Ghi chú bị sửa ở cả hai máy thì giữ cả hai bản. Bản bị ghi đè được lưu vào `backups/snap-…-merge-lost.json`.
- File trên Drive không có token Google, key AI, cài đặt riêng của máy (nhạc báo thức…) và lịch Google đã tải.
- Đồng bộ khi mở app, vài giây sau khi sửa, khi có mạng lại và mỗi 5 phút. Lần đầu chụp một bản sao (`pre-drive-sync`) rồi mới gộp. Mất mạng vẫn dùng bình thường.
- Code gộp nằm trong `Core.mergeData` (`src/core.js`), có test.

## Lịch học chung với wind-interview (bản .exe)

**Cài đặt → Dữ liệu → Lịch học từ wind-interview**: dán đường dẫn folder mà trang wind-interview đang tự lưu vào, bấm **Kết nối**. Wind tạo môn "Ôn phỏng vấn Java", mỗi chủ đề là một buổi học.

- Ngày học luôn theo wind-interview. Buổi lỡ giữ ngày gốc và hiện là quá hạn; đổi giờ thì được.
- Tick ở bên nào thì bên kia cũng xong. Wind kiểm tra mỗi 30 giây và khi mở lại cửa sổ; trang wind-interview phải đang mở để nhận.
- Wind đọc `lich-hoc.json` và chỉ ghi `lich-hoc-planner.json`. Phần gộp nằm trong `Core.applyInterview` (`src/core.js`), có test.

## Ảnh nền (bản .exe)

**Cài đặt → Chung → Ảnh nền**: chọn ảnh (app chép một bản vào thư mục dữ liệu, mục `backgrounds/`) hoặc dán đường dẫn ảnh JPG, PNG, WebP (tối đa 20 MB). Chỉnh độ phủ màu nền và độ nhoè để chữ dễ đọc. Không thấy ảnh thì app dùng màu nền, báo lỗi và giữ đường dẫn để thử lại. **Bỏ ảnh** không xoá file. Đường dẫn ảnh là của riêng từng máy, không đồng bộ.

## AI (Google Gemini, key của bạn)

- **Kế hoạch → ✨ AI** (hoặc Ctrl+J): gõ một câu như "mai 3h chiều họp nhóm, thứ 6 nộp báo cáo, mỗi sáng thứ 2 chạy bộ". AI tách thành các việc; bạn xem, sửa từng trường, bỏ tick việc không muốn rồi mới thêm.
- **Học tập → + Môn học → ✨ AI gợi ý**: AI chia môn thành nhiệm vụ và buổi học, điền vào ô danh sách để sửa trước khi tạo.
- Key lấy miễn phí ở [aistudio.google.com/apikey](https://aistudio.google.com/apikey), dán vào **Cài đặt → AI**. Bản .exe cất key trong Windows Credential Manager, bản web cất trong trình duyệt. Key không nằm trong file sao lưu hay Google Drive.
- Bản .exe chưa có key riêng mà đã kết nối Google: dùng **lượt miễn phí chung** qua `api/parse-task.js` trên Vercel. Máy chủ kiểm tra ID token Google, đếm lượt trong Upstash Redis (mỗi người mỗi ngày, cả app mỗi ngày, mỗi người mỗi phút) rồi gọi Gemini bằng key chung. Cần đặt biến môi trường trên Vercel: `GEMINI_API_KEY`, `GEMINI_MODEL`, `GOOGLE_CLIENT_ID`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; tuỳ chọn `AI_USER_DAILY` (25), `AI_APP_DAILY` (300), `AI_USER_PER_MIN` (6). Chưa đặt thì máy chủ trả 503 và app nhắc thêm key riêng.
- Lời nhắc, schema và bước kiểm tra kết quả nằm trong `src/core.js` (`aiTaskPrompt`, `AI_TASK_SCHEMA`, `validateAiTasks`), có test.

## Giao diện

Cùng kiểu với wind-interview, tông màu cỏ. Màu (sáng và tối) ở đầu `src/styles.css`; chữ, khung và nút ở `src/so-tay.css`. Font Mali và Pacifico nằm trong `src/fonts/` nên không cần mạng.

## Đổi icon

Icon gốc là `scripts/app-icon.svg` (cỏ bốn lá). Sửa file đó rồi chạy `npx tauri icon scripts/app-icon.svg -o src-tauri/icons` (xoá các thư mục android/, ios/ và file Square*.png nếu không cần). `app-icon.png` là bản 1024×1024 xuất từ SVG.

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

## Ghi chú Lộ trình AIE

Mỗi ghi chú có hai file cùng tên trong `src/lo-trinh/notes/`: `.md` để sửa, `.html` để hiện trên web. Sửa `.md` xong chạy `node scripts/ghi-chu.js ten-file` để dựng lại `.html`. Hình minh hoạ viết như trong `src/y-tuong/HINH.md`. Ghi chú mới thì thêm tên file vào phần tử thứ 5 của tài liệu đó trong `R` ở `src/lo-trinh/trang.html`. Đầu mỗi ghi chú phải nói rõ đã đọc phần nào của nguồn.

## Bài học trong Lộ trình AIE

Bài học từng bước nằm ở `src/lo-trinh/bai/<id>.md`, cách viết xem `src/lo-trinh/bai/CACH-VIET.md`. `hoc.js` vẽ bài, `py.js` chạy Python trong trình duyệt bằng Pyodide tải từ jsDelivr (cần mạng ở lần đầu).
