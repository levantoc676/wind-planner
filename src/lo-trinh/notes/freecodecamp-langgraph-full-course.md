---
title: "LangGraph trọn khóa cho người mới"
channel: "freeCodeCamp"
source: https://www.youtube.com/watch?v=jGg_1h0qzaM
length: "3:09:51"
published: 2025-05-20
saved: 2026-12-30
---

# LangGraph trọn khóa cho người mới

Ghi chú từ khóa "LangGraph Complete Course for Beginners". Dùng thay cho khóa của LangChain Academy nếu khóa đó khó theo.

## Tóm tắt

Khóa đi rất chậm: năm graph không có AI để quen cú pháp, rồi năm chương trình có AI, từ bot đơn giản đến RAG agent. Sau mỗi phần có bài tập. Bạn đã biết lập trình nên có thể đi nhanh nửa đầu.

## Lộ trình trong khóa

| Phần | Học được gì | Gợi ý |
|---|---|---|
| Kiểu dữ liệu [1:24](https://youtu.be/jGg_1h0qzaM?t=84) | `TypedDict`, `Union`, `Optional`, lambda | Lướt, giống khai báo kiểu Java |
| Khái niệm [8:35](https://youtu.be/jGg_1h0qzaM?t=515) | State, node, edge, tool | Xem |
| Graph 1 đến 3 [18:39](https://youtu.be/jGg_1h0qzaM?t=1119) | Một node, nhiều input, nối tiếp | Lướt |
| Graph 4 [55:36](https://youtu.be/jGg_1h0qzaM?t=3336) | Rẽ nhánh có điều kiện | **Xem kỹ** |
| Graph 5 [1:14:14](https://youtu.be/jGg_1h0qzaM?t=4454) | Vòng lặp | **Xem kỹ** |
| Bot đơn giản [1:31:01](https://youtu.be/jGg_1h0qzaM?t=5461) | Gọi LLM trong node | Lướt |
| Chatbot có nhớ [1:42:54](https://youtu.be/jGg_1h0qzaM?t=6174) | Giữ lịch sử hội thoại | Xem |
| ReAct agent [2:03:20](https://youtu.be/jGg_1h0qzaM?t=7400) | LLM tự chọn tool, lặp đến khi xong | **Xem kỹ** |
| Drafter [2:28:46](https://youtu.be/jGg_1h0qzaM?t=8926) | Người góp ý, agent sửa văn bản | **Xem kỹ** |
| RAG agent [2:52:09](https://youtu.be/jGg_1h0qzaM?t=10329) | Tìm trong PDF bằng tool | Xem nếu đã xong chặng 4 |

## Ý chính

### 1. Node nhận state, trả về state ([23:52](https://youtu.be/jGg_1h0qzaM?t=1432))

- Quên trả về, hoặc ghi đè một trường, là lỗi hay gặp. Khóa cố ý làm sai để bạn thấy ([49:00](https://youtu.be/jGg_1h0qzaM?t=2940)).

### 2. Rẽ nhánh ([1:01:47](https://youtu.be/jGg_1h0qzaM?t=3707))

- Hàm rẽ nhánh trả về **tên đường đi**, không trả về state. Bảng `path_map` nối tên đó với node.

### 3. Bot không tự nhớ ([1:42:00](https://youtu.be/jGg_1h0qzaM?t=6120))

- Phải lưu và gửi lại lịch sử. Lịch sử dài thì tốn token, nên cần cắt bớt ([2:02:01](https://youtu.be/jGg_1h0qzaM?t=7321)).

### 4. Reducer ([2:10:32](https://youtu.be/jGg_1h0qzaM?t=7832))

- Mặc định giá trị mới ghi đè giá trị cũ. `add_messages` cho phép nối thêm tin nhắn vào danh sách.

### 5. Vòng lặp ReAct ([2:18:53](https://youtu.be/jGg_1h0qzaM?t=8333))

```text
start -> agent -> cần tool? -- có --> tool -> agent
                          \-- không -> end
```

- Mô tả (docstring) của tool rất quan trọng, vì LLM đọc nó để biết khi nào dùng ([2:13:39](https://youtu.be/jGg_1h0qzaM?t=8019)).

### 6. RAG agent ([2:55:42](https://youtu.be/jGg_1h0qzaM?t=10542))

- Chia đoạn 1.000, gối nhau 200, lấy 5 đoạn. Câu hỏi không có trong tài liệu thì trả lời là không thấy ([3:08:31](https://youtu.be/jGg_1h0qzaM?t=11311)).
- Tài liệu và câu hỏi phải dùng model embedding tương thích ([2:54:40](https://youtu.be/jGg_1h0qzaM?t=10480)).

## Cẩn thận

- Khóa từ tháng 5/2025, cú pháp có thể đã đổi.
- Drafter lưu văn bản bằng biến toàn cục cho đơn giản. Đừng làm vậy trong app nhiều người dùng.
- Khóa không dạy checkpoint và dừng chờ duyệt lâu. Phần đó học ở LangChain Academy.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Conditional edge | Đường nối có điều kiện |
| Reducer | Hàm gộp giá trị mới vào state |
| ReAct | Suy luận, hành động, xem kết quả, lặp lại |
| Docstring | Đoạn mô tả hàm trong Python |
