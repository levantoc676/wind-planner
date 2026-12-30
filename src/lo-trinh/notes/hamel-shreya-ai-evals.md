---
title: "Eval cho sản phẩm AI"
channel: "Lenny's Podcast (Hamel Husain, Shreya Shankar)"
source: https://www.youtube.com/watch?v=BsWxPI9UM4c
length: "1:46:32"
published: 2025-09-25
saved: 2026-12-30
---

# Eval cho sản phẩm AI

Ghi chú từ tập podcast "Why AI evals are the hottest new skill for product builders".

## Tóm tắt

Eval là cách đo chất lượng app AI một cách có hệ thống. Sai lầm lớn nhất là viết eval ngay. Hãy tự đọc khoảng 100 lượt chạy thật, ghi lỗi, gom nhóm, đếm, rồi chỉ viết eval cho những lỗi đáng lo.

## Quy trình

```text
đọc trace -> ghi chú lỗi -> gom nhóm -> đếm -> sửa lỗi dễ
                                          \-> viết eval cho lỗi khó -> chạy đều đặn
```

## Ý chính

### 1. Đọc trace và ghi chú ([9:56](https://youtu.be/BsWxPI9UM4c?t=596))

- Mỗi lượt chỉ ghi **lỗi đầu tiên** nhìn thấy, rồi sang lượt khác ([22:20](https://youtu.be/BsWxPI9UM4c?t=1340)).
- Ghi đủ rõ để người khác hiểu. "Dở" thì không dùng được, "mời xem nhà ảo dù không có dịch vụ này" thì được.
- Đừng nhờ AI làm bước này. Nó thiếu bối cảnh nên thường bảo mọi thứ ổn ([23:54](https://youtu.be/BsWxPI9UM4c?t=1434)).

### 2. Một người quyết định ([25:16](https://youtu.be/BsWxPI9UM4c?t=1516))

- Chọn một người hiểu nghiệp vụ để phán đúng sai, thay vì họp cả nhóm.

### 3. Đọc bao nhiêu thì đủ ([28:07](https://youtu.be/BsWxPI9UM4c?t=1687))

- Mốc gợi ý là 100. Thực ra đọc đến khi không thấy loại lỗi mới nữa.

### 4. Gom nhóm và đếm ([31:39](https://youtu.be/BsWxPI9UM4c?t=1899))

- Lúc này mới dùng AI: đưa ghi chú vào, nhờ đề xuất nhóm lỗi. Bạn sửa lại tên nhóm cho cụ thể.
- Thêm nhóm "không thuộc nhóm nào" để biết danh sách còn thiếu ([43:33](https://youtu.be/BsWxPI9UM4c?t=2613)).
- Đếm bằng bảng tính là đủ ([44:39](https://youtu.be/BsWxPI9UM4c?t=2679)).

### 5. Chọn cách chấm ([46:06](https://youtu.be/BsWxPI9UM4c?t=2766))

| Cách | Dùng khi | Ví dụ |
|---|---|---|
| Bằng code | Có luật rõ, rẻ | Đúng định dạng JSON, ngày hợp lệ |
| LLM chấm | Cần phán đoán | Có nên chuyển cho người thật không |

- Lỗi chỉ cần sửa prompt là hết thì có khi không cần eval.

### 6. LLM chấm phải đúng cách ([52:10](https://youtu.be/BsWxPI9UM4c?t=3130))

- Mỗi bộ chấm một loại lỗi, chỉ trả lời **đạt hoặc không đạt**. Thang 1 đến 5 làm không ai biết 3,2 khác 3,7 thế nào.
- So kết quả với người chấm trước khi tin ([54:45](https://youtu.be/BsWxPI9UM4c?t=3285)).
- Đừng chỉ nhìn tỷ lệ khớp chung ([58:26](https://youtu.be/BsWxPI9UM4c?t=3506)). Nếu lỗi chỉ xảy ra 10%, bộ chấm luôn nói "đạt" cũng khớp 90%. Phải xem riêng hai kiểu chấm nhầm.

### 7. Bao nhiêu eval là vừa ([1:05:09](https://youtu.be/BsWxPI9UM4c?t=3909))

- Ưu tiên lỗi dai dẳng và rủi ro cao, không cần đo mọi thứ.
- Lần đầu mất vài ngày đến một tuần, sau đó khoảng 30 phút mỗi tuần ([1:31:41](https://youtu.be/BsWxPI9UM4c?t=5501)).

## Hiểu lầm hay gặp ([1:24:13](https://youtu.be/BsWxPI9UM4c?t=5053))

- Mua công cụ là xong.
- Không cần đọc dữ liệu.
- Chỉ có một cách làm đúng.

## Nên xem đoạn nào

- **Xem kỹ:** [9:56](https://youtu.be/BsWxPI9UM4c?t=596) đến 1:00:51, có demo thật.
- **Lướt:** tranh luận về eval từ [1:09:57](https://youtu.be/BsWxPI9UM4c?t=4197).
- **Bỏ qua:** quảng cáo và phần hỏi nhanh cuối.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Trace | Nhật ký đầy đủ một lượt chạy |
| Error analysis | Phân tích lỗi |
| Open coding | Ghi chú tự do từng lỗi |
| Axial coding | Gom ghi chú thành nhóm |
| LLM as judge | Dùng LLM để chấm |
