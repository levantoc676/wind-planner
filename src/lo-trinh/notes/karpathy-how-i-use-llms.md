---
title: "Karpathy dùng LLM hằng ngày thế nào"
channel: "Andrej Karpathy"
source: https://www.youtube.com/watch?v=EWvNQjAaOHw
length: "2:11:11"
published: 2025-02-27
saved: 2026-12-30
---

# Karpathy dùng LLM hằng ngày thế nào

Ghi chú từ video "How I use LLMs". Đây là phần thực hành, nối tiếp video giải thích LLM được tạo ra thế nào.

## Tóm tắt

Hãy tưởng tượng LLM như một file zip chứa kiến thức internet, nhớ mang máng và hơi cũ. Muốn dùng tốt thì biết khi nào nó tự trả lời được, khi nào phải cho nó công cụ: tìm web, đọc file, chạy code. Mỗi chủ đề mới thì mở cuộc chat mới.

## Ý chính

### 1. Bên dưới khung chat ([2:54](https://youtu.be/EWvNQjAaOHw?t=174))

- Cả cuộc chat là một dãy token dài, gọi là context window. Đây là trí nhớ làm việc của model.
- Đổi chủ đề thì mở chat mới. Context dài làm model dễ phân tâm, chậm và tốn hơn.

### 2. Hỏi gì thì không cần công cụ ([13:12](https://youtu.be/EWvNQjAaOHw?t=792))

- Kiến thức phổ biến, ít thay đổi, sai cũng không nguy hiểm. Ví dụ: một ly cà phê có bao nhiêu caffeine.
- Việc quan trọng thì phải kiểm tra lại nguồn.

### 3. Biết mình đang dùng model nào ([18:03](https://youtu.be/EWvNQjAaOHw?t=1083))

- Model lớn hiểu biết nhiều hơn nhưng đắt hơn. Gói miễn phí thường dùng model nhỏ.
- Ông hỏi nhiều model cùng một câu, gọi vui là "hội đồng LLM".

### 4. Model suy luận ([22:54](https://youtu.be/EWvNQjAaOHw?t=1374))

- Hợp với toán, code và bài khó. Đổi lại phải chờ lâu.
- Câu hỏi đơn giản thì dùng model thường. Chưa ổn mới chuyển sang model suy luận.

### 5. Tìm web và deep research ([31:00](https://youtu.be/EWvNQjAaOHw?t=1860))

- Dùng tìm web khi thông tin mới, thay đổi thường xuyên, hoặc khi bạn định gõ Google rồi mở vài link đầu.
- Deep research đọc nhiều nguồn rồi viết báo cáo, mất hàng chục phút ([42:04](https://youtu.be/EWvNQjAaOHw?t=2524)). Coi đó là bản nháp, vẫn phải mở nguồn ra xem.

### 6. Đưa tài liệu vào ([50:57](https://youtu.be/EWvNQjAaOHw?t=3057))

- Tải PDF hoặc dán chương sách vào rồi hỏi. Ông đọc sách theo cách này: xin tóm tắt trước, đọc, rồi hỏi chỗ chưa hiểu.

### 7. Cho model chạy code ([59:00](https://youtu.be/EWvNQjAaOHw?t=3540))

- Phép tính lớn phải để nó viết và chạy code. Model không có công cụ này có thể đưa ra số gần đúng nhưng sai.
- Khi nhờ phân tích dữ liệu, phải đọc code. Trong ví dụ, ChatGPT tự gán số 0,1 cho dữ liệu còn thiếu mà không nói ([1:06:02](https://youtu.be/EWvNQjAaOHw?t=3962)).

### 8. Viết code ([1:14:02](https://youtu.be/EWvNQjAaOHw?t=4442))

- Ông không chép từng đoạn code từ khung chat, mà dùng công cụ thấy được cả dự án như Cursor.

### 9. Cá nhân hóa ([1:53:29](https://youtu.be/EWvNQjAaOHw?t=6809))

- Dùng phần ghi nhớ và hướng dẫn riêng để model trả lời đúng kiểu mình thích.
- Việc lặp lại thì đóng gói thành prompt có ví dụ mẫu đặt trong thẻ XML. Ông làm vậy để học tiếng Hàn ([1:58:38](https://youtu.be/EWvNQjAaOHw?t=7118)).

## Nên xem đoạn nào

- **Xem kỹ:** từ đầu đến 1:22:28.
- **Lướt:** âm thanh, hình ảnh, video từ [1:22:28](https://youtu.be/EWvNQjAaOHw?t=4948) đến 1:53:29.
- **Xem lại:** [1:53:29](https://youtu.be/EWvNQjAaOHw?t=6809) đến hết.

## Cẩn thận

- Video từ đầu năm 2025. Tên model, giá và tính năng từng app đã đổi nhiều. Cách suy nghĩ thì vẫn dùng được.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Context window | Trí nhớ làm việc của cuộc chat |
| Knowledge cutoff | Mốc thời gian dữ liệu huấn luyện dừng lại |
| Thinking model | Model suy luận từng bước trước khi trả lời |
| Tool use | Model nhờ chương trình bên ngoài làm giúp |
| Pricing tier | Gói giá |
