---
title: "Claude Platform 101"
channel: "Claude Academy"
source: https://academy.claude.com/courses/claude-platform-101
length: "13 bài, khoảng 1,5 giờ"
saved: 2026-12-30
---

# Claude Platform 101

Ghi chú cho khoá dạy gọi Claude bằng code, từ request đầu tiên tới agent tự chạy.

> Đã đọc: trang giới thiệu khoá, danh sách bài và phần mở đầu của vài bài. Chưa xem video. Phần code và ví dụ là viết thêm.

## Tóm tắt

Chat với Claude là bạn gõ, Claude trả lời. **Claude Platform** là để *chương trình của bạn* gửi câu hỏi và nhận câu trả lời có cấu trúc. Khoá đi theo 4 nấc: gọi API, làm agent, thêm khả năng cho agent, rồi để Anthropic chạy agent hộ.

```lotrinh
Bài 1–3 | Gọi API | Request đầu tiên, đọc kết quả, chọn model
Bài 4–6 | Làm agent | Vòng lặp, công cụ, suy nghĩ sâu
Bài 7–10 | Thêm khả năng | Công cụ có sẵn, Skills, MCP, quản lý context
Bài 11–13 | Agent chạy hộ | Managed agent, viết code cùng Claude Code
```

## Một request gồm những gì

```luong
🔑 | API key | Như mật khẩu, để ở server
📨 | `messages.create` | model, max_tokens, messages
🧠 | Claude | Xử lý
📦 | Kết quả | `content`, `stop_reason`, `usage`
```

```python
import anthropic
client = anthropic.Anthropic()          # tự đọc ANTHROPIC_API_KEY

r = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=500,
    system="Trả lời bằng tiếng Việt, tối đa 3 câu.",
    messages=[{"role": "user", "content": "Index trong database là gì?"}],
)
print(r.content[0].text)
print(r.stop_reason, r.usage)
```

| Phần trả về | Đọc để biết |
|---|---|
| `content` | Câu trả lời, là một danh sách khối, không phải một chuỗi |
| `stop_reason` | Vì sao dừng: `end_turn` là xong, `max_tokens` là bị cắt, `tool_use` là đang xin dùng công cụ |
| `usage` | Bao nhiêu token vào, ra. Dùng để tính tiền |

- **API không nhớ gì.** Muốn hỏi tiếp thì phải gửi lại cả đoạn hội thoại trước.
- **Key không được nằm trong code chạy trên trình duyệt**, vì ai mở trang cũng đọc được. Khoá dặn để trong file env và cho file đó vào `.gitignore`.

## Chọn model

Khoá dạy so các model (Fable, Opus, Sonnet, Haiku) bằng **ví dụ của chính bạn**, cân giữa độ đúng, giá và tốc độ.

```luong
📝 | 20 ví dụ thật | Có đáp án
🏃 | Chạy từng model | Cùng một prompt
📊 | Ghi điểm, giá, giây | Vào một bảng
✅ | Chọn cái rẻ nhất đủ đúng | Không phải cái mạnh nhất
```

## Agent là một vòng lặp

```luong
🎯 | Mục tiêu | "Đặt lịch họp chiều mai"
🤔 | Claude quyết | Cần xem lịch trước
🔧 | Code chạy công cụ | `xem_lich()`
👀 | Đưa kết quả lại | Lặp tới khi xong
```

Khoá cho viết vòng lặp này bằng tay một lần để hiểu, rồi mới dùng **Tool Runner** có sẵn trong SDK. Nên làm đúng thứ tự đó.

## Thêm khả năng cho agent

| Thứ thêm | Dùng khi |
|---|---|
| Công cụ có sẵn (tìm web, chạy code, đọc trang) | Không muốn tự viết. Chạy trên máy của Anthropic |
| Skills | Có một quy trình dùng lại nhiều lần |
| MCP | Nối với app khác theo chuẩn chung |
| Quản lý context | Agent chạy dài, sắp đầy bộ nhớ |
| Managed agent | Không muốn tự nuôi server chạy vòng lặp |

## Cẩn thận

- Cần nạp tiền ở trang Billing trước khi gọi lần đầu. Đặt hạn mức chi tiêu ngay.
- Phần lớn demo dùng Python, vài bài dùng TypeScript. Bạn quen Java thì chỉ cần đọc hiểu.
- Một số tính năng về sau (chạy code, Skills, MCP connector, Managed Agents) không có khi gọi Claude qua Amazon Bedrock hoặc bản Google tự vận hành.

## Áp dụng tuần 2

Viết chatbot dòng lệnh: giữ danh sách `messages`, mỗi lượt thêm câu hỏi và câu trả lời, in `usage` sau mỗi lượt. Bạn sẽ thấy số token vào **tăng dần**, vì cả hội thoại được gửi lại.

## Tự kiểm tra

1. Vì sao lượt thứ 10 đắt hơn lượt thứ nhất?
2. `stop_reason` là `max_tokens` thì câu trả lời có dùng được không?
3. Khi nào nên tự viết vòng lặp, khi nào dùng Managed agent?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| API key | Chuỗi bí mật chứng minh request là của bạn |
| Token | Mẩu chữ, đơn vị tính tiền |
| System prompt | Chỉ dẫn chung, đặt trước mọi câu hỏi |
| Tool Runner | Phần có sẵn trong SDK, lo vòng lặp gọi công cụ |
