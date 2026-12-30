---
title: "hello-agents, chương 8: bộ nhớ và RAG"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/docs/chapter8/Chapter8-Memory-and-Retrieval.md
length: "Có bản tiếng Anh, đọc khoảng 3 giờ"
saved: 2026-12-30
---

# hello-agents, chương 8: bộ nhớ và RAG

Ghi chú cho chương dựng bộ nhớ và RAG cho agent.

> Đọc phần chữ của bản tiếng Anh trong repo. Code chỉ xem lướt. Nên đọc sau khi RAG đầu tiên của bạn đã chạy.

## Tóm tắt

LLM có hai điểm yếu: **quên** (mỗi request là một lần mới) và **biết có hạn** (chỉ có dữ liệu lúc huấn luyện). Bộ nhớ chữa điểm một, RAG chữa điểm hai.

```sosanh
Bộ nhớ | RAG
Chuyện giữa bạn và agent | Tài liệu bên ngoài
"Người dùng thích họp buổi chiều" | "Quy định nghỉ phép, trang 4"
Agent tự ghi dần | Bạn nạp vào trước
```

## Bốn loại bộ nhớ, học từ người

```the
📝 | Làm việc | Vừa nói xong. Nằm trong RAM, tự hết hạn, mặc định 50 mục
📅 | Sự kiện | "Hôm qua đã huỷ họp". Lưu lâu, có mốc thời gian
📚 | Kiến thức | "Khách A thuộc nhóm B". Lưu dạng đồ thị quan hệ
🖼️ | Cảm nhận | Ảnh, âm thanh
```

Vòng đời một ký ức:

```luong
✍️ | Ghi | Đổi thành dạng lưu được
💾 | Lưu | Đúng loại
🔎 | Nhớ lại | Khi cần
⬆️ | Củng cố | Quan trọng thì chuyển sang lâu dài
🗑️ | Quên | Cũ, ít quan trọng, hoặc đầy
```

### Chấm điểm khi nhớ lại

| Loại | Công thức trong chương |
|---|---|
| Sự kiện | (giống nghĩa × 0,8 + độ mới × 0,2) × hệ số quan trọng |
| Kiến thức | (giống nghĩa × 0,7 + liên quan trong đồ thị × 0,3) × hệ số quan trọng |

Hệ số quan trọng chỉ chạy từ 0,8 đến 1,2 để không lấn át độ giống. Sự kiện cần *mới*, kiến thức cần *liên quan*, nên phần phụ khác nhau. Các số này là lựa chọn của tác giả, bạn nên chỉnh theo dữ liệu của mình.

## RAG đi qua những bước nào

```luong
📄 | Đổi sang Markdown | PDF, Word, Excel về một dạng
✂️ | Cắt đoạn | Theo tiêu đề, rồi theo độ dài
🔢 | Embedding | Chữ thành số
🗄️ | Lưu vector | Kèm nguồn, số trang
🔎 | Tìm | Theo câu hỏi
💬 | Trả lời | Kèm trích dẫn
```

Đổi hết sang Markdown là ý hay: có tiêu đề `#`, `##` nên cắt đúng ranh giới, mỗi đoạn biết mình thuộc mục nào.

```lotrinh
2020–2021 | Naive RAG | Tìm theo từ khoá, đưa thẳng vào model
2022–2023 | Advanced RAG | Tìm theo nghĩa, viết lại câu hỏi, xếp hạng lại
2023 đến nay | Modular RAG | Ghép các khối tuỳ bài toán
```

## Hai mẹo tìm tốt hơn

```sosanh
MQE: hỏi nhiều cách | HyDE: đoán câu trả lời rồi mới tìm
"học Python" → "khoá Python cho người mới", "lộ trình Python" | Viết thử một câu trả lời, dùng nó để tìm
Chữa lệch từ ngữ | Chữa việc câu hỏi và câu trả lời viết khác kiểu
Hợp câu hỏi chung | Hợp lĩnh vực chuyên môn
```

Cả hai đều tốn thêm lần gọi model và chậm hơn. Bật khi **đo thấy** tìm sót.

## Áp dụng tuần 11

Với trợ lý tài liệu của bạn: thêm bộ nhớ làm việc (10 lượt gần nhất) và một bảng sự kiện đơn giản trong PostgreSQL. Chưa cần Neo4j.

## Cẩn thận

- **Xoá thật khó hơn tưởng.** Người dùng xin xoá thì phải xoá ở bảng chính, kho vector, đồ thị và bản sao lưu.
- Nhiều người dùng chung thì phải lọc theo người dùng **ngay trong câu tìm**, không lọc sau.
- Đừng ghi mọi thứ vào bộ nhớ. Rác vào thì nhớ lại cũng ra rác.

## Tự kiểm tra

1. "Sếp thích báo cáo ngắn" thuộc loại nào?
2. Khi nào nên chuyển ký ức ngắn hạn thành dài hạn?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| TTL | Thời gian sống, hết hạn thì tự xoá |
| TF-IDF | Chấm điểm theo từ hay gặp trong đoạn nhưng hiếm trong cả kho |
| Knowledge graph | Kiến thức dạng điểm và đường nối |
