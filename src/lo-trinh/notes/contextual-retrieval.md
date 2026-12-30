---
title: "Contextual retrieval của Anthropic"
channel: "Prompt Engineering"
source: https://www.youtube.com/watch?v=tmiBae2goJM
length: "16:13"
published: 2024-09-22
saved: 2026-12-30
---

# Contextual retrieval của Anthropic

Ghi chú từ video giải thích kỹ thuật contextual retrieval. Xem sau video hybrid search.

## Tóm tắt

Khi cắt tài liệu thành đoạn, đoạn văn mất ngữ cảnh. Cách sửa: nhờ một model nhỏ viết thêm một hai câu cho biết đoạn này thuộc tài liệu nào, nói về gì, rồi mới tạo embedding và chỉ mục BM25. Kết hợp với rerank, tỷ lệ tìm sót giảm mạnh.

## Vấn đề ([1:01](https://youtu.be/tmiBae2goJM?t=61))

Đoạn "Doanh thu tăng 3% so với quý trước" không nói công ty nào, quý nào. Hỏi "doanh thu ACME quý 2/2023" thì cả hai kiểu tìm đều khó thấy.

## Cách làm ([3:11](https://youtu.be/tmiBae2goJM?t=191))

1. Đưa cả tài liệu và một đoạn cho model nhỏ.
2. Model viết khoảng 50 đến 100 token ngữ cảnh.
3. Ghép ngữ cảnh vào đầu đoạn.
4. Tạo embedding **và** chỉ mục BM25 từ đoạn đã ghép.

Tốn thêm tiền vì mỗi đoạn phải gọi model một lần, nhưng chỉ làm một lần lúc nạp. Prompt caching giúp giảm đáng kể [5:19](https://youtu.be/tmiBae2goJM?t=319).

## Kết quả Anthropic công bố ([6:23](https://youtu.be/tmiBae2goJM?t=383))

Tỷ lệ không tìm thấy đoạn đúng trong 20 kết quả đầu:

| Cách làm | Tỷ lệ sót |
|---|---|
| Embedding thường | 5,7% |
| Thêm ngữ cảnh | 3,7% |
| Thêm ngữ cảnh và BM25 | 2,9% |
| Thêm cả rerank | 1,9% |

Con số này chỉ đo đoạn đúng **có mặt** trong 20 kết quả, không đo nó đứng thứ mấy [10:40](https://youtu.be/tmiBae2goJM?t=640).

## Lời khuyên

- Kho dưới khoảng 200.000 token thì có thể đưa hết vào prompt, chưa cần RAG ([11:44](https://youtu.be/tmiBae2goJM?t=704)).
- Lấy nhiều đoạn trước, rồi rerank để chọn ít đoạn đưa cho model.
- Viết lại prompt tạo ngữ cảnh cho hợp loại tài liệu của bạn ([9:37](https://youtu.be/tmiBae2goJM?t=577)).

## Trong demo code ([12:48](https://youtu.be/tmiBae2goJM?t=768))

Độ chính xác top 5 khoảng 80% với RAG thường, thêm ngữ cảnh thì tăng chừng 6 điểm. BM25 và rerank cộng thêm ít hơn. Vì vậy nên đo trên dữ liệu của mình trước khi thêm từng bước.

## Cẩn thận

- Video từ tháng 9/2024. Tên model, giá và giới hạn 200.000 token đã cũ.

## Áp dụng cho văn bản luật

Ghép tên văn bản, chương và điều vào đầu mỗi khoản. Việc này thường làm được bằng code, chưa cần gọi model.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Chunk overlap | Phần gối nhau giữa hai đoạn |
| Rerank | Xếp hạng lại kết quả tìm được |
| Prompt caching | Dùng lại phần prompt giống nhau với giá rẻ hơn |
| Failure rate | Tỷ lệ tìm sót |
