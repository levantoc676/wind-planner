---
title: "ai-agents-from-zero, bài 22 đến 26: LangGraph"
channel: "didilili (GitHub)"
source: https://github.com/didilili/ai-agents-from-zero/blob/main/translations/en/22-LangGraph%E6%A6%82%E8%BF%B0%E4%B8%8E%E5%BF%AB%E9%80%9F%E5%85%A5%E9%97%A8.md
length: "5 bài, bản dịch tiếng Anh, đọc khoảng 4 giờ"
saved: 2026-12-30
---

# ai-agents-from-zero, bài 22 đến 26: LangGraph

Ghi chú tra cứu cho 5 bài LangGraph. Dùng khi khoá LangChain Academy khó theo.

> Đọc phần chữ của các mục chính trong bản tiếng Anh. Bài 23 có một phần chưa dịch, vẫn là tiếng Trung.

## Tóm tắt

| Bài | Nội dung | Tra khi |
|---|---|---|
| 22 | Khi nào cần, 5 bước dựng đồ thị | Mới bắt đầu |
| 23 | State, reducer, cách chạy bên trong | State bị mất hoặc ghi đè |
| 24 | Node, edge, cache, thử lại, Send, Command | Cần rẽ nhánh, lặp |
| 25 | Streaming, lưu trạng thái, dừng chờ, đồ thị con | Làm tính năng thật |
| 26 | Nhiều agent, A2A, skill | Một agent không kham nổi |

## Bài 22: có cần LangGraph không?

```sosanh
Chưa cần | Cần
Prompt → model → đọc kết quả | Có rẽ nhánh, lặp, quay lại
Chạy vài giây là xong | Chạy lâu, hỏng giữa chừng phải chạy tiếp
Không ai duyệt | Có bước chờ người
Làm thử ý tưởng | Cần dò từng bước đã đi
```

```luong
1️⃣ | Định nghĩa State | Những trường gì
2️⃣ | Viết node | Hàm trả về phần thay đổi
3️⃣ | Nối edge | Có START và END
4️⃣ | `compile()` | Kiểm tra cấu trúc
5️⃣ | `invoke()` | Chạy
```

Node **không nhất thiết gọi LLM**. Việc gì code làm được thì để code làm.

## Bài 23: reducer

| Trường | Gộp kiểu gì |
|---|---|
| Kết quả mới nhất, bước hiện tại | Ghi đè (mặc định) |
| Tin nhắn | `add_messages` |
| Danh sách tài liệu, đếm số lần, chi phí | `operator.add` |
| Gộp theo mã, bỏ trùng | Tự viết |

Bên trong, đồ thị chạy theo **từng nhịp** (superstep): chọn các node đến lượt, chạy chúng song song, rồi gộp kết quả. Vì vậy hai node cùng nhịp mà cùng ghi một trường thì phải có reducer.

## Bài 24: điều khiển đường đi

```the
🔀 | Conditional edge | Nhìn state rồi rẽ
📤 | Send | Chia N việc chạy song song, N chỉ biết lúc chạy
🧭 | Command | Vừa cập nhật state vừa nhảy tới node khác
💾 | CachePolicy | Cùng đầu vào thì dùng lại kết quả
🔁 | RetryPolicy | Lỗi mạng thì thử lại, chờ lâu dần
```

- Chỉ thử lại lỗi **tạm thời**. Sai tham số thì thử 10 lần vẫn sai.
- Không cache node có tác dụng phụ hoặc cần dữ liệu tức thời.
- Mọi vòng lặp phải có điều kiện dừng, thêm `recursion_limit` làm chốt an toàn.

## Bài 25: ba điều phải nhớ

**1. Node chứa `interrupt` chạy lại từ đầu khi tiếp tục.**

```sosanh
Sai: hành động trước interrupt | Đúng: hành động ở node sau
`gui_email()` rồi `interrupt()` | node duyệt: chỉ `interrupt()`
Duyệt xong, email gửi **lần hai** | node gửi: `gui_email()` một lần
```

**2. Hai loại nhớ:** checkpointer nhớ trong *một cuộc* (`thread_id`), Store nhớ *qua các cuộc*.

**3. Streaming có nhiều kiểu:** `values` là cả state, `updates` là phần vừa đổi, `messages` là từng chữ của model, `custom` là tiến độ tự gửi.

## Bài 26: đừng vội dùng nhiều agent

```luong
❓ | Prompt quá dài? | Tách thành skill
❓ | Nhiều công cụ, một vai? | Sắp xếp lại công cụ
❓ | Khác vai, khác quyền? | Lúc này mới nhiều agent
```

| Kiểu | Hình dung |
|---|---|
| Supervisor | Có sếp luôn ngồi đó phân việc và gom kết quả |
| Handoff | Chuyển máy: "từ giờ bạn A phụ trách" |
| Router | Lễ tân xem loại việc rồi chỉ đúng phòng |

MCP nối agent với *công cụ*, A2A nối agent với *agent ở hệ thống khác*.

## Áp dụng tuần 14

Vẽ ra giấy đồ thị cho agent lịch: hiểu câu → tìm trùng → (trùng thì hỏi lại) → chờ duyệt → lưu. Ghi rõ state có trường gì và mỗi trường gộp kiểu nào. Vẽ xong mới code.

## Tự kiểm tra

1. Vì sao không gửi email trước `interrupt`?
2. Khi nào chọn Handoff thay vì Supervisor?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Superstep | Một nhịp chạy của đồ thị |
| Backoff | Chờ lâu dần giữa các lần thử lại |
| Subgraph | Đồ thị con dùng như một node |
