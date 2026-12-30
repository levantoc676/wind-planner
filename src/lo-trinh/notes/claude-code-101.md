---
title: "Claude Code 101"
channel: "Claude Academy"
source: https://academy.claude.com/courses/claude-code-101
length: "12 bài, khoảng 1,5 giờ"
saved: 2026-12-30
---

# Claude Code 101

Ghi chú cho khoá nhập môn Claude Code: nó làm việc ra sao và quy trình dùng hằng ngày.

> Đã đọc: trang khoá, danh sách bài và phần đầu bài Subagents. Chưa xem video. Ví dụ cho dự án Java là viết thêm.

## Tóm tắt

Chat trả lời cho bạn chép. Claude Code **tự đọc file, sửa file, chạy lệnh** trong dự án. Khoá xoay quanh một quy trình: **tìm hiểu → lên kế hoạch → code → commit**.

## Nó làm việc thế nào

```luong
📚 | Gom thông tin | Đọc file, tìm trong code
🔧 | Hành động | Sửa file, chạy lệnh
✅ | Kiểm tra | Chạy test, xem kết quả
🔁 | Chưa xong | Quay lại từ đầu
```

Mỗi hành động đi qua **quyền** (permission). Bạn quyết định nó được làm gì mà không cần hỏi.

## Bốn chế độ giám sát

| Chế độ | Claude được làm | Dùng khi |
|---|---|---|
| Manual | Hỏi trước mỗi thay đổi | Dự án lạ, code quan trọng |
| Accept edits | Sửa file tự do, lệnh vẫn hỏi | Đã tin hướng đi |
| Auto | Tự làm nhiều hơn, có lớp kiểm tra | Việc dài, dễ hoàn tác |
| Plan | Chỉ đọc và lên kế hoạch | Bắt đầu mọi việc lớn |

## Quy trình 4 bước

```lotrinh
Explore | Tìm hiểu | "Đọc phần đặt lịch, giải thích luồng, chưa sửa gì"
Plan | Kế hoạch | Bật Plan Mode, đọc kỹ, sửa kế hoạch
Code | Viết | Từng phần nhỏ, chạy test sau mỗi phần
Commit | Lưu | Đọc diff rồi mới commit
```

```sosanh
Hay làm | Nên làm
"Làm chức năng nhắc lịch" | "Đọc module lịch, đề xuất 2 cách làm nhắc lịch"
Để nó sửa 20 file một lượt | Chia 4 phần, mỗi phần một commit
Tin khi nó nói "xong" | Bắt nó chạy test và dán kết quả
```

## Quản lý context

Phiên càng dài càng dễ lạc. Ba lệnh khoá nhắc tới:

```the
📊 | `/context` | Xem đang dùng bao nhiêu
🗜️ | `/compact` | Tóm lại, giữ ý chính, làm tiếp
🧹 | `/clear` | Xoá sạch khi đổi sang việc khác
```

## Năm cách tuỳ chỉnh

| Thứ | Nói nôm na | Ví dụ dự án Spring Boot |
|---|---|---|
| **CLAUDE.md** | Tờ dặn dò, đọc đầu mỗi phiên | "Test bằng `mvn test`, Java 21" |
| **Skill** | Quy trình đóng gói, gọi khi cần | Sinh CRUD theo mẫu |
| **Subagent** | Người phụ, làm riêng rồi báo cáo | Review code với đầu óc mới |
| **MCP** | Dây cắm sang app khác | Đọc task từ Jira |
| **Hook** | Luật cứng, luôn chạy | Cấm sửa file migration cũ |

CLAUDE.md là *lời dặn*, model có thể quên. Hook là *code*, chắc chắn chạy. Việc không được sai thì dùng hook.

## Review trước khi commit

Khoá gợi ý dùng một người review **có context mới**: mở phiên khác hoặc subagent chỉ đọc diff. Nó không biết lý do bạn viết như vậy nên soi khách quan hơn.

## Áp dụng tuần 4

1. Mở một dự án Java cũ, bảo Claude Code giải thích luồng chính.
2. Ghi lại **3 chỗ nó hiểu sai**.
3. Sửa CLAUDE.md để lần sau nó hiểu đúng, rồi hỏi lại ở phiên mới.

## Cẩn thận

- Cần tài khoản trả phí (Pro, Max, Ultra, Team, Enterprise) hoặc API key.
- Làm trên nhánh Git riêng, commit trước khi giao việc lớn.
- Máy công ty: hỏi quy định trước khi cho công cụ AI đọc mã nguồn.

## Tự kiểm tra

1. Khi nào `/compact`, khi nào `/clear`?
2. Quy tắc "không commit file .env" nên đặt ở CLAUDE.md hay hook?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Agentic loop | Vòng lặp gom thông tin, làm, kiểm tra |
| Diff | Phần khác nhau giữa trước và sau khi sửa |
| Context window | Lượng thông tin model nhìn được một lúc |
