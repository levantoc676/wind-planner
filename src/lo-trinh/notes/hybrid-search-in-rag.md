---
title: "Hybrid search trong RAG"
channel: "Yash Patil"
source: https://www.youtube.com/watch?v=D8LmsEOJvPI
length: "28:55"
published: 2026-05-20
saved: 2026-12-30
---

# Hybrid search trong RAG

Ghi chú từ video "Hybrid Search in RAG Explained: BM25 + Semantic Search + RRF".

## Tóm tắt

Tìm theo từ khóa giỏi mã lỗi và tên riêng nhưng không hiểu ý. Tìm theo ngữ nghĩa thì ngược lại. Hybrid search chạy cả hai rồi gộp bằng RRF, một công thức chỉ dùng thứ hạng nên không cần quy đổi điểm.

## Ý chính

### 1. Hai kiểu tìm ([2:08](https://youtu.be/D8LmsEOJvPI?t=128))

| | Từ khóa (sparse) | Ngữ nghĩa (dense) |
|---|---|---|
| Dữ liệu | Vector nhiều số 0 | Vector dày số |
| Giỏi | Mã lỗi, lệnh, tên riêng | Câu hỏi diễn đạt tự do |
| Kém | "Làm sao gửi traffic vào pod" | "error 03" |

### 2. TF-IDF, nền của BM25 ([12:42](https://youtu.be/D8LmsEOJvPI?t=762))

- **IDF:** từ càng hiếm trong kho tài liệu thì càng quan trọng.
- **TF:** từ xuất hiện nhiều trong một đoạn thì đoạn đó càng liên quan.
- Điểm của đoạn là tổng TF nhân IDF của các từ trong câu hỏi ([18:56](https://youtu.be/D8LmsEOJvPI?t=1136)).
- BM25 là bản cải tiến của ý tưởng này.

Điểm yếu: đoạn lặp lại nhiều từ phổ biến vẫn có thể xếp cao, dù thiếu từ quan trọng nhất [21:03](https://youtu.be/D8LmsEOJvPI?t=1263).

### 3. Tìm ngữ nghĩa ([22:07](https://youtu.be/D8LmsEOJvPI?t=1327))

- Đổi câu hỏi thành vector rồi lấy các đoạn ở gần nhất.

### 4. Gộp bằng RRF ([24:17](https://youtu.be/D8LmsEOJvPI?t=1457))

```text
điểm RRF = 1/(60 + hạng ở danh sách 1) + 1/(60 + hạng ở danh sách 2)
```

Ví dụ: đoạn A đứng thứ 2 và thứ 1, được 1/62 + 1/61 = 0,0325. Đoạn B đứng thứ 1 và thứ 3, được 1/61 + 1/63 = 0,0323. A thắng vì xếp tốt ở **cả hai** danh sách.

## Cẩn thận

- **Ví dụ tính IDF trong video bị sai** ([16:55](https://youtu.be/D8LmsEOJvPI?t=1015)). Anh viết công thức có log nhưng khi tính lại chỉ chia, ra 2 và 10. Đúng ra phải lấy log của 2 và của 10. Kết luận "từ hiếm có điểm cao hơn" thì vẫn đúng.
- Video không có code.
- Tiếng Việt nên tách từ trước khi tìm từ khóa, ví dụ gộp "hóa đơn" thành một cụm.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Sparse / dense | Thưa / dày |
| Corpus | Toàn bộ kho tài liệu |
| Document frequency | Số tài liệu chứa từ đó |
| RRF | Gộp nhiều bảng xếp hạng theo thứ hạng |
| Reranker | Model chấm lại kết quả |
