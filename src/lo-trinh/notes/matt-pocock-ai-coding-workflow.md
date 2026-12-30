---
title: "Quy trình code với AI từ đầu đến cuối (mattpocock/skills)"
channel: "Matt Pocock"
source: https://www.youtube.com/watch?v=M6mYodf0dJM
length: "17:17"
published: 2026-07-16
saved: 2026-12-30
---

# Quy trình code với AI từ đầu đến cuối

Ghi chú từ video của Matt Pocock. Tên lệnh đã đối chiếu với README của repo `mattpocock/skills`, vì phụ đề tự động nghe sai nhiều chỗ.

## Tóm tắt

Đừng để AI code ngay. Trước hết cho AI phỏng vấn mình đến khi hai bên hiểu giống nhau. Việc nhỏ thì làm luôn trong phiên đó. Việc lớn thì viết thành spec (đích đến), chia thành ticket (đường đi), rồi làm từng ticket trong một phiên sạch. Cuối cùng, một agent khác soát lại code so với spec.

## Quy trình

```text
/grill-with-docs   AI hỏi, mình trả lời, chốt kế hoạch
        |
        +-- việc nhỏ, đủ trong 1 phiên ------> /implement
        |
        +-- việc lớn, cần nhiều phiên
                 |
             /to-spec      viết ra kết quả cuối cùng
                 |
             /to-tickets   chia thành các phần nhỏ
                 |
             xóa context, /implement từng ticket
                 |
             /code-review  soát lại so với spec
```

## Ý chính

### 1. Cài đặt ([0:54](https://youtu.be/M6mYodf0dJM?t=54))

- Trong video, anh cài bằng `npx skills@latest add mattpocock/skills` (cần Node.js).
- Làm việc nhóm thì cài theo project để cả nhóm dùng chung. Làm một mình thì cài global.
- Các skill này chủ yếu do người dùng tự gọi, nên tốn ít context: khoảng 660 token.

### 2. Cấu hình một lần cho mỗi repo ([4:34](https://youtu.be/M6mYodf0dJM?t=274))

- Chạy `/setup-matt-pocock-skills`.
- Chọn nơi lưu spec và ticket: GitHub, Jira, Linear hoặc file Markdown trong máy.
- Nhãn triage để mặc định. Tài liệu domain chọn "single context", trừ khi là monorepo lớn.

### 3. Không biết dùng skill nào thì hỏi ([6:52](https://youtu.be/M6mYodf0dJM?t=412))

- `/ask-matt` trả lời nên dùng skill nào, theo thứ tự nào.

### 4. Để AI phỏng vấn mình ([8:31](https://youtu.be/M6mYodf0dJM?t=511))

- Ý tưởng ban đầu mơ hồ cũng được. `/grill-with-docs` đọc code rồi hỏi từng câu.
- Ví dụ trong video hết 6 câu, bình thường khoảng 20 câu.
- Anh không dùng plan mode cho bước này.

### 5. Giữ AI trong "vùng thông minh" ([10:29](https://youtu.be/M6mYodf0dJM?t=629))

- Theo kinh nghiệm của anh, quá khoảng 140.000 token thì AI kém đi rõ và dễ bịa.
- Đây là con số ước chừng của một người, với model anh dùng lúc đó. Đừng coi là chuẩn chung.

### 6. Spec và ticket ([11:12](https://youtu.be/M6mYodf0dJM?t=672))

- **Spec** tả kết quả cuối: vấn đề, giải pháp, user story, quyết định kỹ thuật, cách test.
- **Ticket** tả cách đi tới đó. Mỗi ticket vừa một phiên làm việc.
- AI chia quá nhỏ thì bảo gộp lại. Trong video anh gộp 3 ticket thành 1.

### 7. Làm và soát lại ([13:51](https://youtu.be/M6mYodf0dJM?t=831))

- Làm từng ticket, xóa context giữa các ticket.
- `/implement` tự chạy type check, build, rồi gọi `/code-review`.
- Review theo hai hướng: có đúng spec không, và có đúng chuẩn code không.
- Review phải do agent khác làm. Agent vừa viết code thường thấy code của mình ổn.

## Video đã cũ ở chỗ nào

Theo README của repo ngày 30/12/2026:

- **Claude Code** giờ cài bằng plugin, tự cập nhật: `claude plugin install mattpocock-skills@claude-plugins-official`. Chỉ chọn một cách, cài cả hai thì mỗi skill bị trùng hai lần.
- File thuật ngữ `CONTEXT.md` đã đổi tên thành `GLOSSARY.md`.
- Có thêm `/implement-spec`: làm cả spec bằng nhiều agent song song.

Lưu ý: lúc cài trong video, công cụ quét Socket có cảnh báo về `to-spec` và anh bỏ qua. Nên kiểm tra repo trước khi cài.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Greenfield / Brownfield | Dự án mới tinh / dự án đã có code sẵn |
| Context window | Lượng nội dung AI nhớ được trong một phiên |
| Smart zone | Vùng context mà AI còn làm việc tốt |
| Spec | Bản mô tả kết quả cần đạt |
| Ticket | Một phần việc nhỏ |
| Issue tracker | Nơi lưu công việc, như Jira hoặc GitHub Issues |
| Acceptance criteria | Điều kiện để coi là xong |
| ADR | File ghi lại một quyết định kiến trúc và lý do |
| Sub-agent | Agent phụ, có context riêng |
| Code smell | Dấu hiệu code có vấn đề về thiết kế |
| Harness | Phần mềm chạy agent, như Claude Code hoặc Cursor |

## Nên mở video xem lại

- [9:18](https://youtu.be/M6mYodf0dJM?t=558): một phiên phỏng vấn trông thế nào.
- [11:58](https://youtu.be/M6mYodf0dJM?t=718): cấu trúc một spec.
- [13:02](https://youtu.be/M6mYodf0dJM?t=782): spec thật có 11 ticket con.

## Bài tập: áp dụng vào Spring Boot

Phần này do Claude soạn, không có trong video. Làm được mà chưa cần cài skill nào.

1. Chọn một tính năng nhỏ, ví dụ API hủy đơn hàng.
2. Gửi AI: "Phỏng vấn tôi từng câu một về tính năng này đến khi rõ hết. Chưa được viết code."
3. Bảo AI viết `spec.md`, gồm cả trường hợp hủy hai lần và hủy đơn đã giao.
4. Mở phiên mới, chỉ đưa `spec.md`, yêu cầu viết test trước rồi mới code.
5. Mở phiên thứ ba, đưa spec và diff, yêu cầu tìm chỗ lệch spec.

**Kết quả cần có:** `spec.md`, code có test chạy qua, và danh sách lỗi phiên review tìm ra.
