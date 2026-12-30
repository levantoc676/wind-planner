---
title: "Xây agent hiệu quả"
channel: "AI Engineer (Barry Zhang, Anthropic)"
source: https://www.youtube.com/watch?v=D7_ipDqhtwk
length: "15:08"
published: 2025-04-04
saved: 2026-12-30
---

# Xây agent hiệu quả

Ghi chú từ bài nói "How We Build Effective Agents" của Barry Zhang.

## Tóm tắt

Ba lời khuyên: đừng dùng agent cho mọi việc, giữ agent thật đơn giản, và đặt mình vào góc nhìn của agent khi sửa lỗi. Nếu vẽ được hết các bước ra giấy thì viết workflow cố định, vừa rẻ vừa dễ kiểm soát.

## Ý chính

### 1. Từ một lần gọi đến agent ([1:04](https://youtu.be/D7_ipDqhtwk?t=64))

- **Một lần gọi model:** tóm tắt, phân loại, trích dữ liệu.
- **Workflow:** nhiều lần gọi theo luồng định sẵn.
- **Agent:** tự quyết bước tiếp theo dựa vào kết quả vừa nhận. Mạnh hơn, nhưng chi phí, độ trễ và hậu quả khi sai cũng tăng.

### 2. Bốn câu hỏi trước khi dùng agent ([2:09](https://youtu.be/D7_ipDqhtwk?t=129))

| Câu hỏi | Nên dùng agent khi |
|---|---|
| Việc có mơ hồ, khó vẽ hết nhánh không? | Có |
| Kết quả có đáng tiền token không? | Có |
| Model đã làm tốt các bước then chốt chưa? | Rồi |
| Sai có dễ phát hiện và sửa không? | Có |

- Ví dụ của anh: ngân sách khoảng 10 cent mỗi việc chỉ đủ 30 đến 50 nghìn token, nên dùng workflow ([3:16](https://youtu.be/D7_ipDqhtwk?t=196)).
- Sai mà khó phát hiện thì giới hạn agent ở quyền đọc, hoặc thêm người duyệt ([4:24](https://youtu.be/D7_ipDqhtwk?t=264)).
- Viết code là việc hợp với agent, vì kết quả kiểm tra được bằng test và CI.

### 3. Agent chỉ có ba phần ([5:25](https://youtu.be/D7_ipDqhtwk?t=325))

1. Môi trường agent làm việc.
2. Bộ công cụ.
3. System prompt: mục tiêu, giới hạn, cách hành xử.

Rồi gọi model trong vòng lặp. Chỉnh ba phần này trước, tối ưu sau. Các agent rất khác nhau của nhóm anh dùng gần như cùng một bộ code.

### 4. Tối ưu sau khi đã chạy đúng ([7:31](https://youtu.be/D7_ipDqhtwk?t=451))

- Lưu cache để giảm chi phí, gọi công cụ song song để giảm chờ, hiện tiến độ để người dùng tin.

### 5. Nghĩ như agent ([8:37](https://youtu.be/D7_ipDqhtwk?t=517))

- Agent chỉ biết những gì nằm trong context. Thử tự làm nhiệm vụ mà chỉ được xem đúng phần đó, bạn sẽ thấy ngay nó thiếu gì.
- Nhờ Claude đọc system prompt, mô tả công cụ và cả lượt chạy, rồi hỏi chỗ nào mơ hồ, vì sao nó quyết định như vậy ([10:47](https://youtu.be/D7_ipDqhtwk?t=647)).

### 6. Câu hỏi còn mở ([11:52](https://youtu.be/D7_ipDqhtwk?t=712))

- Kiểm soát ngân sách của agent, công cụ tự cải tiến, và cách nhiều agent nói chuyện với nhau.

## Áp dụng cho roadmap

- **Agent hóa đơn:** các bước đã rõ, nên phần lớn là workflow.
- **Agent quản lý lịch:** người dùng nói tự do, nên hợp với agent hơn.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Workflow | Luồng gọi model định sẵn |
| Trajectory | Chuỗi bước agent đã đi qua |
| Human in the loop | Có người duyệt ở giữa |
| Read-only | Chỉ được đọc |
