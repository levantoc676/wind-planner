---
title: "Introduction to subagents"
channel: "Claude Academy"
source: https://academy.claude.com/courses/introduction-to-subagents
length: "4 bài, khoảng 30 phút"
saved: 2026-12-30
---

# Introduction to subagents

Ghi chú cho khoá ngắn về subagent: giao việc phụ để cuộc chính không bị loãng.

> Đã đọc nội dung chữ của cả 4 bài. Ví dụ cho dự án Java là viết thêm.

## Tóm tắt

**Subagent** là một Claude khác chạy trong **bộ nhớ riêng**. Nó đọc 40 file, rồi gửi về bạn 5 dòng. Cuộc nói chuyện chính chỉ nhận 5 dòng đó.

```luong
🧑‍💼 | Agent chính | "Tìm chỗ kiểm tra JWT"
📤 | Giao việc | Gửi một yêu cầu ngắn
🕵️ | Subagent | Đọc 40 file, ở bộ nhớ riêng
📥 | Báo cáo | "JwtFilter.java dòng 42"
```

## Khi nào giao, khi nào không

Câu hỏi quyết định: **các bước ở giữa có quan trọng với bạn không?**

```sosanh
Giao cho subagent | Giữ ở cuộc chính
Tìm hiểu code lạ, chỉ cần câu trả lời | Sửa lỗi: bước sau cần thứ bước trước tìm ra
Review với đầu óc mới | Chạy test: cần đọc đủ log lỗi
Viết nội dung theo giọng riêng | Việc nhỏ, làm luôn nhanh hơn
```

Ba kiểu dùng sai khoá chỉ ra:

- **"Bạn là chuyên gia Python":** đặt danh xưng không thêm khả năng, Claude vốn đã biết.
- **Dây chuyền A → B → C:** mỗi lần báo cáo là rơi mất chi tiết.
- **Subagent chạy test:** nó tóm "3 test lỗi" và giấu mất phần bạn cần đọc.

## Tạo một subagent

Dễ nhất là nhờ Claude viết: nói rõ mục đích, chỗ lưu, công cụ, model.

```the
📁 | Dự án | `.claude/agents/`
👤 | Cá nhân | `~/.claude/agents/`
```

```markdown
---
name: soi-code-java
description: Soi thay đổi Java trước khi commit. Dùng proactively sau khi
  sửa file .java. Khi giao việc phải ghi rõ danh sách file cần soi.
tools: Read, Grep, Glob, Bash
model: sonnet
---
Đọc `git diff`. Chỉ báo lỗi có thật, không sửa file.

Trả về đúng mẫu:
## Lỗi phải sửa   (file:dòng, vì sao, hậu quả)
## Nên xem lại
## Trở ngại gặp phải
```

Chữ **proactively** trong mô tả gợi ý Claude tự gọi mà không chờ bạn nhắc.

## Bốn điều làm subagent chạy tốt

| Điều | Vì sao |
|---|---|
| Mô tả cụ thể | Agent chính dựa vào đó để chọn **và** để viết yêu cầu |
| Mẫu đầu ra cố định | Nó biết khi nào đủ để dừng |
| Mục "Trở ngại" | Agent chính khỏi vấp lại lỗi cài đặt cũ |
| Ít công cụ nhất có thể | Người tìm hiểu chỉ cần đọc, không cần quyền sửa |

```manhinh
= Cấp quyền theo vai
- Tìm hiểu | Read, Grep, Glob
- Soi code | thêm Bash để chạy git diff
- Viết code | mới cần Edit, Write
```

## Chọn model

Haiku cho việc nhẹ và nhanh, Sonnet cân bằng, Opus cho phân tích khó, `inherit` là theo cuộc chính.

## Áp dụng tuần 5

Tạo `soi-code-java`, cho soi một commit cũ mà bạn **đã biết có lỗi**. Nó tìm ra không? Không thì sửa mô tả và mẫu đầu ra, thử lại.

## Cẩn thận

- Nhiều subagent chạy cùng lúc tốn token nhanh.
- Tạo thư mục `agents` khi phiên đang mở thì phải khởi động lại Claude Code mới nhận.
- Subagent không thấy cuộc nói chuyện chính. Điều gì quan trọng phải ghi vào yêu cầu.

## Tự kiểm tra

1. "Tìm nguyên nhân lỗi rồi sửa" nên giao hay giữ?
2. Vì sao người review không nên biết lịch sử viết code?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Main thread | Cuộc nói chuyện chính |
| Context riêng | Bộ nhớ làm việc không lẫn với cuộc chính |
