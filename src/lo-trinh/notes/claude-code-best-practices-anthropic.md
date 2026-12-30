---
title: "Cách dùng Claude Code hiệu quả từ kỹ sư Anthropic"
channel: "AI Tiếng Việt (bản Việt hóa)"
source: https://www.youtube.com/watch?v=Pdjlk88VKWg
length: "25:52"
published: 2026-05-29
saved: 2026-12-30
---

# Cách dùng Claude Code hiệu quả từ kỹ sư Anthropic

Ghi chú từ bản Việt hóa bài nói "Claude Code best practices" ở sự kiện Code w/ Claude. Người nói là một thành viên cốt lõi của nhóm Claude Code.

## Tóm tắt

Claude Code giống một đồng nghiệp làm mọi thứ bằng terminal. Nó không lập chỉ mục dự án, mà tự tìm và đọc như một người mới vào nhóm. Vì vậy bạn giúp nó bằng CLAUDE.md, quyền hợp lý, context gọn, kế hoạch rõ và những bước nhỏ có test.

## Ý chính

### 1. Nó hoạt động thế nào ([3:12](https://youtu.be/Pdjlk88VKWg?t=192))

- Gồm hướng dẫn, bộ công cụ mạnh và model chạy trong vòng lặp đến khi xong việc.
- Tìm code bằng các lệnh kiểu `glob`, `grep`, `find`, không tạo embedding cho cả dự án ([4:13](https://youtu.be/Pdjlk88VKWg?t=253)).

### 2. Dùng vào việc gì ([6:26](https://youtu.be/Pdjlk88VKWg?t=386))

- Tìm hiểu dự án lạ: tính năng này nằm ở đâu, đoạn code này đổi thế nào theo lịch sử Git.
- Bàn cách làm: xin 2 hoặc 3 phương án, dặn chưa viết file nào ([7:26](https://youtu.be/Pdjlk88VKWg?t=446)).
- Viết test, commit, mô tả pull request.
- Việc lớn hay bị trì hoãn, như nâng cấp phiên bản Java cũ ([9:33](https://youtu.be/Pdjlk88VKWg?t=573)).

### 3. Năm mẹo để áp dụng

1. **CLAUDE.md** ([10:38](https://youtu.be/Pdjlk88VKWg?t=638)): ghi cách chạy test, bố cục dự án, quy ước code. Đưa lên Git để cả nhóm dùng.
2. **Quyền** ([11:46](https://youtu.be/Pdjlk88VKWg?t=706)): cho phép sẵn lệnh an toàn hay dùng như chạy test, để đỡ phải bấm đồng ý.
3. **Context** ([14:00](https://youtu.be/Pdjlk88VKWg?t=840)): đầy thì `/clear` để làm lại từ đầu, hoặc `/compact` để tóm tắt rồi làm tiếp.
4. **Kế hoạch trước** ([15:07](https://youtu.be/Pdjlk88VKWg?t=907)): đừng nói "sửa lỗi này". Hãy nói "tìm nguyên nhân và đưa kế hoạch sửa".
5. **Bước nhỏ** ([16:11](https://youtu.be/Pdjlk88VKWg?t=971)): thay đổi nhỏ, chạy test, kiểm tra kiểu, commit đều. Lệch thì quay lại được.

### 4. Can thiệp đúng lúc ([17:14](https://youtu.be/Pdjlk88VKWg?t=1034))

- Nhấn Escape để dừng và chỉnh hướng. Nhấn hai lần để quay lại đoạn trước trong cuộc trò chuyện.
- Chụp màn hình hoặc đưa ảnh thiết kế vào cũng được.

### 5. Công cụ ngoài ([12:53](https://youtu.be/Pdjlk88VKWg?t=773))

- Công cụ có dòng lệnh tốt, như `gh` của GitHub, thì dùng dòng lệnh trước. Thiếu mới thêm MCP server.

### 6. Hỏi đáp đáng nhớ

- Có thể đặt nhiều CLAUDE.md theo thư mục, và nhúng file khác bằng ký hiệu `@` ([21:30](https://youtu.be/Pdjlk88VKWg?t=1290)).
- Nhiều phiên cần phối hợp thì cho ghi vào một file Markdown chung để phiên khác đọc ([24:44](https://youtu.be/Pdjlk88VKWg?t=1484)).

## Cẩn thận

- Bản dịch là giọng máy, tên lệnh hay bị đọc sai. Chỗ nào khó hiểu thì xem video gốc tiếng Anh, có link trong phần mô tả.
- Bài nói từ thời Claude 4 mới ra. Con số context 200.000 token và vài giao diện có thể đã đổi.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Agentic search | Tự tìm, đọc kết quả rồi tìm tiếp |
| Headless | Chạy bằng lệnh hoặc trong CI, không có giao diện |
| Onboarding | Làm quen với dự án mới |
| TDD | Viết test trước, code sau |
