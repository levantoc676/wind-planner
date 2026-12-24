# Wind Planner: Kế hoạch phát triển

> Cập nhật: 15/12/2026 · Repo: `levantoc676/wind-planner` · Web: https://wind-planner.vercel.app
>
> Ký hiệu: ✅ xong · 🟡 làm dở · ⬜ chưa làm · Cỡ việc: **S** nhỏ, **M** vừa, **L** lớn
>
> Mã trong ngoặc, ví dụ `(cũ: Cập nhật 7.4)`, trỏ về mục trong bản ghi chú gốc.

## 1. Thứ tự làm

| Thứ tự | Bản | Nội dung | Cỡ | Phải xong trước |
|---|---|---|---|---|
| 1 ✅ | chưa phát hành | **A. Nền dữ liệu**: sửa lỗi, thêm `updatedAt`, `deletedAt`, `schemaVersion`, test | M | không |
| 2 | **1.0.0 → 1.0.1** | **B. Trang Cài đặt** và **C. Phát hành, tự cập nhật** | L | A |
| 3 ✅ | **1.1.0** | **D. Sổ thu chi** và **E. Màu nền** | M | A, B |
| 4 🟡 | **1.2.0** | **F. Học tập**: dữ liệu, xếp lịch, màn Hôm nay | L | A |
| 5 | **1.3.0** | **G. Đồng bộ qua Google Drive** (chỉ dữ liệu) | L | A, C; nên sau F |
| 6 | **1.4.0** | **H. AI** tạo task, rồi AI chia nhỏ môn học | L | B, C; phần môn học cần F |
| 7 | **1.5.0** | **I. Phần đẹp thêm**: bản đồ học tập, ảnh nền, avatar | M | E, F |

**Vì sao xếp như vậy**

- **A trước tiên:** thu chi, học tập và đồng bộ đều ghi vào cùng một khối dữ liệu. Thêm `updatedAt` và dấu "đã xoá" sau cùng thì phải sửa lại từng tính năng.
- **Tự cập nhật trước khi gửi app cho ai:** bản không có updater thì không tự lên bản mới được, người dùng phải cài tay lại.
- **Cài đặt trước các tính năng khác:** cập nhật, màu nền, key Gemini và trạng thái đồng bộ đều thêm mục vào trang này.
- **Học tập trước Drive:** Drive là phần rủi ro mất dữ liệu cao nhất, nên làm khi cấu trúc dữ liệu đã ổn định.
- **AI khá độc lập:** nếu cần AI sớm, có thể đưa H lên trước F hoặc G. Khi đó chỉ làm H1–H4.

## 2. Đánh giá khả thi

Dựa trên code trong repo ngày 15/12/2026 và tài liệu của Google, Tauri.

| Tính năng | Kết luận | Điểm cần sửa trong kế hoạch gốc |
|---|---|---|
| Sổ thu chi, CSV | ✅ Làm được, ít rủi ro | Không |
| Trang Cài đặt | ✅ Làm được | Bỏ cách gọi `run.bat` chạy ẩn (xem B3) |
| Màu nền | ✅ Làm được | Không |
| Ảnh nền từ máy | ✅ Làm được, chỉ bản .exe | Đường dẫn ảnh chỉ đúng trên một máy nên không đồng bộ |
| Tự cập nhật | ✅ Làm được | Mất khoá ký là không cập nhật được cho máy đã cài |
| Học tập: lịch, màn Hôm nay | ✅ Làm được, việc lớn | Sync hiện xoá luôn việc khi sự kiện Google bị xoá, phải sửa để buổi học không mất |
| Học tập: bản đồ, kéo thả | ✅ Làm được | Để sau, không cần cho việc học hằng ngày |
| Đồng bộ Drive, bản .exe | ⚠️ Làm được, rủi ro cao | Hai kế hoạch Drive mâu thuẫn nhau, đã gộp ở mục 3 |
| Đồng bộ Drive, bản web | ❌ Chưa làm | Bản web chưa có đăng nhập Google; cần OAuth client loại Web và cách giữ phiên khác |
| AI dùng key chung | ⚠️ Làm được, thiếu 2 phần | Cần nơi lưu bộ đếm lượt và giới hạn tổng cho cả app |
| AI dùng key chung trên web | ❌ Chưa làm | Không có đăng nhập nên không đếm lượt theo người được. Bản web chỉ dùng key riêng |
| AI đọc đủ 10 trường | ⚠️ Cắt bớt | App chưa có mức ưu tiên nhiều bậc và chưa có "nhắc trước N phút" |

### Giới hạn bên ngoài

- **Google, 100 người dùng:** app xin quyền Calendar mà chưa xác minh thì bị giới hạn 100 người, tính trọn đời project và không đặt lại được. Quyền `drive.file` và `drive.appdata` đều thuộc loại không nhạy cảm, nên thêm Drive không làm việc xác minh nặng hơn.
- **Gemini, quota:** tính theo project, không theo key. Nguồn bên thứ ba ghi gói miễn phí của Flash-Lite là khoảng 500 lượt/ngày. Với 25 lượt/người thì chỉ đủ cho **20 người dùng hết lượt**. Xem số thật trong AI Studio.
- **Gemini, riêng tư:** ở gói miễn phí, Google được dùng nội dung gửi lên để cải thiện sản phẩm, người duyệt có thể đọc, và điều khoản yêu cầu **không gửi thông tin cá nhân**. Câu tạo task rất dễ chứa loại thông tin này.
- **Gemini, đối tượng:** người dùng phải từ 18 tuổi. Nếu có người dùng ở EEA, Anh hoặc Thuỵ Sĩ thì phải dùng gói trả phí.
- **SmartScreen:** vẫn cảnh báo khi cài vì file .exe chưa ký số. Khoá ký của Tauri không thay được chứng chỉ ký số này.

### Lỗi tìm thấy khi đọc code

| Lỗi | Hậu quả | Sửa ở |
|---|---|---|
| File sao lưu JSON chứa cả token Google | Gửi file cho người khác là lộ quyền vào lịch | A1 |
| Nhập `1.5tr` ra 15.000.000; `45.5k` ra 455.000; `1tr5` ra 1 đồng | Sai số liệu thu chi | A2 |
| Sự kiện do Wind tạo mà máy này không có việc tương ứng thì bị ẩn hẳn | Máy thứ hai không thấy việc của máy thứ nhất | A3 |
| Bản dev và bản cài dùng chung `data.json` | Thử nghiệm có thể làm hỏng dữ liệu thật | A4 |
| `data.json.bak` chỉ là lần lưu ngay trước đó | Dữ liệu hỏng mà lưu thêm 2 lần là mất bản tốt | A5 |

## 3. Chỗ chồng chéo đã gộp

| Kế hoạch gốc | Đã chốt trong file này |
|---|---|
| Drive: mục 8 dùng `drive.appdata` (thư mục ẩn), mục "Lưu dữ liệu và ảnh" dùng `drive.file` (thư mục `Wind Planner`) | Dùng **`drive.file`**, vì mục này ghi rõ là "Quyết định" |
| Drive: mỗi máy một file, hay một file JSON chung | **Mỗi máy một file** rồi gộp. Hai máy ghi chung một file thì có thể đè nhau |
| Ảnh nền: chỉ lưu đường dẫn, hay nén và upload Drive | Chỉ lưu đường dẫn, là cài đặt riêng từng máy. Upload ảnh nền để sau |
| "Nhóm Dữ liệu", "Kiểm tra cập nhật", "Ảnh nền", "Key Gemini", "Đồng bộ ngay" nằm ở 5 kế hoạch | Tất cả đặt vào khung Cài đặt ở B |
| `updatedAt`, `schemaVersion`, dấu đã xoá xuất hiện 2 lần | Làm một lần ở A |
| Cập nhật trang `/privacy` cho Drive; phần AI không nhắc tới | G và H đều phải cập nhật trước khi phát hành. Trang hiện ghi app không có máy chủ riêng |
| Cất token vào Credential Manager và cất key Gemini vào kho hệ điều hành | Một module Rust dùng chung, làm ở G2 |
| Gửi .exe cho người dùng thử (AI Phase 6) và phát hành 1.0.0 | Chỉ gửi sau khi C xong |
| Có bốn mục cùng đánh số 7 | Đánh lại bằng chữ A đến I |

## 4. Việc chi tiết

### A. Nền dữ liệu (làm ngay)

- ✅ **A1** (S) Xuất JSON: bỏ token Google và client secret. Khi khôi phục thì giữ tài khoản đang đăng nhập trên máy
- ✅ **A2** (S) Sửa hàm đọc tiền: `1.5tr`, `1,5tr`, `1tr5` = 1.500.000; `45.5k` = 45.500; `45.000`, `45k`, `2tr` vẫn đúng *(cũ: Thu chi 7.1)*
- ✅ **A3** (S) Sự kiện có `windTaskId` nhưng không có việc trên máy: hiện như sự kiện Google bình thường
- ✅ **A4** (S) Bản dev dùng `identifier` riêng (ví dụ `vn.wind.planner.dev`) để có thư mục dữ liệu riêng
- ✅ **A5** (S) Sao lưu `data.json` mỗi ngày một bản, giữ 7 bản; thêm bản sao trước mỗi lần chuyển đổi dữ liệu
- ✅ **A6** (M) `schemaVersion` và hàm chuyển đổi dữ liệu cũ *(cũ: Drive 8.3)*
- ✅ **A7** (M) `updatedAt` cho việc, thói quen, mục tiêu, thu chi; thêm `id` cho phiên Pomodoro *(cũ: 8.4)*
- ✅ **A8** (M) Xoá thì ghi `deletedAt`, gom về một hàm xoá và hoàn tác chung *(cũ: 8.5)*
- ✅ **A9** (S) Thói quen: lưu thời điểm tick và bỏ tick theo từng ngày *(chuẩn bị cho 8.9)*
- ✅ **A10** (S) Tách cài đặt: `settings` (đồng bộ được) và `device` (âm thanh, đường dẫn ảnh, tự khởi động)
- ✅ **A11** (S) Tách hàm đọc tiền, chuyển đổi dữ liệu, gộp dữ liệu ra file riêng; test bằng `node --test`, không cần cài thêm gì. *Hàm gộp chưa có vì chưa có gì dùng tới, viết ở G5*

**Xong khi:** mở bằng dữ liệu thật hiện tại, số việc, ghi chú, thói quen, thu chi không đổi; file sao lưu không còn token.

**Đã chốt khi làm A** (G5 cần biết):
- Code ở `src/core.js`, test ở `test/core.test.js`, chạy `npm test`. `schemaVersion` hiện là 2.
- Mục đã xoá được bỏ khỏi danh sách, và dấu xoá `{ id, deletedAt }` được ghi vào `S.removed.<loại>`, giữ 180 ngày. Không để mục đã xoá trong danh sách chính, vì như vậy mọi chỗ đọc dữ liệu phải lọc thêm.
- Thói quen: `log[ngày]` giữ nguyên như cũ; `logAt[ngày]` là giờ tick hoặc bỏ tick gần nhất. Tick không đổi `updatedAt` của thói quen.
- `device` gồm `sound`, `soundUrl`, `volume`, `autostartInit`. Khi khôi phục từ file, app giữ `google`, `gEvents`, `device` của máy đang dùng.
- Sao lưu nằm ở thư mục `backups`: `data-<ngày>.json` (7 bản) và `snap-<giờ>-<lý do>.json` (10 bản: trước khi nâng cấp dữ liệu, khôi phục, đặt lại).

### B. Trang Cài đặt

- ✅ **B1** (M) Menu dọc bên trái, nội dung bên phải, mặc định mở nhóm Chung, nhớ nhóm đang xem. Nhóm: **Chung**, **Thông báo & âm thanh**, **Dữ liệu**, **Phím tắt** *(cũ: Cài đặt 7.1)*
- ✅ **B2** (S) Đổi tên "Mở cùng Windows" thành "Mở khi bật máy tính", đặt đầu nhóm Chung
- ✅ **B3** (S) Bản dev: **không đăng ký tự khởi động**, ẩn nút. Cách này thay cho việc gọi `run.bat` chạy ẩn, vì lỗi "127.0.0.1 refused" chỉ có ở bản dev. Xoá mục khởi động cũ đang trỏ vào `target\debug`
- ✅ **B4** (S) Nếu nút đang bật, mỗi lần mở app ghi lại đường dẫn khởi động
- ✅ **B5** (S) Mở to khi bật máy (theo đề xuất trong ghi chú gốc)
- 🟡 **B6** Kiểm tra: ~~giao diện sáng và tối, cửa sổ 1000×640~~ (đã chụp bản web); bật và tắt nút rồi khởi động lại máy với bản cài .exe (**chưa làm, cần bản cài**); ~~cập nhật README~~

### C. Phát hành và tự cập nhật (1.0.0 → 1.0.1)

**Bạn tự làm**
- ⬜ **C1** Tạo repo public `wind-planner-releases`, chỉ chứa bộ cài
- ⬜ **C2** Tạo khoá ký Tauri, cất ít nhất 2 bản sao ở 2 nơi khác nhau
- ⬜ **C3** GitHub Secrets: khoá ký, mật khẩu khoá, Google Client ID và secret, token đăng bộ cài

**Code**
- ✅ **C4** (S) Build thử .exe trên máy trước. Repo chưa có bản build nào nên cần biết sớm nếu lỗi
- ✅ **C5** (S) Một nơi ghi version là `package.json`; `tauri.conf.json` đọc từ đó, script cập nhật `Cargo.toml` *(cũ: Cập nhật 7.4)*
- ✅ **C6** (M) Updater plugin: public key, quyền `updater:default`, `createUpdaterArtifacts` *(7.5)* — **còn dán public key** vào `plugins.updater.pubkey` sau khi làm C2
- 🟡 **C7** (S) Địa chỉ kiểm tra đặt ở `wind-planner.vercel.app` rồi chuyển tiếp sang repo phát hành. Tài liệu Tauri không nói rõ về chuyển tiếp nên phải thử; nếu không chạy thì đặt thẳng `latest.json` trên Vercel *(7.6)* — đã đặt chuyển tiếp trong `vercel.json`, kèm địa chỉ GitHub dự phòng; thử được khi đã có bản phát hành đầu tiên
- ✅ **C8** (M) GitHub Actions: tag `v*` → tạo `config.js` từ Secrets → chạy test → build → ký → đăng bộ cài và `latest.json` *(7.7)* — chạy được khi xong C1–C3
- ✅ **C9** (S) `npm run release`: tăng version, commit, tạo tag, push *(7.8)*
- ✅ **C10** (M) Hộp hỏi cập nhật: version, thay đổi, **Cập nhật ngay** / **Để sau**; kiểm tra lúc mở app và mỗi 6 giờ; không hỏi khi đang Pomodoro hoặc báo thức *(7.9, 7.10)*
- ✅ **C11** (S) Cài đặt → Chung: version, nút "Kiểm tra cập nhật", chấm báo có bản mới *(7.11)*
- ✅ **C12** (S) Trước khi cập nhật: lưu ngay và sao lưu theo version. Trên Windows app tự thoát khi bắt đầu cài, nên phải lưu xong mới gọi cài *(7.12)*

**Kiểm thử**
- ⬜ **C13** Cài tay 1.0.0 trên máy thật, phát hành 1.0.1, cập nhật: app tự mở lại, dữ liệu và đăng nhập Google còn nguyên *(7.13, 7.14)*
- ⬜ **C14** Mất mạng và bấm "Để sau": app vẫn chạy *(7.15)*
- 🟡 **C15** Viết hướng dẫn cài lần đầu (SmartScreen → More info → Run anyway), rồi gửi 1–2 người dùng thử — đã viết [docs/huong-dan-cai-dat.md](docs/huong-dan-cai-dat.md); gửi người dùng thử là việc của bạn

### D. Sổ thu chi (1.1.0)

- ✅ **D1** (M) Bấm vào một khoản để sửa; tách nhóm Thu và nhóm Chi *(cũ: Thu chi 7.1)*
- ✅ **D2** (M) Thêm, đổi tên, xoá nhóm; xoá nhóm không làm mất khoản đã ghi
- ✅ **D3** (S) Danh sách gom theo ngày có tổng; tìm theo ghi chú, lọc theo loại và nhóm
- ✅ **D4** (S) Xuất CSV tháng đang xem hoặc toàn bộ: UTF-8 có BOM, xử lý đúng dấu phẩy, ngoặc kép, xuống dòng; nút tải file mẫu *(7.2)*
- ✅ **D5** (M) Nhập CSV: tự nhận `,` hoặc `;`, đọc ngày `15/12/2026` và `2026-12-15`, số `45.000` và `45000` *(7.3)*
- ✅ **D6** (M) Xem trước: dòng hợp lệ, dòng lỗi kèm lý do, dòng nghi trùng (mặc định bỏ qua, tick lại được); chỉ thêm, không ghi đè; hoàn tác cả lần nhập
- 🟡 **D7** Kiểm tra: xuất rồi nhập vào sổ trống khớp số khoản và tổng tiền; mở bằng Excel đúng dấu; chạy trên app và web *(7.4)* — xuất rồi nhập khớp số khoản và tổng tiền (có test); đã chạy thử bản web. **Chưa thử**: mở bằng Excel, tải file trong bản .exe

### E. Màu nền (1.1.0)

- ✅ **E1** (M) Thẻ "Nền" trong Cài đặt → Chung: 12 màu có bản sáng và tối, mặc định màu mệnh Thổ; một nền chung cho mọi trang
- ✅ **E2** (S) Ô tự chọn màu, tự chỉnh độ sáng theo giao diện; lưu vào `settings.bg`
- ✅ **E3** Kiểm tra chữ dễ đọc ở mọi trang, sáng và tối; sao lưu rồi khôi phục giữ đúng màu *(test tương phản ≥ 7:1 cho mọi màu, kể cả màu tự chọn)*

### F. Học tập kiểu nhiệm vụ (1.2.0)

- ✅ **F1** (M) Dữ liệu `courses` → `quests` → `sessions`, có trong sao lưu *(cũ: Học tập bước 1)* *(schemaVersion 4, cài đặt lịch học ở `settings.study`)*
- ✅ **F2** (M) Thêm, sửa, xoá môn, nhiệm vụ (kèm evidence), buổi học (kèm "làm gì")
- ✅ **F3** (S) Dán cả danh sách để tạo nhanh; nút "Chuyển thành môn học" cho mục tiêu cũ
- ✅ **F4** (M) Tự xếp buổi vào ngày đã chọn, môn ưu tiên cao trước; tối đa 2 môn đang học; lỡ buổi thì dời các buổi sau. Viết thành hàm riêng có test *(bước 2)* *(`Core.scheduleStudy`; số môn xen kẽ chỉnh được trong Lịch học)*
- ✅ **F5** (M) **Màn Hôm nay**: buổi cần học, nút Bắt đầu (Pomodoro), nút Xong
- 🟡 **F6** (L) Đưa buổi học 14 ngày tới sang Kế hoạch và Google Calendar; tick ở đâu cũng cập nhật hai bên *(đã thử giữa Học tập và Kế hoạch: tick, dời ngày thì buổi được ghim, xoá việc thì về "chưa xếp lịch". Còn thử với tài khoản Google thật)*
- 🟡 **F7** (M) Xoá sự kiện trên Google thì buổi học về "chưa xếp lịch". Phải sửa bước xoá việc trong hàm `syncGoogle` *(xong phần code, còn thử với tài khoản Google thật)*

> Làm F1 → F5 trước rồi dùng thử vài ngày. F6 và F7 là phần khó nhất, làm sau vẫn học được.

### G. Đồng bộ qua Google Drive (1.3.0, chỉ bản .exe)

**Chuẩn bị (bạn tự làm)**
- ⬜ **G0** Bật Drive API, thêm quyền `drive.file` trong Google Cloud; cập nhật trang `/privacy` *(cũ: 8.1, 8.2)*

**Code**
- 🟡 **G1** (M) Thêm quyền vào đăng nhập; người dùng cũ cấp thêm quyền một lần; từ chối hoặc bỏ tick thì app vẫn chạy và chỉ lưu trên máy *(8.6)* *(xong code: nút "Cấp quyền Drive" xin thêm `drive.file` với `include_granted_scopes`; còn thử với Google thật sau G0)*
- ✅ **G2** (M) Chuyển token Google từ `data.json` sang Windows Credential Manager *(crate keyring; tự chuyển khi lưu lần đầu; không mở được kho khoá thì giữ trong file như cũ)*
- ✅ **G3** (S) Chọn một tài khoản chính để lưu dữ liệu *(8.7)*
- 🟡 **G4** (M) Tìm hoặc tạo thư mục `Wind Planner`, không tạo trùng; mỗi máy ghi một file JSON riêng *(8.8)* *(xong code, đã thử với Drive giả lập)*
- ✅ **G5** (L) Gộp theo từng mục, bản sửa sau thắng; thói quen gộp theo từng ngày; giữ lại bản bị ghi đè. Viết thành hàm riêng, test kỹ *(8.8–8.10)* *(`Core.mergeData`, 8 test; bản thua lưu vào `snap-…-merge-lost.json`, ghi chú sửa ở cả hai máy thì giữ hai bản)*
- ✅ **G6** (S) Không đưa lên Drive: token, key Gemini, `device`, `notified`, `gEvents`, `gDirty` *(8.11)*
- ✅ **G7** (M) ID sự kiện Google sinh từ ID việc để hai máy không tạo trùng. Google chỉ nhận ký tự `a-v` và `0-9`, dài từ 5, mà ID của app có cả `w-z` nên phải mã hoá (ví dụ hex). Gặp lỗi trùng ID thì chuyển sang sửa sự kiện *(8.12)*
- 🟡 **G8** (M) Đồng bộ khi mở app, vài giây sau khi sửa, khi có mạng lại và định kỳ; lần đầu sao lưu rồi mới gộp *(8.13)* *(xong code, đã thử với Drive giả lập)*
- ✅ **G9** (S) Cài đặt → Dữ liệu: trạng thái (đang đồng bộ, lúc nào, offline, lỗi) và nút "Đồng bộ ngay"
- 🟡 **G10** (S) Xử lý mất mạng, hết phiên, Drive đầy, file bị người dùng xoá *(xong code; file của máy bị xoá thì tạo lại đã thử với Drive giả lập; các lỗi còn lại cần Drive thật)*

**Kiểm thử trên 2 máy**
- 🟡 **G11** Thêm, sửa, xoá ở máy A → máy B khớp; không có sự kiện trùng; mục đã xoá không sống lại *(đã chạy với Drive và Calendar giả lập: hai máy khớp, không trùng sự kiện. Còn thử trên 2 máy thật)*
- ⬜ **G12** Hai máy cùng offline: sửa 2 mục khác nhau thì giữ cả hai; sửa cùng một ghi chú thì không mất bản nào
- ⬜ **G13** Cập nhật từ bản cũ, dữ liệu còn đủ

### H. AI (1.4.0)

**Chuẩn bị (bạn tự làm)**
- 🟡 **H0** Tạo Gemini API key, xem quota thật trong AI Studio; thêm `GEMINI_API_KEY`, `GEMINI_MODEL` vào `.env` và Vercel. Thêm `.env` vào `.gitignore` **trước**, vì hiện chưa có *(cũ: Phase 0)* *(đã thêm `.env` vào `.gitignore`; key và Vercel bạn tự làm)*

**Bước 1: key riêng (không cần server, làm trước)**
- ✅ **H1** (M) Schema rút gọn khớp với app: `title`, `date`, `time`, `endTime`, `cat`, `star`, `repeat` (ngày/tuần/tháng), `note`. Chưa làm `reminderMinutes` và priority nhiều mức *(Phase 1)*
- ✅ **H2** (M) Prompt tiếng Việt, ép JSON bằng schema, kèm ngày giờ hiện tại và múi giờ; tự kiểm tra kết quả bằng hàm nhỏ. App không có bước build nên dùng zod phía client sẽ thêm việc *(`Core.aiTaskPrompt`, `AI_TASK_SCHEMA`, `validateAiTasks`; có test)*
- ✅ **H3** (M) Ô nhập câu, thẻ xem trước sửa được từng trường, nút Xác nhận → lưu qua luồng hiện có *(Phase 2)*
- ✅ **H4** (M) Cài đặt → AI: nhập key, hướng dẫn 3 bước, nút "Kiểm tra key"; .exe cất key trong Credential Manager, web cất trong localStorage *(Phase 4)* *(thêm ô chọn model, mặc định gemini-2.5-flash)*

**Bước 2: key chung (chỉ bản .exe)**
- 🟡 **H5** (M) `/api/parse-task` trên Vercel. `vercel.json` đang bỏ qua bước cài thư viện, phải sửa nếu API dùng thư viện *(Phase 1)* *(xong code, không dùng thư viện nên giữ nguyên `vercel.json`; có test với fetch giả. Còn deploy và đặt biến môi trường)*
- ✅ **H6** (M) Server xác thực **ID token** của Google. Đăng nhập đã xin quyền `openid` nên app chỉ cần giữ và gửi ID token *(Phase 3)*
- 🟡 **H7** (M) Bộ đếm lượt lưu trong Redis (ví dụ Upstash), vì hàm Vercel không nhớ dữ liệu giữa các lần chạy. Có 2 mức: 25 lượt/người/ngày **và tổng cả app/ngày** thấp hơn quota; hiện số lượt còn lại *(xong code qua Upstash REST, thêm mức mỗi phút; bạn tạo Upstash và đặt `AI_APP_DAILY` theo quota thật)*
- 🟡 **H8** (S) Trước lần dùng đầu: báo rõ câu nhập được gửi tới Google Gemini, không nên nhập thông tin nhạy cảm; cập nhật `/privacy` *(đã có hộp báo lần đầu, nói rõ cả đường qua máy chủ; `/privacy` đã thêm mục AI và lượt chung, cần deploy)*

**Hoàn thiện**
- ✅ **H9** (S) Lỗi: hết lượt ngày, gọi quá nhanh (429), AI không hiểu thì giữ nguyên câu đã gõ, mất mạng *(Phase 5)*
- 🟡 **H10** Test 10+ câu mẫu: mai, thứ 6 tuần sau, mỗi sáng thứ 2, nhiều task trong một câu *(Phase 1, 6)* *(đã test prompt và bước kiểm tra kết quả; chạy thử với Gemini thật cần key)*
- ✅ **H11** (M) Gõ tên môn, AI đề xuất nhiệm vụ và buổi học, xem và sửa trước khi lưu *(Học tập bước 4, cần F)*

### I. Phần đẹp thêm (1.5.0)

- ✅ **I1** (M) Bản đồ từng môn: đã xong, đang học, đang khoá; xong nhiệm vụ trước mới mở nhiệm vụ sau; phần trăm và ngày dự kiến xong *(Học tập bước 3)*
- ✅ **I2** (M) Lộ trình giữa các môn, kéo thả để đổi ưu tiên
- ✅ **I3** (M) Ảnh nền từ máy, chỉ .exe: hộp chọn file và ô dán đường dẫn; Rust đọc ảnh, chỉ nhận JPG, PNG, WebP; thanh kéo độ phủ và độ nhoè; ẩn hình rừng cây; thêm lớp mờ cho thanh bên và danh sách *(Đổi nền 2.1)*
- ✅ **I4** (S) Không thấy ảnh thì về màu nền, báo lỗi, giữ đường dẫn; nút "Bỏ ảnh" không xoá file; web ẩn phần này
- 🟡 **I5** Kiểm tra: đường dẫn có dấu và khoảng trắng; đổi tên hoặc xoá ảnh gốc; chữ dễ đọc với ảnh sáng và ảnh tối *(đường dẫn có dấu, khoảng trắng, ngoặc kép, file giả, file đã xoá: có test Rust. Còn xem bằng mắt với vài ảnh thật trong bản .exe)*

## 5. Để sau

- ⬜ Đồng bộ Drive và đăng nhập Google trên bản web
- ⬜ Upload ảnh lên Drive: avatar riêng 256×256, ảnh nền tối đa 1920px, nén WebP. App đã lấy sẵn avatar Google, và lệnh gọi Google trong Rust hiện chỉ xử lý JSON nên cần thêm lệnh cho file ảnh
- ⬜ Nhập sao kê ngân hàng (cần file mẫu từng ngân hàng)
- ⬜ Nhập bằng giọng nói · AI chia mục tiêu lớn thành task theo ngày
- ⬜ Ký số file .exe · Nộp xác minh Google (khi gần 100 người dùng)

**Còn lại từ PLAN.md cũ**
- ⬜ Báo thức khi đã đóng cửa sổ (chạy nền ở khay hệ thống)
- ⬜ Xem tuần/ngày dạng lưới giờ, bấm ô trống để tạo nhanh
- ✅ Kéo thả việc sang ngày khác
- ⬜ Kéo thả để đổi giờ · Tìm kiếm chung · Giao diện màn hình nhỏ
- 🟡 Việc lặp: đẩy "bỏ qua một lần" (EXDATE) lên Google
- ⬜ Tạo sự kiện vào lịch phụ · Đồng bộ nhanh bằng `syncToken`

## 6. Đã xong

- ✅ Lõi app: kế hoạch, ghi chú, thói quen, mục tiêu, Pomodoro, chi tiêu, báo thức, sao lưu JSON
- ✅ Giao diện: logo hổ, bảng màu mệnh Thổ, chế độ tối, hộp sửa kiểu Google Calendar
- ✅ Google Calendar 2 chiều, nhiều tài khoản; Google Cloud project ở chế độ In production
- ✅ Tauri v2 chạy dev; website Vercel có trang chủ, `/privacy`, `/terms`, `/app`

## 7. Quy tắc khi làm

1. Mỗi nhóm một nhánh git. Không làm song song hai nhóm cùng sửa `src/app.js`, vì gần như toàn bộ app nằm trong file này.
2. Mỗi lần đổi cấu trúc dữ liệu: tăng `schemaVersion`, viết bước chuyển đổi, có test.
3. Trước khi phát hành: chạy test, mở thử bằng bản sao dữ liệu thật, kiểm tra giao diện sáng và tối.
4. Không đưa token, key Gemini, khoá ký vào git, Drive hay file sao lưu.
5. Xong việc nào thì đổi ⬜ thành ✅ trong file này.

## 8. Nguồn

- [Quyền của Google Drive API](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Giới hạn người dùng OAuth](https://support.google.com/cloud/answer/15549945)
- [Quy tắc ID sự kiện Calendar](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert)
- [Tauri updater](https://v2.tauri.app/plugin/updater/)
- [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) · [Điều khoản Gemini API](https://aistudio.google.com/docs/terms) · [Số lượt miễn phí, nguồn bên thứ ba](https://www.scriptbyai.com/gemini-api-free-tier-limits/)
