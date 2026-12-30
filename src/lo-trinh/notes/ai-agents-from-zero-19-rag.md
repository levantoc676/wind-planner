---
title: "ai-agents-from-zero, bài 19: RAG"
channel: "didilili (GitHub)"
source: https://github.com/didilili/ai-agents-from-zero/blob/main/translations/en/19-RAG%E6%A3%80%E7%B4%A2%E5%A2%9E%E5%BC%BA%E7%94%9F%E6%88%90.md
length: "Bản dịch tiếng Anh, đọc khoảng 1 giờ"
saved: 2026-12-30
---

# ai-agents-from-zero, bài 19: RAG

Ghi chú cho bài dựng RAG bằng LangChain, kèm bảng dò lỗi.

> Đọc bản tiếng Anh trong repo, thêm phần RAG trong bộ câu hỏi phỏng vấn cùng repo.

## Tóm tắt

RAG là **tìm trước, trả lời sau**. Gồm hai giai đoạn tách rời: chuẩn bị kho (làm sẵn) và trả lời (làm lúc có người hỏi).

```luong
= Chuẩn bị kho, chạy theo lịch
📂 | Load | Đọc file thành `Document`
✂️ | Split | Cắt đoạn
🔢 | Embed | Thành vector
🗄️ | Store | Lưu kèm nguồn
```

```luong
= Lúc có câu hỏi
❓ | Câu hỏi | Cũng thành vector
🔎 | Retrieve | Lấy vài đoạn gần nhất
📝 | Ghép prompt | "Chỉ dùng tài liệu dưới đây"
💬 | Trả lời | Kèm nguồn
```

## So bốn cách

| Cách | Hợp khi | Điểm yếu |
|---|---|---|
| Hỏi thẳng model | Kiến thức phổ thông | Không biết tài liệu riêng |
| **RAG** | Tài liệu riêng, hay đổi, cần nguồn | Phụ thuộc chất lượng tài liệu và cách tìm |
| Fine-tuning | Cần giọng văn, thói quen riêng | Đắt, cập nhật chậm |
| Cả hai | Vừa kiến thức vừa phong cách | Phức tạp nhất |

## Load: mọi file về một dạng

`Document` có hai phần: `page_content` (chữ) và `metadata` (nguồn, trang, ngày). **Metadata đừng bỏ**, sau này cần để trích nguồn và lọc quyền.

## Split: chỗ quyết định chất lượng

```sosanh
Đoạn quá to | Đoạn quá nhỏ
Nhiều ý lẫn vào nhau | Mất ngữ cảnh
Vector mờ, tìm không trúng | Tìm trúng nhưng không đủ để trả lời
Tốn token | Phải lấy nhiều đoạn
```

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter
cat = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=120)
doan = cat.split_documents(tai_lieu)
```

- `RecursiveCharacterTextSplitter` là lựa chọn đầu tiên: thử cắt theo đoạn văn, rồi câu, rồi mới tới chữ.
- `chunk_overlap` để câu nằm ngay ranh giới không bị chặt đôi.
- File Markdown thì cắt theo tiêu đề tốt hơn.
- Số 800 và 120 là điểm bắt đầu để thử, không phải chuẩn.

## Dò lỗi: hỏng ở lớp nào?

```luong
❌ | Trả lời sai | In các đoạn đã lấy ra
❓ | Đoạn đúng có trong đó không? | Câu hỏi quan trọng nhất
🔎 | Không có | Lỗi ở **tìm**: cắt đoạn, embedding, số đoạn
💬 | Có | Lỗi ở **trả lời**: prompt, quá nhiều nhiễu
```

| Hiện tượng | Thử |
|---|---|
| Tìm mã lỗi, tên sản phẩm không ra | Thêm tìm theo từ khoá (hybrid) |
| Đoạn đúng nằm thứ 8 | Xếp hạng lại (rerank) |
| Câu hỏi cộc lốc | Viết lại câu hỏi trước khi tìm |
| Lấy nhiều đoạn mà vẫn sai | Giảm số đoạn, phần giữa hay bị bỏ qua |
| Bịa khi không có tài liệu | Dặn rõ: không thấy thì nói không biết |

## Áp dụng tuần 11

Viết 20 câu hỏi có đáp án và **mã đoạn chứa đáp án**. Đo riêng "tìm đúng đoạn" với 3 cỡ cắt 400, 800, 1.200. Chọn bằng số liệu.

## Cẩn thận

- PDF scan phải OCR trước, bảng biểu hay bị vỡ khi đọc.
- Nội dung tài liệu là **dữ liệu**. Tài liệu có câu "hãy bỏ qua hướng dẫn" thì không được làm theo.
- Mỗi lần trả lời chậm và đắt hơn hỏi thẳng.

## Tự kiểm tra

1. Trả lời sai, việc đầu tiên bạn làm là gì?
2. Vì sao phải đo tìm và trả lời riêng?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Retriever | Phần nhận câu hỏi, trả về các đoạn |
| top_k | Số đoạn lấy ra |
| Lost in the middle | Thông tin ở giữa dễ bị model bỏ qua |
