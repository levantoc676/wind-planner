```luong
= Dữ liệu đi qua Power BI như thế nào
📥 | Nhập và làm sạch | Power Query
🔗 | Nối các bảng | Mô hình dữ liệu
🧮 | Viết phép tính | DAX
📊 | Vẽ báo cáo | Report
☁️ | Chia sẻ | Power BI Service
```

> **Ý tưởng gốc:** App lộ trình học Power BI cho người mới.

## Vấn đề

- Người mới muốn học Power BI nhưng tài liệu quá nhiều: video, blog, khoá học. Không biết **học cái gì trước, cái gì sau**.
- Học lý thuyết DAX, Power Query xong mà **không có dữ liệu thật để làm**, nên học xong vẫn không tự làm được báo cáo.
- Không biết mình đang ở đâu: đã đủ để xin việc / làm báo cáo cho công ty chưa?

## Cách giải quyết

Một app có **lộ trình theo từng chặng**, mỗi chặng có: bài học ngắn → bài tập làm trên file dữ liệu mẫu → checklist tự kiểm tra. Học xong cả lộ trình thì có **1 dashboard hoàn chỉnh** để đưa vào portfolio.

---

## 1. Lộ trình 7 chặng (khoảng 6–8 tuần, mỗi tối 1 giờ)

| Chặng | Học gì | Làm được gì sau chặng |
|---|---|---|
| **0. Làm quen** | Cài Power BI Desktop, giao diện 3 màn hình (Report / Data / Model) | Mở file Excel và kéo được biểu đồ đầu tiên |
| **1. Power Query** | Nhập dữ liệu (Excel, CSV, folder), đổi kiểu dữ liệu, xoá dòng lỗi, tách/gộp cột, unpivot, merge/append | Làm sạch một file bán hàng "bẩn" |
| **2. Mô hình dữ liệu** | Bảng fact / dimension, star schema, quan hệ 1–nhiều, bảng Date | Dựng model bán hàng đúng chuẩn |
| **3. DAX cơ bản** | Calculated column vs measure, SUM / COUNTROWS / DIVIDE, CALCULATE, FILTER | Viết measure Doanh thu, Lợi nhuận, % lợi nhuận |
| **4. DAX thời gian** | TOTALYTD, SAMEPERIODLASTYEAR, so sánh cùng kỳ, lũy kế | Báo cáo tăng trưởng tháng / năm |
| **5. Trình bày báo cáo** | Chọn biểu đồ đúng, slicer, drill-down, tooltip, bookmark, bố cục 1 trang | Dashboard gọn, nhìn 5 giây là hiểu |
| **6. Power BI Service** | Publish, workspace, chia sẻ, lịch refresh, Row-Level Security | Đưa báo cáo lên web, phân quyền theo vùng |
| **7. Dự án cuối** | Tự làm từ dữ liệu thô tới dashboard hoàn chỉnh | 1 dashboard cho portfolio |

Học thêm (tuỳ chọn): ôn thi chứng chỉ Power BI Data Analyst của Microsoft (PL-300, kiểm tra lại mã đề trước khi thi).

### Màn hình lộ trình (phác hoạ)

```manhinh
= Lộ trình của tôi
[x] 0. Làm quen | xong
[x] 1. Power Query | xong
~ 2. Mô hình dữ liệu | 60 | 3/5 bài
- 🔒 3. DAX cơ bản | mở khi chặng 2 đạt 80%
> [Học tiếp bài 4]
```

### Ví dụ một phép tính DAX

```text
% lợi nhuận = DIVIDE ( [Lợi nhuận], [Doanh thu] )
```

Dùng `DIVIDE` thay cho dấu `/` để tháng không có doanh thu không báo lỗi chia cho 0. Bán được 100 triệu, lãi 18,4 triệu thì ra **18,4%**.

### Star schema dễ hiểu

Bảng **fact** ở giữa ghi từng lần bán: ngày nào, món gì, bao nhiêu tiền. Các bảng **dimension** xung quanh giải thích thêm: ngày đó thuộc quý mấy, món đó loại gì, khách ở đâu. Vẽ ra giống ngôi sao.

## 2. Mỗi bài học gồm

1. **Video / đọc ngắn** (5–10 phút): chỉ một khái niệm.
2. **Bài tập thực hành**: tải file `.xlsx` mẫu, làm theo yêu cầu, ví dụ *"Viết measure % lợi nhuận, kết quả tháng 3 phải ra 18,4%"*.
3. **Đáp án để tự so**: con số đúng + ảnh chụp kết quả + file `.pbix` lời giải.
4. **Checklist tự đánh giá**: tick "Tôi tự làm được không cần xem lại".

## 3. Tính năng chính

- **Bản đồ lộ trình**: các chặng dạng cây, chặng sau chỉ mở khi chặng trước xong ≥ 80%.
- **Tiến độ**: % hoàn thành, số giờ đã học, chuỗi ngày học liên tiếp 🔥.
- **Bộ dữ liệu mẫu theo ngành**: bán lẻ, nhân sự, tài chính, kho hàng. Có cả file "bẩn" để luyện Power Query.
- **Sổ tay DAX**: mỗi hàm 1 thẻ: dùng khi nào, cú pháp, ví dụ, lỗi hay gặp.
- **Thử thách hằng tuần**: một đề dashboard nhỏ, làm trong 1 giờ.
- **Mini quiz** cuối mỗi chặng: 5–10 câu, ví dụ phân biệt measure và calculated column.
- **Lỗi người mới hay gặp**: quan hệ sai chiều, thiếu bảng Date, dùng calculated column thay vì measure, tổng bị sai do context.

## 4. Học cùng 2 người (tuỳ chọn)

- Hai người cùng theo một lộ trình, thấy tiến độ của nhau.
- Mỗi tuần nộp dashboard thử thách, người kia góp ý.
- Phù hợp nếu làm bản web có database dùng chung.

## 5. Làm theo từng giai đoạn

| Giai đoạn | Tính năng |
|---|---|
| **MVP** | Lộ trình 7 chặng, nội dung bài + link file mẫu, tick hoàn thành, thanh tiến độ |
| **v2** | Quiz cuối chặng, sổ tay DAX, chuỗi ngày học |
| **v3** | Đăng nhập, lưu tiến độ trên database, học cùng 2 người |
| **v4** | Nối với **app lịch học trên PC** (giao bài Power BI mỗi tối), nhắc qua Telegram bot |

## 6. Gợi ý công nghệ

- **Bản đơn giản:** web tĩnh như Wind (HTML + JSON + Markdown), tiến độ lưu `localStorage`, deploy Vercel.
- **Bản có tài khoản:** Next.js trên Vercel + Supabase (Postgres + đăng nhập + realtime) để lưu tiến độ và học cùng nhau.
- **Nội dung:** mỗi bài là 1 file Markdown, file dữ liệu mẫu để trong thư mục `files/`.
- **Lưu ý:** Power BI Desktop chỉ chạy trên Windows; người dùng Mac cần máy ảo hoặc dùng bản web (bị giới hạn tính năng).

---

**Tài liệu tham khảo:** [Star schema trong Power BI](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema) · [Hàm thời gian của DAX](https://learn.microsoft.com/en-us/dax/time-intelligence-functions-dax)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
