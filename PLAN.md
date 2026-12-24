# Wind Planner — Kế hoạch phát triển

> Cập nhật: 15/12/2026 · Repo: `levantoc676/wind-planner` · Web: https://wind-planner.vercel.app
>
> Ký hiệu: ✅ xong · 🟡 đang làm dở / làm một phần · ⬜ chưa làm

## Tổng quan

| Nhóm | Tiến độ |
|---|---|
| Lõi app (kế hoạch, ghi chú, thói quen, học tập, tập trung, chi tiêu) | ✅ |
| Đóng gói Windows (Tauri) | 🟡 Chạy dev được, chưa build bộ cài |
| Đồng bộ Google Calendar 2 chiều | ✅ |
| Phát hành cho người khác | 🟡 Google đã Publish, chưa build/gửi .exe |
| Giao diện kiểu Google Calendar | 🟡 Còn thiếu xem theo tuần/ngày dạng lưới giờ |

---

## 1. Lõi app

- ✅ Kế hoạch: dòng thời gian theo ngày, lịch tháng, kho công việc, nhóm Nhắc nhở (Quá hạn / Hôm nay / Quan trọng / Sắp tới)
- ✅ Việc lặp hằng ngày/tuần/tháng, dời sang mai, bỏ qua một lần
- ✅ Ghi chú (tìm, ghim, tạo việc từ ghi chú) + Ghi nhanh ở thanh bên
- ✅ Thói quen (tick theo tuần, chuỗi ngày, tỉ lệ 30 ngày)
- ✅ Học tập & mục tiêu (bước, tiến độ, hạn chót, đẩy bước vào kế hoạch)
- ✅ Tập trung (Pomodoro 25/5, thống kê)
- ✅ Chi tiêu (thu/chi theo tháng, nhập `45k`, `2tr`, chi theo nhóm)
- ✅ Lưu trữ việc đã xong, sao lưu/khôi phục JSON
- ✅ Phím tắt: N, Ctrl+K, 1–6, Esc
- ✅ Báo thức khi đến giờ: thông báo Windows + phát nhạc + thẻ báo thức (Tắt / Báo lại 5' / Xong)
  - Mỗi việc chọn: Thông báo 1 lần (mặc định) / Lặp lại đến khi tắt (mỗi N phút, tối đa 12 lần) / Không thông báo
  - Nhạc: 3 giai điệu có sẵn hoặc file nhạc riêng (lưu `alarm-sound.txt` cạnh `data.json`), chỉnh âm lượng
  - Link nhạc bên ngoài: link file (.mp3…) phát trong app; link YouTube/Spotify/Zing MP3 mở bằng trình duyệt khi đến giờ
- ⬜ Báo thức cả khi đã đóng cửa sổ (cần chạy nền ở khay hệ thống)
- 🟡 Kéo-thả việc để đổi ngày/giờ *(đã đổi được ngày; chưa đổi giờ)*
- ⬜ Tìm kiếm chung (việc + sự kiện + ghi chú)

## 2. Giao diện

- ✅ Logo hổ (tuổi Mậu Dần) trong ô nền be cạnh chữ Wind
- ✅ Bảng màu mệnh Thổ, bản dịu mắt, có chế độ tối
- ✅ Thanh bên ghim sát đáy
- ✅ Hộp sửa kiểu Google Calendar (tiêu đề lớn, dòng có biểu tượng, nút ✕)
- ✅ Thẻ lịch Google giống thẻ việc (tick hoàn thành, nhãn lịch, dời, xoá)
- ✅ Hôm nay được làm nổi bật (timeline + lịch tháng)
- ✅ Lịch tháng rộng hết màn hình (ẩn cột Nhắc nhở khi xem tháng)
- ⬜ Xem theo **tuần / ngày** dạng lưới giờ như Google Calendar
- ⬜ Bấm vào ô giờ trống để tạo nhanh sự kiện
- ⬜ Giao diện cho màn hình nhỏ / điện thoại

## 3. Dữ liệu

- ✅ Lưu `data.json` trong `%APPDATA%\vn.wind.planner\` + tự giữ bản `.bak`
- ✅ Tự chuyển dữ liệu cũ từ localStorage sang file
- ✅ Dọn 9 việc mẫu (cả 6 bản đã bị đẩy lên Google)
- ✅ Bản cài mới không còn việc mẫu
- ⬜ Cất token Google vào Windows Credential Manager thay vì `data.json`
- ⬜ Đồng bộ ghi chú/thói quen giữa nhiều máy (cần server — chưa quyết)

## 4. Google Calendar

- ✅ OAuth Desktop (PKCE + loopback), quyền tối thiểu: `calendar.events` + `calendar.calendarlist.readonly`
- ✅ Nhiều tài khoản, chọn lịch hiển thị, chọn tài khoản mặc định để đẩy việc
- ✅ Đẩy việc Wind → Google (tạo/sửa/xoá/hoàn thành ✓, lặp RRULE)
- ✅ Kéo Google → Wind (60 ngày trước → 180 ngày tới), cập nhật ngược việc đã sửa trên Google
- ✅ Sửa/xoá/dời/tick hoàn thành sự kiện Google ngay trong app
- ✅ Chấm xanh ở mục Tài khoản khi đã kết nối (vàng: đang đồng bộ, đỏ: lỗi)
- 🟡 Việc lặp: chưa đẩy được "bỏ qua một lần" (EXDATE) lên Google
- ⬜ Tạo sự kiện mới vào lịch phụ (không phải lịch chính)
- ⬜ Đồng bộ nhanh hơn bằng `syncToken` thay vì tải lại cả khoảng thời gian

## 5. Đóng gói & phát hành

- ✅ Tauri v2: autostart cùng Windows, thông báo, chỉ 1 cửa sổ
- ✅ `run.bat` (có Rust → app, không có → bản web)
- ✅ Rust đã cài trên máy dev, `npm run dev` chạy được
- ✅ Client ID gắn trong `src/config.js` **chỉ trên máy dev** (không đẩy lên GitHub)
- ✅ Google Cloud project "Wind Planner": External, **In production**, giới hạn 100 người dùng
- ✅ Website Vercel: trang chủ, `/privacy`, `/terms`, bản web `/app`
- 🟡 `npm run build` → `Wind Planner_1.0.0_x64-setup.exe` — **tạm hoãn theo yêu cầu**
- ⬜ GitHub Actions build .exe tự động
- ⬜ Tự cập nhật (Tauri updater + GitHub Releases)
- ⬜ Ký số file .exe (tránh cảnh báo SmartScreen)
- ⬜ Nộp xác minh Google (chỉ cần nếu vượt 100 người dùng)

## 6. Lỗi đã biết / cần theo dõi

- 🟡 Chạy thẳng `target\debug\wind-planner.exe` sẽ báo "127.0.0.1 refused" → luôn mở bằng `run.bat` (bản dev) hoặc dùng bộ cài (bản build)
- 🟡 Đóng cửa sổ cmd của `run.bat` thì app tắt theo (chỉ ở chế độ dev)
