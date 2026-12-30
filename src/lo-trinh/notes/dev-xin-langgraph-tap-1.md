---
title: "LangGraph tập 1, agent đầu tiên"
channel: "Dev xịn"
source: https://www.youtube.com/watch?v=30zePU-12aI
length: "19:12"
published: 2025-07-05
saved: 2026-12-30
---

# LangGraph tập 1, agent đầu tiên

Ghi chú từ tập 1 series LangGraph tiếng Việt của kênh Dev xịn.

## Tóm tắt

LangGraph mô tả chương trình AI bằng đồ thị gồm ba thứ: state (dữ liệu), node (bước xử lý) và edge (đường nối). Tập này dựng luồng đơn giản nhất: bắt đầu, gọi LLM, kết thúc, chạy bằng Python trên Google Colab với model Gemini.

## Ba khái niệm ([5:23](https://youtu.be/30zePU-12aI?t=323))

| Khái niệm | Nghĩa | Gần giống trong Java |
|---|---|---|
| State | Dữ liệu đi qua các bước | DTO truyền giữa các service |
| Node | Hàm xử lý một bước | Một method |
| Edge | Đường đi, có thể rẽ nhánh | `if` hoặc `switch` điều hướng |

## Khác gì n8n ([4:22](https://youtu.be/30zePU-12aI?t=262))

- n8n kéo thả, nhanh cho người ít code. LangGraph viết bằng code, kiểm soát được nhiều hơn.

## Các bước trong video

1. Cài thư viện và đặt API key lấy từ Google AI Studio ([8:39](https://youtu.be/30zePU-12aI?t=519)).
2. Tạo model Gemini và hỏi thử ([11:43](https://youtu.be/30zePU-12aI?t=703)).
3. Viết hàm gọi LLM, thêm vào graph bằng `add_node` ([12:52](https://youtu.be/30zePU-12aI?t=772)).
4. Nối start, LLM, end bằng edge rồi `compile` ([13:57](https://youtu.be/30zePU-12aI?t=837)).
5. Vẽ sơ đồ graph để kiểm tra.
6. Đặt tên trợ lý và đưa giờ hiện tại vào system prompt ([15:01](https://youtu.be/30zePU-12aI?t=901)).

## Điều đáng nhớ ([16:12](https://youtu.be/30zePU-12aI?t=972))

Bỏ giờ hiện tại khỏi system prompt thì model trả lời một giờ bịa. Model không tự biết bây giờ là mấy giờ, nên phải cung cấp qua prompt hoặc tool.

## Cẩn thận

- Video gọi đây là agent, nhưng luồng này mới chỉ là một lần gọi LLM, chưa có công cụ hay vòng lặp. Agent thật nằm ở tập sau.
- Video nói temperature từ 0 đến 1. Khoảng này khác nhau tùy model, và có model không cho chỉnh.
- Đừng dán API key thẳng vào notebook rồi chia sẻ. Trên Colab nên dùng mục Secrets.
- Đăng tháng 7/2025, tên model có thể đã đổi.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Graph | Đồ thị gồm các bước và đường nối |
| Compile | Kiểm tra và dựng graph để chạy |
| Stream | Nhận kết quả từng phần |
| Jupyter Notebook | Trang vừa có chữ vừa chạy được code |
