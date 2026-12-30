---
title: "Học RAG từ đầu"
channel: "freeCodeCamp (Lance Martin, LangChain)"
source: https://www.youtube.com/watch?v=sVcwVQRHIc8
length: "2:33:10"
published: 2024-04-17
saved: 2026-12-30
---

# Học RAG từ đầu

Ghi chú từ khóa "Learn RAG From Scratch". Khóa gồm nhiều video ngắn, mỗi video một kỹ thuật.

## Tóm tắt

RAG có ba bước: lập chỉ mục, tìm, sinh câu trả lời. Phần lớn khóa học là các cách sửa khi bước tìm bị sai: viết lại câu hỏi, chọn đúng nguồn, chia đoạn khôn hơn, và tự kiểm tra kết quả rồi tìm lại. Bạn không cần dùng hết, chỉ cần biết kỹ thuật nào chữa bệnh nào.

## Bản đồ kỹ thuật

| Gặp vấn đề | Kỹ thuật | Cách làm |
|---|---|---|
| Câu hỏi diễn đạt lệch tài liệu | Multi-Query [22:14](https://youtu.be/sVcwVQRHIc8?t=1334) | Viết lại thành nhiều câu, tìm cả, gộp kết quả |
| Nhiều danh sách kết quả cần xếp hạng | RAG Fusion [28:20](https://youtu.be/sVcwVQRHIc8?t=1700) | Như trên, thêm bước gộp thứ hạng (RRF) |
| Câu hỏi gồm nhiều ý | Decomposition [33:57](https://youtu.be/sVcwVQRHIc8?t=2037) | Tách thành câu nhỏ, trả lời lần lượt |
| Câu hỏi quá chi tiết | Step Back [40:31](https://youtu.be/sVcwVQRHIc8?t=2431) | Hỏi thêm một câu tổng quát hơn |
| Câu hỏi ngắn, tài liệu dài | HyDE [47:24](https://youtu.be/sVcwVQRHIc8?t=2844) | Cho model viết đoạn trả lời giả định rồi tìm bằng đoạn đó |
| Có nhiều kho dữ liệu | Routing [52:07](https://youtu.be/sVcwVQRHIc8?t=3127) | Model chọn kho hoặc prompt phù hợp |
| Cần lọc theo ngày, tên | Query Construction [59:08](https://youtu.be/sVcwVQRHIc8?t=3548) | Đổi câu hỏi thành bộ lọc metadata |
| Đoạn nhỏ thiếu ngữ cảnh | Multi Representation [1:05:05](https://youtu.be/sVcwVQRHIc8?t=3905) | Tìm trên bản tóm tắt, trả về tài liệu đầy đủ |
| Ý nằm rải ở nhiều tài liệu | RAPTOR [1:11:39](https://youtu.be/sVcwVQRHIc8?t=4299) | Gom nhóm và tóm tắt theo tầng |
| Một vector cho cả đoạn quá thô | ColBERT [1:19:19](https://youtu.be/sVcwVQRHIc8?t=4759) | So từng token của câu hỏi và tài liệu |

## RAG tự kiểm tra ([1:26:32](https://youtu.be/sVcwVQRHIc8?t=5192))

- **CRAG:** chấm từng đoạn tìm được. Không liên quan thì tìm trên web bù vào.
- **Adaptive RAG** ([1:44:09](https://youtu.be/sVcwVQRHIc8?t=6249)): phân loại câu hỏi trước, sau đó kiểm tra câu trả lời có dựa vào tài liệu và có đúng câu hỏi không.
- Làm bằng LangGraph vì có rẽ nhánh và vòng lặp. Anh khuyên vẽ luồng ra trước khi code ([1:34:40](https://youtu.be/sVcwVQRHIc8?t=5680)).

## Context dài có thay được RAG không ([2:12:02](https://youtu.be/sVcwVQRHIc8?t=7922))

- Theo anh thì chưa. Thử nghiệm của anh cho thấy càng nhiều thông tin cần tìm và context càng dài thì model càng dễ bỏ sót, nhất là phần ở đầu.
- Nhét hết tài liệu vào prompt còn khó phân quyền và kiểm tra ([2:23:13](https://youtu.be/sVcwVQRHIc8?t=8593)).
- Anh dự đoán RAG chuyển từ cắt đoạn nhỏ sang lấy cả tài liệu, có kiểm tra lại.

## Nên xem đoạn nào

1. **Bắt buộc:** [0:00](https://youtu.be/sVcwVQRHIc8?t=0) đến 22:14, phần nền tảng.
2. **Theo roadmap:** RAG Fusion và Query Construction, vì liên quan hybrid search và lọc metadata.
3. **Khi làm chặng 5:** CRAG và Adaptive RAG.
4. Còn lại chỉ đọc bảng trên, gặp vấn đề mới xem.

## Cẩn thận

- Khóa đăng tháng 4/2024. Cú pháp LangChain có thể đã đổi, nên học ý tưởng và tra code trong tài liệu mới.
- Thử nghiệm về context dài làm trên model năm 2024.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Retriever | Bộ phận tìm tài liệu |
| Top k | Lấy k kết quả đầu |
| Grounded | Câu trả lời có căn cứ trong tài liệu |
| Metadata filter | Lọc theo thông tin đi kèm như ngày, tác giả |
