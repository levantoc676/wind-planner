```sosanh
= Hai kiểu lập trình viên năm 2027
Dễ bị thay | Khó bị thay
Chờ task rồi gõ code | Hỏi "nên làm gì và vì sao"
Dán code AI mà không đọc | Tìm ra lỗi trong code AI
Biết nhiều thứ, mỗi thứ một ít | Sâu một mảng
CV liệt kê công nghệ | Có sản phẩm chạy thật để mở ra xem
```

## Vấn đề

Cuối 2026, tuần nào cũng có tin layoff. Junior gửi hàng trăm CV không ai hồi âm, senior cũng bắt đầu lo. Câu hỏi lớn nhất: **AI có thay thế lập trình viên không?**

**Trả lời ngắn:** không thay hẳn, nhưng định nghĩa "dev giỏi" đang đổi. Ai không đổi theo sẽ bị bỏ lại.

> Nguồn: bài chia sẻ trên mạng, nội dung do AI soạn (lúc lưu không kèm link). Con số layoff của [TrueUp](https://www.trueup.io/layoffs?year=2026) đã kiểm tra lại: khoảng 207.000 người tính đến giữa tháng 11/2026. Các số liệu còn lại (Stack Overflow, Toptal, khảo sát 250 lãnh đạo IT) chưa kiểm chứng, đọc để tham khảo.

## Bức tranh thị trường cuối 2026

| Chỉ số | Ý nghĩa |
|---|---|
| ~207.000 người bị layoff ở công ty công nghệ ([TrueUp](https://www.trueup.io/layoffs?year=2026)) | Cắt giảm nhiều thật |
| Vẫn còn hơn 65.000 vị trí kỹ sư đang tuyển | Vẫn có việc, nhưng chọn lọc hơn |
| Tin tuyển 0–2 năm kinh nghiệm giảm ~64% so với 2022 | **Junior thiệt nhất** |
| Gần nửa công ty nói AI tạo thêm việc, ~18% layoff vì AI | AI không chỉ cắt việc |

**Kết luận:** thị trường chia làm hai. AI nâng chuẩn đầu vào, đồng thời làm tăng nhu cầu với người biết **phán đoán, thiết kế và chịu trách nhiệm cho kết quả**.

## 7 việc cần làm năm 2027

1. **Dùng AI thành thạo mỗi ngày** – giờ là bộ lọc tuyển dụng, không còn là điểm cộng.
   - Giao việc cho coding agent (Claude Code, Copilot, Cursor): chia nhỏ task, viết spec rõ.
   - **Review code AI viết thật kỹ** (bug, bảo mật, hiệu năng) – kỹ năng đang thiếu nhất, vì AI sai rất tự tin.
   - Dùng AI viết test, refactor, đọc nhanh codebase lạ.
2. **Chuyển giá trị lên phần AI chưa làm tốt:** system design, debug sự cố production, cân nhắc trade-off, bảo mật & độ tin cậy. AI trả lời "viết thế nào", người trả lời "nên viết gì và vì sao".
3. **Đào sâu một mảng (mô hình chữ T):** AI Engineering (RAG, agent, eval, LLMOps), Cloud/DevOps, Security, Data Engineering.
4. **Hiểu nghiệp vụ:** nói bằng kết quả kinh doanh – thay "em dùng công nghệ X" bằng "em giúp giảm 30% chi phí vận hành".
5. **Có bằng chứng, không chỉ CV:** 1–2 dự án AI đã deploy có người dùng thật, open source, blog kỹ thuật, chứng chỉ cloud.
6. **Phương án phòng thủ:** quỹ dự phòng ≥ 6 tháng chi tiêu, cập nhật CV/LinkedIn mỗi quý, giữ quan hệ (việc tốt thường đến qua giới thiệu), thêm nguồn thu phụ nếu được.
7. **Ngoại ngữ:** tiếng Anh (và tiếng Nhật nếu nhắm thị trường Nhật) để mở thêm thị trường remote, công ty nước ngoài, onsite.

## Mô hình chữ T là gì

```the
↔️ | Nét ngang: biết rộng | Java, SQL, Docker, cloud, một chút frontend
↕️ | Nét dọc: giỏi sâu | Một mảng mà người khác phải hỏi mình
```

## Biến 7 việc thành lịch 12 tuần

```lotrinh
Tuần 1–2 | Dùng AI mỗi ngày | Mỗi task: viết yêu cầu trước, đọc kỹ code sau
Tuần 3–6 | Một dự án có số liệu thật | Load test, ghi trước và sau khi tối ưu
Tuần 7–9 | Thêm một tính năng AI vào dự án | RAG hoặc agent nhỏ, có bộ câu hỏi để chấm
Tuần 10–11 | Viết lại CV, LinkedIn, GitHub | README có sơ đồ và kết quả
Tuần 12 | Phỏng vấn thử, nhờ giới thiệu | Nhắn 5 đồng nghiệp cũ
```

Đây là một cách chia, dời theo lịch thật của mình.

## Theo giai đoạn

- **Junior:** cho nhà tuyển dụng thấy "mình + AI" làm được việc của 2–3 người; có dự án chạy thật; học chắc căn bản (thuật toán, mạng, database, hệ điều hành) – không có nền thì không review được code AI.
- **Mid / Senior:** dẫn dắt việc đưa AI vào team (guideline, quy trình review code AI, công cụ nội bộ) – người định hình cách team dùng AI thường được giữ lại khi tái cấu trúc. Đầu tư kiến trúc, mentoring, giao tiếp với business.

## Nên tránh

- Ngồi chờ thị trường "trở lại như 2021".
- Học dàn trải theo hype.
- Lệ thuộc AI đến mức không tự code/debug được (nhất là junior).
- Coi thường AI.

> **AI không lấy việc của bạn. Người dùng AI giỏi hơn bạn mới là người lấy.**

## Áp dụng cho mình (BE Java → AI)

- [ ] Dùng Claude Code hằng ngày trong việc Java, tập viết spec + review kỹ code AI viết
- [ ] Chọn mảng sâu: AI Engineering (RAG, agent, eval) – khớp với lộ trình AI đang học
- [ ] Có 1 dự án AI deploy thật, có người dùng
- [ ] Quỹ dự phòng 6 tháng, cập nhật CV/LinkedIn mỗi quý
- [ ] Luyện tiếng Anh đều
