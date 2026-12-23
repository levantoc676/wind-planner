# Những việc bạn tự làm

Code của các nhóm A–I đã nằm trong `main`. Còn lại là những việc cần tài khoản của bạn (GitHub, Google Cloud, Vercel, Upstash) hoặc cần thử bằng tay trên máy thật. Mỗi mục có ghi rõ mục tương ứng trong [plan2.md](../plan2.md). Xong mục nào thì đổi 🟡/⬜ thành ✅ ở đó.

**Thứ tự nên làm:**

1. [Khởi động lại bản dev](#1-khởi-động-lại-bản-dev) (5 phút)
2. [Thử AI với key Gemini riêng](#2-h0-key-gemini-riêng-và-thử-ai) (15 phút)
3. [Bật Google Drive](#3-g0-bật-google-drive-trên-google-cloud) rồi [thử đồng bộ trên 2 máy](#4-g11g13-thử-đồng-bộ-trên-2-máy-thật) (1 giờ)
4. [Thử bằng tay các phần còn lại](#5-thử-bằng-tay-các-phần-còn-lại) (30 phút)
5. [Chuẩn bị phát hành](#6-c1c3-chuẩn-bị-phát-hành-làm-một-lần) rồi [phát hành bản đầu](#7-phát-hành-bản-đầu) (45 phút)
6. [Lượt AI miễn phí chung](#8-h5h7-lượt-ai-miễn-phí-chung-tuỳ-chọn) (tuỳ chọn, 30 phút)
7. [Dọn dẹp](#9-dọn-dẹp)

> **Nguyên tắc bí mật:** khoá ký, mật khẩu khoá, client secret, key Gemini, token Upstash **không** được commit vào git, không dán vào issue hay chat công khai. Chỉ cất trong GitHub Secrets, biến môi trường Vercel, Windows Credential Manager và trình quản lý mật khẩu của bạn.

---

## 1. Khởi động lại bản dev

Phần Rust có thêm lệnh mới (kho khoá, ảnh nền, quyền Drive) nên bản dev đang chạy phải build lại.

1. Ở terminal đang chạy `npm run dev`, bấm **Ctrl+C** và đóng cửa sổ app.
2. Chạy lại:
   ```powershell
   npm run dev
   ```
   Lần đầu sẽ biên dịch lại thêm vài phút vì có crate `keyring` mới.
3. **Đăng nhập Google lại** ở trang **Tài khoản**. Token giờ nằm trong Windows Credential Manager, mà bản dev (`vn.wind.planner.dev`) có kho riêng, khác bản cài.
4. Kiểm tra token đã vào kho khoá:
   - Mở **Control Panel → Credential Manager → Windows Credentials**.
   - Phải thấy mục có tên `google:<email của bạn>` thuộc `vn.wind.planner.dev`.
   - Mở `%APPDATA%\vn.wind.planner.dev\data.json` bằng Notepad, tìm chữ `refreshToken`: **không** được có.

Nếu có lỗi thì xem terminal đang chạy `npm run dev`. Bấm F12 trong app để mở DevTools và xem tab Console.

---

## 2. H0: key Gemini riêng và thử AI

### Tạo key

1. Mở <https://aistudio.google.com/apikey>, đăng nhập Google.
2. Bấm **Create API key**, chọn một project (hoặc để AI Studio tạo mới), chép key (bắt đầu bằng `AIza…`).
3. Xem quota thật: trong AI Studio mở **Usage & billing** hoặc **Rate limits**, ghi lại số lượt mỗi phút (RPM) và mỗi ngày (RPD) của model `gemini-2.5-flash`. Bạn cần số RPD ở bước 8.
4. Cất key vào trình quản lý mật khẩu.

### Dán key vào app

1. **Cài đặt → AI**, dán key vào ô, bấm **Lưu**, rồi **Kiểm tra key**.
   - Thấy "Key dùng được ✓, có model gemini-2.5-flash" là xong.
   - Báo không thấy model: AI Studio có thể đã đổi tên model. Xem tên trong AI Studio rồi điền vào ô **Model**.
2. Key ở bản .exe nằm trong Credential Manager (mục `ai:gemini`), không nằm trong `data.json`, file sao lưu hay Drive.

### Thử 10 câu (H10)

Mở **Kế hoạch → ✨ AI** (hoặc Ctrl+J), lần lượt thử các câu dưới. Với mỗi câu, xem thẻ xem trước có đúng không **trước khi** bấm "Thêm vào kế hoạch".

| # | Câu | Kết quả đúng |
|---|---|---|
| 1 | `mai 3h chiều họp nhóm` | 1 việc, ngày mai, 15:00 |
| 2 | `thứ 6 tuần sau nộp báo cáo quan trọng` | thứ sáu của tuần sau, đánh dấu Quan trọng |
| 3 | `mỗi sáng thứ 2 chạy bộ` | lặp Hằng tuần, thứ hai gần nhất, 08:00, nhóm Cuộc sống |
| 4 | `tối nay 8h học tiếng Anh 1 tiếng` | hôm nay 20:00–21:00, nhóm Học tập |
| 5 | `mua sữa, gọi cho mẹ, đóng tiền điện` | 3 việc, không ngày (xem ở nút “việc chưa có ngày”) |
| 6 | `9h sáng mai họp ở phòng 2 với anh Nam` | ghi chú có "phòng 2", "anh Nam"; tên việc không chứa giờ |
| 7 | `ngày 5 hằng tháng trả tiền nhà` | lặp Hằng tháng, ngày 5 |
| 8 | `mốt đi khám răng lúc 14h30` | ngày kia, 14:30 |
| 9 | `uống thuốc mỗi ngày lúc 7h` | lặp Hằng ngày, 07:00 |
| 10 | `chủ nhật này dọn nhà, thứ 7 tuần sau sinh nhật Lan` | 2 việc, đúng hai ngày |
| 11 | `asdfgh` | báo "AI chưa hiểu câu này", câu vẫn còn trong ô |

Câu nào sai thì ghi lại câu và kết quả. Lời nhắc nằm trong `src/core.js` (`aiTaskPrompt`), sửa ở đó.

Thử thêm:
- **Gợi ý môn học (H11):** **Học tập → + Môn học**, gõ tên (VD "Tiếng Anh giao tiếp"), mô tả "mất gốc, 2 tháng", bấm **✨ AI gợi ý**. Ô danh sách phải được điền dạng nhiệm vụ và `- buổi học`; sửa được trước khi bấm Tạo môn.
- **Lỗi (H9):** tắt Wi-Fi rồi bấm Tạo: phải báo mất mạng và giữ nguyên câu. Sửa key thành sai: phải báo "Key Gemini không đúng".

---

## 3. G0: bật Google Drive trên Google Cloud

Làm trên đúng project Google Cloud đang chứa OAuth client của Wind Planner (client ID nằm trong `src/config.js`).

### Bật Drive API

1. Mở <https://console.cloud.google.com/apis/library/drive.googleapis.com>, kiểm tra góc trên đúng project.
2. Bấm **Enable**.

### Thêm quyền `drive.file` vào màn hình xin quyền

1. Mở **Google Auth Platform → Data access** (giao diện cũ: **APIs & Services → OAuth consent screen → Edit app → Scopes**).
2. Bấm **Add or remove scopes**, tìm `.../auth/drive.file` (mô tả: "See, edit, create, and delete only the specific Google Drive files you use with this app"), tick, **Update**, rồi **Save**.
3. `drive.file` thuộc loại quyền không nhạy cảm, nên Google không bắt xác minh app. Giới hạn 100 người dùng thử vẫn như cũ.
4. Nếu app còn ở chế độ **Testing**: vào **Audience** kiểm tra email của bạn (và người dùng thử) có trong **Test users**.

### Cập nhật trang `/privacy`

Trang [site/privacy.html](../site/privacy.html) đã có mục Drive, AI và lượt chung. Vercel tự deploy khi `main` thay đổi. Kiểm tra <https://wind-planner.vercel.app/privacy> có đoạn "File do Wind Planner tạo trong Google Drive (drive.file)". Nếu chưa có, vào Vercel → project → **Deployments** xem bản mới nhất có lỗi không.

### Bật trong app

1. **Cài đặt → Dữ liệu → Đồng bộ qua Google Drive → Cấp quyền Drive**.
2. Trình duyệt mở trang Google: chọn đúng tài khoản, **tick ô quyền Google Drive**, bấm Continue.
3. Về app: công tắc bật, dòng trạng thái hiện "Lần cuối hh:mm".
4. Vào <https://drive.google.com>: phải có thư mục **Wind Planner** chứa một file `wind-<mã máy>.json`.

Nếu bỏ tick quyền Drive ở trang Google, app phải báo "Chưa có quyền Google Drive" và vẫn chạy bình thường (G1).

---

## 4. G11–G13: thử đồng bộ trên 2 máy thật

Cần 2 máy (gọi là A và B) cài **cùng một bản**, đăng nhập **cùng một tài khoản Google**, cùng bật đồng bộ Drive.

- Hai bản dev trên hai máy dùng được.
- Không dùng bản dev và bản cài trên **cùng một máy** để giả làm 2 máy: chúng có mã máy khác nhau nên chạy được, nhưng dễ nhầm dữ liệu.

**Trước khi thử:** trên mỗi máy, **Cài đặt → Dữ liệu → Sao lưu dữ liệu → Xuất file** để có bản dự phòng.

Sau mỗi bước, trên máy kia bấm **Đồng bộ ngay** (hoặc đợi tối đa 5 phút).

### G11: thêm, sửa, xoá

| Bước | Làm ở máy A | Kết quả đúng ở máy B |
|---|---|---|
| 1 | Thêm việc "Thử đồng bộ 1" ngày mai 10:00 | Có việc đó, đúng giờ |
| 2 | Sửa tên thành "Thử đồng bộ 1 (sửa)" | Tên mới |
| 3 | Thêm ghi chú, tick một thói quen hôm nay, thêm một khoản chi | Có đủ cả ba |
| 4 | Xoá việc ở bước 1 | Việc biến mất, **không sống lại** sau vài lần đồng bộ |
| 5 | Mở Google Calendar | Mỗi việc chỉ có **một** sự kiện, không trùng |
| 6 | Tạo một môn học có 3 buổi | B có môn học; Kế hoạch của B có các buổi, **không nhân đôi** |

### G12: hai máy cùng offline

1. Tắt mạng cả A và B.
2. Ở A sửa ghi chú X; ở B sửa ghi chú Y (khác X). Ở **cả hai** sửa cùng một ghi chú Z với nội dung khác nhau.
3. Bật mạng A, đợi đồng bộ xong; rồi bật mạng B, đợi đồng bộ; rồi bấm Đồng bộ ngay ở A.
4. Kết quả đúng ở cả hai máy:
   - X và Y đều mang bản đã sửa.
   - Z mang bản sửa sau; có thêm ghi chú "Z (bản bị ghi đè)" chứa bản kia.
   - Thư mục `backups` có file `snap-…-merge-lost.json`.
5. Thói quen: tick ngày 1 ở A, tick ngày 2 ở B khi offline. Sau đồng bộ cả hai ngày đều được tick.

### G13: cập nhật từ bản cũ

1. Trên một máy còn bản cũ (trước nhóm A) có dữ liệu thật, cài bản mới.
2. Mở app: số việc, ghi chú, thói quen, khoản chi phải giữ nguyên.
3. Thư mục `%APPDATA%\vn.wind.planner\backups` có file `snap-…-pre-v4.json` (bản trước khi chuyển đổi).
4. Bật Drive: có thêm `snap-…-pre-drive-sync.json`.

### Các lỗi cần thử (G10)

- **Xoá file trên Drive:** xoá file `wind-<máy A>.json` trong Drive, bấm Đồng bộ ngay ở A → file được tạo lại.
- **Xoá cả thư mục Wind Planner:** đồng bộ lại → thư mục và file được tạo lại, dữ liệu trong app không mất.
- **Thu hồi quyền:** vào <https://myaccount.google.com/permissions>, gỡ Wind Planner → app báo cần đăng nhập lại, vẫn dùng được offline.

Gặp lỗi: chụp dòng trạng thái ở Cài đặt → Dữ liệu và tab Console (F12).

---

## 5. Thử bằng tay các phần còn lại

### Học tập và Google Calendar (F6, F7)

Cần đã kết nối Google và bật "Đẩy việc lên Google".

1. **Học tập → Lịch học**: chọn ngày học có hôm nay, bật "Đưa buổi học 14 ngày tới sang Kế hoạch".
2. Tạo môn có vài buổi. Kế hoạch và Google Calendar phải có các sự kiện "📚 Môn: …".
3. **Tick trên Google:** sửa tên sự kiện thêm `✓ ` ở đầu. Sau đồng bộ, buổi học trong app thành Đã xong.
4. **Dời trên Google:** kéo sự kiện sang ngày khác. Buổi học giữ ngày mới (ghi "đã dời"), các buổi khác xếp lại quanh nó.
5. **Xoá trên Google:** xoá một sự kiện. App báo "… buổi học về chưa xếp lịch"; buổi đó nằm ở mục **Chưa xếp lịch**, bấm **Xếp lịch lại** thì nó quay về lịch.
6. **Tick trong app:** tick ở Học tập → sự kiện trên Google có `✓ `.

### Ảnh nền (I5)

Chỉ có ở bản .exe: **Cài đặt → Chung → Ảnh nền**.

1. Chọn một ảnh **sáng** (trời, biển) và một ảnh **tối** (đêm). Với mỗi ảnh, kéo **Độ phủ màu nền** và **Độ nhoè**, đi qua Kế hoạch, Học tập, Chi tiêu. Chữ phải dễ đọc ở cả giao diện sáng và tối.
2. Dán đường dẫn có dấu và khoảng trắng, VD `D:\Ảnh nền\rừng thông.jpg` (Shift + chuột phải vào file → **Copy as path** rồi dán, có ngoặc kép cũng được).
3. Đổi tên file gốc rồi mở lại app: app dùng màu nền, báo "Không thấy file ảnh", giữ đường dẫn; đổi tên lại rồi bấm **Thử lại** → ảnh hiện lại.
4. **Bỏ ảnh**: file gốc vẫn còn.
5. Thử một file `.png` thật ra là file văn bản đổi đuôi: phải báo "Chỉ nhận ảnh JPG, PNG hoặc WebP".

### Mở khi bật máy (B6) và sổ thu chi (D7)

- Cài bản .exe, bật **Mở khi bật máy tính**, khởi động lại Windows: app tự mở, cửa sổ to.
- **Chi tiêu → Xuất CSV**, mở bằng Excel: tiếng Việt đúng dấu. Nếu Excel dồn hết vào một cột (do vùng Việt Nam dùng dấu `;`), dùng **Data → From Text/CSV**.
- Nhập lại chính file vừa xuất: mọi dòng phải được đánh dấu trùng.

---

## 6. C1–C3: chuẩn bị phát hành (làm một lần)

### C1: repo phát hành

1. Trên GitHub tạo repo **public** tên `wind-planner-releases` (tài khoản `levantoc676`).
2. Tick **Add a README file**: repo trống thì không tạo release được.

### C2: khoá ký Tauri

1. Ở thư mục dự án chạy:
   ```powershell
   npx tauri signer generate -w $env:USERPROFILE\.tauri\wind-planner.key
   ```
2. Đặt mật khẩu khi được hỏi. Lệnh tạo ra 2 file:
   - `wind-planner.key`: khoá bí mật
   - `wind-planner.key.pub`: khoá công khai
3. **Cất file `wind-planner.key` và mật khẩu ở ít nhất 2 nơi** (USB và trình quản lý mật khẩu). Mất khoá này thì mọi máy đã cài không nhận được bản cập nhật nào nữa, phải gỡ và cài lại.

### C3: dán khoá công khai

1. Mở `wind-planner.key.pub` bằng Notepad, chép toàn bộ nội dung (một dòng dài).
2. Mở [src-tauri/tauri.conf.json](../src-tauri/tauri.conf.json), thay chuỗi `CHUA_CO_KHOA__CHAY_tauri_signer_generate_ROI_DAN_PUBLIC_KEY_VAO_DAY` ở `plugins.updater.pubkey` bằng nội dung vừa chép.
3. Commit và push:
   ```powershell
   git add src-tauri/tauri.conf.json
   git commit -m "Thêm public key cho updater"
   git push
   ```
   Khoá **công khai** commit được, khoá bí mật thì không bao giờ.

### Token cho repo phát hành

1. GitHub → avatar → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Repository access:** *Only select repositories* → chọn `wind-planner-releases`.
3. **Permissions → Repository permissions → Contents:** *Read and write*.
4. Đặt hạn dài (VD 1 năm), ghi lịch nhắc gia hạn. Chép token.

### Secrets trong repo chính

Repo `wind-planner` → **Settings → Secrets and variables → Actions → New repository secret**, thêm 5 secret:

| Tên | Giá trị |
|---|---|
| `TAURI_SIGNING_PRIVATE_KEY` | toàn bộ nội dung file `wind-planner.key` |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | mật khẩu khoá |
| `GOOGLE_CLIENT_ID` | client ID OAuth loại Desktop app (giống trong `src/config.js`) |
| `GOOGLE_CLIENT_SECRET` | client secret của client đó |
| `RELEASES_TOKEN` | token vừa tạo |

---

## 7. Phát hành bản đầu

Workflow sẽ dừng ngay nếu thiếu pubkey hoặc thiếu secret, nên làm xong bước 6 trước.

1. Ở nhánh `main`, cây làm việc sạch (file chưa thêm vào git như `plan3.md` không tính):
   ```powershell
   git switch main
   git pull
   npm run release -- minor --notes "Học tập kiểu nhiệm vụ\nĐồng bộ qua Google Drive\nTạo việc bằng AI\nẢnh nền" --dry-run
   ```
   Xem kết quả `--dry-run` đúng rồi chạy lại **không có** `--dry-run`.
2. Mở tab **Actions** của repo `wind-planner`, theo dõi workflow **Phát hành** (khoảng 10–20 phút).
3. Xong thì repo `wind-planner-releases` có release mới với bộ cài `.exe` và `latest.json`.
4. Kiểm tra <https://wind-planner.vercel.app/latest.json> trả về JSON có đúng version mới.
5. **Thử tự cập nhật:** cài bản này lên một máy, rồi phát hành thêm một bản `patch`. Trong vòng vài phút sau khi mở app (hoặc bấm **Cài đặt → Chung → Kiểm tra cập nhật**) phải có hộp hỏi cập nhật. Cập nhật xong dữ liệu còn nguyên, `backups` có `snap-…-pre-update-….json` (C7, C15).

---

## 8. H5–H7: lượt AI miễn phí chung (tuỳ chọn)

Cho người dùng bản .exe đã kết nối Google dùng AI mà không cần tự tạo key. Mọi lượt đều tính vào **key Gemini của bạn**.

### Upstash Redis

1. Đăng nhập <https://console.upstash.com>, **Create Database** (loại Redis), region gần Singapore, gói Free.
2. Trong trang database, phần **REST API**, chép `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`.

### Biến môi trường trên Vercel

Vercel → project `wind-planner` → **Settings → Environment Variables**, thêm cho môi trường **Production**:

| Tên | Giá trị |
|---|---|
| `GEMINI_API_KEY` | key Gemini dùng chung (nên tạo key riêng cho máy chủ, khác key cá nhân) |
| `GEMINI_MODEL` | `gemini-2.5-flash` (hoặc tên model hiện có trong AI Studio) |
| `GOOGLE_CLIENT_ID` | client ID OAuth Desktop app (giống `src/config.js`) |
| `UPSTASH_REDIS_REST_URL` | từ Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | từ Upstash |
| `AI_USER_DAILY` | `25` (số lượt mỗi người mỗi ngày) |
| `AI_APP_DAILY` | thấp hơn RPD thật của key, VD RPD 500 thì đặt `400` |
| `AI_USER_PER_MIN` | `6` |

Đổi biến môi trường **không** tự áp dụng: vào **Deployments**, mở bản mới nhất → **⋯ → Redeploy**.

### Kiểm tra

1. Mở <https://wind-planner.vercel.app/api/parse-task> trên trình duyệt: phải trả `{"error":"method"}`, tức là hàm đã chạy.
2. Trong app .exe: **Cài đặt → AI → Xoá key** (để không dùng key riêng). Dòng trạng thái phải ghi "đang dùng lượt miễn phí chung … qua tài khoản <email>".
3. Tạo việc bằng AI: góc dưới hộp hiện "Còn 24 lượt miễn phí hôm nay".
4. Lỗi 503 nghĩa là thiếu biến môi trường; 401 nghĩa là `GOOGLE_CLIENT_ID` trên Vercel khác client ID trong app.
5. Trong Upstash → **Data Browser** thấy các khoá `ai:u:…`, `ai:all:<ngày>`.

Muốn tắt lượt chung: xoá `GEMINI_API_KEY` trên Vercel rồi redeploy. App sẽ nhắc người dùng thêm key riêng.

---

## 9. Dọn dẹp

Worktree `../wp-build` chỉ dùng để build thử, đang trỏ vào commit cũ:

```powershell
git worktree remove ..\wp-build
git worktree prune
```

Nếu báo còn file chưa commit thì thêm `--force` (chỉ có file build trong đó).

Các nhánh tính năng đã nằm hết trong `main`, xoá được:

```powershell
git branch -d a-data-foundation b-settings c-release d-money e-background f-study g-drive-sync h-ai i-polish h-ai-shared
```

---

## Bảng kiểm nhanh

- [ ] 1. Chạy lại `npm run dev`, đăng nhập Google lại, token có trong Credential Manager
- [ ] 2. Key Gemini riêng, thử 11 câu, gợi ý môn học, lỗi mất mạng và sai key
- [ ] 3. Bật Drive API, thêm quyền `drive.file`, trang `/privacy` đã cập nhật, bật đồng bộ trong app
- [ ] 4. Thử 2 máy: G11, G12, G13, các lỗi G10
- [ ] 5. Học tập với Google Calendar, ảnh nền, mở khi bật máy, CSV với Excel
- [ ] 6. Repo phát hành, khoá ký (cất 2 nơi), pubkey, token, 5 secret
- [ ] 7. Phát hành bản đầu, thử tự cập nhật
- [ ] 8. (Tuỳ chọn) Upstash, biến môi trường Vercel, redeploy, thử lượt chung
- [ ] 9. Xoá worktree và các nhánh cũ
- [ ] Đổi trạng thái các mục tương ứng trong `plan2.md`
