---
title: "hello-agents, chương 9: context engineering"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/docs/chapter9/Chapter9-Context-Engineering.md
length: "Có bản tiếng Anh, đọc khoảng 3 giờ"
saved: 2026-12-30
---

# hello-agents, chương 9: context engineering

Ghi chú cho chương quản lý thông tin đưa vào model khi agent chạy dài.

> Đọc phần chữ của bản tiếng Anh trong repo. Code chỉ xem lướt.

## Tóm tắt

Prompt engineering hỏi *viết câu lệnh thế nào*. Context engineering hỏi *trong bộ nhớ của model lúc này nên có những gì*. Bộ nhớ to không cứu được: càng nhét nhiều, model càng dễ sót. Chương gọi đó là **context rot**.

```manhinh
= Model nhớ đúng bao nhiêu khi bộ nhớ đầy dần (minh hoạ)
~ Ít, đúng trọng tâm | 95 | rất tốt
~ Vừa | 80 | tốt
~ Rất dài, nhiều thứ thừa | 55 | hay sót
! Giảm dần chứ không sập một phát, nên dễ không để ý
```

## Bốn phần của một context tốt

```the
📜 | System prompt | Không viết cứng như if-else, cũng không chung chung
🔧 | Công cụ | Ít, không trùng việc. Người còn phân vân thì model cũng vậy
🧩 | Ví dụ | Vài mẫu điển hình, không cố phủ mọi trường hợp lạ
💬 | Lịch sử | Chỉ giữ phần còn dùng
```

Nguyên tắc: **ít chữ nhất mà vẫn đủ để làm đúng**.

## Lấy đúng lúc cần

```sosanh
Nạp sẵn tất cả | Lấy khi cần (just-in-time)
Đưa 50 file vào ngay | Đưa danh sách tên file, cần thì mở
Nhanh, nhưng loãng | Gọn, nhưng tốn thêm bước tìm
Hợp tài liệu ngắn, ổn định | Hợp dự án lớn, hay đổi
```

Cách lai thường tốt nhất: nạp sẵn README và quy ước, còn lại để agent tự tìm. Claude Code làm đúng kiểu này với CLAUDE.md.

## Ba cách cho việc dài

| Cách | Làm gì | Hợp với |
|---|---|---|
| **Compaction** | Tóm tắt rồi mở bộ nhớ mới | Trò chuyện dài liền mạch |
| **Ghi chú** | Viết tiến độ ra file, cần thì đọc lại | Dự án nhiều ngày, có mốc |
| **Sub-agent** | Mỗi người phụ đọc riêng, chỉ gửi về bản tóm (khoảng 1.000–2.000 token) | Tìm hiểu nhiều hướng cùng lúc |

Khi nén: giữ quyết định, lỗi chưa xong, chi tiết quan trọng. Bỏ kết quả công cụ cũ. Ưu tiên **không sót** trước, gọn sau.

## Dây chuyền GSSC

```luong
🧺 | Gather | Gom từ lịch sử, bộ nhớ, tài liệu
🎯 | Select | Chấm điểm theo liên quan và mới
🗂️ | Structure | Xếp vào các mục cố định
🗜️ | Compress | Vượt ngân sách thì rút gọn
```

Khung cố định giúp dễ dò lỗi và so sánh:

```text
[Role & Policies]  vai trò, luật
[Task]             việc đang làm
[State]            đang ở đâu
[Evidence]         tài liệu tìm được
[Context]          lịch sử liên quan
[Output]           định dạng cần trả
```

## Hai công cụ trong chương

**NoteTool:** ghi chú Markdown có loại `task_state`, `conclusion`, `blocker`, `action`. Người đọc được, đưa vào Git được. Khi đọc lại thì ưu tiên `blocker`.

**TerminalTool:** cho agent xem file bằng lệnh, có 4 lớp chặn:

```the
📋 | Danh sách lệnh cho phép | Chỉ lệnh đọc
📁 | Khoá thư mục | Không ra ngoài
⏱️ | Giới hạn giờ | Lệnh treo thì ngắt
📏 | Giới hạn chữ | Kết quả quá dài thì cắt
```

## Áp dụng tuần 15

Viết hàm `tao_context()` cho agent của bạn theo khung 6 mục, in ra số token từng mục. Mục nào phình to nhất thì xử lý trước.

## Cẩn thận

- Ghi chú tự động dễ thành bãi rác. Dọn định kỳ.
- Danh sách lệnh cho phép vẫn có thể bị lách. Agent chạy lệnh nên ở trong container.

## Tự kiểm tra

1. Model nhận 1 triệu token rồi, sao vẫn phải chọn lọc?
2. Việc của bạn hợp với nén, ghi chú hay sub-agent?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Context rot | Nhớ kém dần khi context dài ra |
| Attention budget | Sức chú ý có hạn của model |
| Token budget | Số token tối đa dành cho một mục |
