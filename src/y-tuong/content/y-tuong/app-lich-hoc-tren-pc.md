```luong
= Một ngày với Hệ thống
💻 | Mở máy | Popup nhiệm vụ hiện ra
⚔️ | Nhận nhiệm vụ | Bắt đầu đếm giờ
✅ | Làm xong | Cộng tu vi, giữ chuỗi ngày
🔴 | Không xong | Báo đỏ, dồn sang mai
```

## Đối chiếu với Wind Planner

Một phần ý tưởng này **đã có trong Wind Planner**, nên không cần làm app mới từ đầu:

```manhinh
= Đã có và còn thiếu
[x] Chia môn thành nhiệm vụ và buổi học | mục Môn học
[x] Tự xếp lịch theo ngày rảnh, lỡ buổi thì dời | mục Môn học
[x] Tự mở khi bật máy (bản .exe) | Cài đặt
[x] Đếm giờ tập trung | mục Tập trung
[ ] Popup "Hệ thống" kiểu tu tiên | chưa có
[ ] Cảnh giới, tu vi, chuỗi ngày học | chưa có
[ ] Lùi cả lộ trình có xem trước | chưa có
```

> **Ý tưởng gốc:** Vì tôi muốn học rất nhiều thứ, nên mỗi lần/ngày mở máy tính lên tôi muốn biết tối hôm đó cần học gì, học trong mấy tiếng. Nếu không hoàn thành hôm đó sẽ báo đỏ và dồn sang ngày tiếp theo. Có tính năng lùi lịch cho phù hợp. Làm như kiểu nhiệm vụ hệ thống kiểu tu tiên.

## Vấn đề

- Muốn học cùng lúc nhiều thứ (k8s, k6, Bruno, System Design…), nhưng tối nào ngồi vào máy cũng mất thời gian nghĩ *"hôm nay học gì?"*.
- Bỏ một buổi là quên luôn mình đang dở chỗ nào. Bỏ vài buổi thì cả lộ trình trôi mất.
- Lịch học cứng nhắc: hôm bận, hôm ốm thì không biết dời lịch ra sao cho hợp lý.

## Cách giải quyết: biến việc học thành "nhiệm vụ hệ thống"

Giống truyện tu tiên có **Hệ thống**: mỗi ngày hệ thống giao nhiệm vụ, làm xong thì tăng tu vi, thất bại thì bị phạt. Ở đây **tu vi = số giờ học thật**, **công pháp = lộ trình học**, **cảnh giới = cấp độ** theo tổng giờ đã học.

---

## 1. Mở máy lên là thấy nhiệm vụ tối nay

![Popup Hệ thống khi mở máy](images/hoc-tap/1-popup-nhiem-vu.svg)

- App **tự chạy khi đăng nhập Windows** và hiện popup "【 HỆ THỐNG 】".
- Popup cho biết **tối nay học gì, mỗi việc bao lâu, tổng mấy tiếng**, và gợi ý khung giờ (vd. 19:30 – 22:00).
- Nhiệm vụ **tồn đọng từ hôm trước** luôn nằm trên cùng, **viền đỏ**.
- Có sẵn phần thưởng khi hoàn thành (+tu vi, giữ chuỗi ngày) và hình phạt khi thất bại.
- Ba nút:
  - **Nhận nhiệm vụ**: bắt đầu đếm giờ cho tối nay.
  - **Lùi lịch**: mở hộp thoại lùi lịch (mục 3).
  - **Nhắc lúc 19:30**: tắt popup, đúng giờ thì nhắc lại.

## 2. Không hoàn thành → báo đỏ và dồn sang hôm sau

![Lịch tuần: nhiệm vụ thất bại báo đỏ và dồn sang ngày sau](images/hoc-tap/2-lich-tuan.svg)

- **Hết ngày (vd. 23:59)** mà nhiệm vụ chưa tick → chuyển **đỏ** ("thất bại").
- Sáng hôm sau, phần chưa làm tự **dồn sang tối nay**, gắn nhãn `↪ dồn`.
- **Giới hạn giờ mỗi tối** (vd. 3 giờ) để không bị dồn quá tải. Nếu phần dồn làm tối nay vượt giới hạn, hệ thống **đề xuất đẩy phần dư sang ngày trống gần nhất**.
- **Ngày nghỉ ("bế quan")** được đánh dấu trước, hệ thống không giao nhiệm vụ vào hôm đó.

## 3. Lùi lịch cho phù hợp

![Hộp thoại lùi lịch](images/hoc-tap/4-lui-lich.svg)

Ba kiểu lùi:

| Kiểu | Dùng khi | Kết quả |
|---|---|---|
| **Lùi 1 nhiệm vụ** | Tối nay bận đột xuất | Nhiệm vụ sang ngày mai |
| **Lùi cả lộ trình** | Một môn đang chậm so với kế hoạch | Mọi nhiệm vụ còn lại của môn đó dời N ngày, ngày hoàn thành lùi theo |
| **Bế quan tạm nghỉ** | Ốm, đi công tác, về quê | Không giao nhiệm vụ trong khoảng ngày đó, tất cả tự dời ra sau |

- Trước khi xác nhận luôn có **xem trước ảnh hưởng**: tối nào sẽ bị quá giới hạn, gợi ý chuyển việc sang đâu.
- **Lùi chủ động** (trước khi hết ngày) **không bị trừ tu vi**, giới hạn vài lượt mỗi tuần. **Để quá hạn** mới bị báo đỏ và phạt. Mục đích là khuyến khích chủ động sắp xếp lại thay vì bỏ bê.

## 4. Bảng tu vi: thấy mình tiến bộ

![Bảng tu vi: cảnh giới, chuỗi ngày, tiến độ từng lộ trình](images/hoc-tap/3-bang-tu-vi.svg)

**Cảnh giới** theo tổng giờ học thật:

| Cảnh giới | Tổng giờ học | Mỗi tầng |
|---|---|---|
| Luyện Khí | 0 – 40 giờ | 4 giờ / tầng |
| Trúc Cơ | 40 – 100 giờ | 6 giờ / tầng |
| Kim Đan | 100 – 250 giờ | 15 giờ / tầng |
| Nguyên Anh | 250 – 500 giờ | 25 giờ / tầng |
| Hoá Thần | 500 giờ + | – |

```thu
= Thử: kéo để xem cảnh giới theo số giờ học
canh-gioi
```

- **Tu vi:** 1 phút học = 1 điểm. Hoàn thành **đúng hạn** được thưởng thêm 20%.
- **Chuỗi ngày 🔥:** số ngày liên tiếp hoàn thành hết nhiệm vụ. Ngày *bế quan* không làm đứt chuỗi.
- **Hình phạt** (nhẹ, đủ để nhớ):
  - Nhiệm vụ thất bại thì **mất chuỗi ngày**.
  - Tồn đọng quá 3 ngày thì nhiệm vụ bị gắn **"tâm ma"** đỏ sẫm và bị trừ một ít tu vi cho tới khi làm xong.
- **Công pháp = lộ trình học:** mỗi môn có thanh tiến độ riêng, tính theo số nhiệm vụ đã xong.
- **Thành tựu:** 7 ngày không nghỉ, Xoá sạch tồn đọng, Bế quan 4 giờ (học liền 4 tiếng), Hoàn thành 1 công pháp…

## 5. Nhập lộ trình như thế nào

1. Tạo **công pháp** (một môn học): tên, mục tiêu, hạn hoàn thành mong muốn.
2. Chia thành **nhiệm vụ**: mỗi việc 30–90 phút, ví dụ *"k6 – viết kịch bản stress test, 45 phút"*.
3. Khai báo **thời gian rảnh** mỗi tối (vd. T2–T6: 3 giờ, T7: nghỉ, CN: 1 giờ).
4. Hệ thống **tự xếp lịch** theo thứ tự ưu tiên và giới hạn giờ. Mỗi khi dồn hoặc lùi thì tự xếp lại.

Lấy luôn các bài trong mục **Study** của web Wind (k6, Bruno, System Design, k8s) làm công pháp đầu tiên.

## 6. Quy tắc xếp lịch (cho lúc viết code)

```text
Mỗi ngày lúc mở máy (hoặc 00:00):
  1. Nhiệm vụ của hôm qua chưa xong → status = FAILED (đỏ), tạo bản sao "↪ dồn" cho hôm nay
  2. Danh sách tối nay = [nhiệm vụ dồn] + [nhiệm vụ đã xếp cho hôm nay]
  3. Nếu tổng thời gian > giới hạn tối nay:
       giữ nhiệm vụ dồn + ưu tiên cao, phần dư → đẩy sang ngày trống gần nhất (không phải ngày bế quan)
  4. Hiện popup Hệ thống
Khi người dùng lùi lịch: tính lại các ngày bị ảnh hưởng → hiện "xem trước" → xác nhận mới lưu
```

## 7. Làm theo từng giai đoạn

| Giai đoạn | Tính năng |
|---|---|
| **MVP** | Nhập lộ trình + nhiệm vụ, popup khi đăng nhập Windows, tick hoàn thành, báo đỏ + dồn sang hôm sau |
| **v2** | Lùi lịch 3 kiểu có xem trước, giới hạn giờ mỗi tối, lịch tuần |
| **v3** | Tu vi, cảnh giới, chuỗi ngày, thành tựu, âm thanh/hiệu ứng "đột phá" khi lên cảnh giới |
| **v4** | Đồng bộ điện thoại: nhắc qua **Telegram bot**, xem lịch trên iPhone |

## 8. Gợi ý công nghệ

- **Desktop app bằng Java:** JavaFX + SQLite. Hợp với dân backend Java, chạy được trên Windows.
- **Hoặc web app chạy local:** Spring Boot + một trang web nhỏ. Windows Task Scheduler (*At log on*) tự mở trình duyệt vào `http://localhost:8080` mỗi lần đăng nhập.
- **Dữ liệu:** SQLite (một file, dễ backup).
- **Kết nối thêm:** Telegram bot để nhắc giờ học và báo nhiệm vụ đỏ (xem các ý tưởng trong mục *Telegram bot*).

---

*Ảnh trong bài là bản phác hoạ giao diện để minh hoạ ý tưởng, chưa phải app thật.*
