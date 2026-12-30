---
title: "The AI-native SDLC playbook"
channel: "Claude Academy"
source: https://academy.claude.com/courses/ai-native-sdlc-playbook
length: "14 bài, khoảng 1,5 giờ"
saved: 2026-12-30
---

# The AI-native SDLC playbook

Ghi chú cho cẩm nang đưa AI vào từng giai đoạn làm phần mềm. Rất hợp để lấy ý cho minh chứng quy trình.

> Đã đọc: bài mở đầu, Capture intent, CLAUDE.md, Feedback loop, PR review và phần đầu bài Parallel sessions. Các bài khác chỉ đọc tên. Ví dụ app lịch là viết thêm.

## Tóm tắt

AI viết code nhanh, nên chỗ nghẽn chuyển sang **ý định rõ ràng** và **kiểm tra**. Cẩm nang chia thành các "bài đánh" rời nhau, chọn một vài cái phù hợp để làm trước. Người vẫn chịu trách nhiệm ở mọi quyết định cần phán đoán.

## Sáu giai đoạn đổi thế nào

| Giai đoạn | Trước | Có AI |
|---|---|---|
| Lên ý | Họp nhiều, viết tay yêu cầu | Claude gom vấn đề thành `intent.md` |
| Thiết kế | Phân tích viết, thiết kế đọc lại | Một buổi làm việc cùng agent, theo chuẩn có sẵn |
| Xây | Viết tay code và test, tài liệu viết sau | AI viết, theo `CLAUDE.md` và skill |
| Kiểm thử | Cửa kiểm tra ở cuối | Kiểm tra liên tục trong lúc viết |
| Đưa lên | Người đọc từng dòng | AI soi nhiều lớp, người soi chỗ quan trọng |
| Bảo trì | Người trực màn hình | Agent theo dõi, vấn đề thành `intent.md` mới |

## Bắt đầu từ đâu

```lotrinh
Bước 1 | Không cần gì trước | intent.md, plan mode, CLAUDE.md, skill, feedback loop, hook
Bước 2 | Cần CLAUDE.md | Subagent. Eval cần thêm feedback loop
Bước 3 | Cần eval, subagent | Review pull request bằng AI
Bước 4 | Cần review, hook | CI/CD
Bước 5 | Cần CI/CD | Khép vòng bằng số liệu thật
```

Không biết chọn gì thì làm **CLAUDE.md** trước.

## Bài 1: intent.md

```luong
🗣️ | Người có nhu cầu kể | Đang không làm được gì, ai bị ảnh hưởng
❓ | Claude hỏi lại | Phạm vi, giới hạn, thế nào là xong
📄 | Viết intent.md | Theo mẫu
✏️ | Người kể sửa | Chỗ hiểu sai
🌿 | Commit | Có lịch sử, có người duyệt
```

```markdown
# Nhắc lịch qua Telegram
Người viết: tên bạn · Trạng thái: nháp

## Vấn đề
Lịch chỉ hiện trên web, không mở web là quên.
## Kết quả mong muốn
Nhận tin trước giờ hẹn 15 phút.
## Ảnh hưởng tới
Người dùng app lịch, module sự kiện.
## Giới hạn
Không gửi nội dung riêng tư, chỉ gửi tiêu đề.
## Câu hỏi còn mở
Sự kiện lặp lại xử lý sao?
```

## Bài 2: CLAUDE.md dưới một trang

1. Chạy `/init` để có bản nháp.
2. Cắt còn thứ một người mới cần trong ngày đầu.
3. Đưa vào Git, sửa qua review như code.
4. **Claude sai cùng một lỗi hai lần thì ghi vào file.**
5. Giữ dưới một trang, vì phiên nào cũng đọc hết.

Mẫu của khoá có 5 mục: tên dự án, lệnh, quy ước, kiến trúc, và **"Những thứ Claude hay làm sai"**.

## Bài 3: cho Claude tự kiểm tra

```luong
🔴 | Viết test lỗi trước | Lỗi đúng lý do
📌 | Commit test | Khoá lại
🟢 | Sửa code | Không đụng test
📋 | Dán kết quả | Rồi mới báo xong
```

Gói mọi kiểm tra vào **một lệnh** trả lỗi khi hỏng. Dùng hook để cấm sửa file test trong lúc sửa lỗi.

## Bài 4: review pull request

- File `REVIEW.md` ghi các lượt soi: lỗi, bảo mật, đúng với spec và plan.
- Phân biệt **Important** (hỏng chức năng, lộ dữ liệu, trái quy định) và **Nit** (góp ý nhỏ, giới hạn số lượng).
- AI chỉ ra vấn đề, **không tự duyệt**. Người phụ trách phần code đó bấm duyệt.

## Đo gì

| Bài | Số xem sớm | Số xem sau |
|---|---|---|
| intent.md | Từ lúc nói tới lúc commit mất bao lâu | Bao nhiêu ý được chấp nhận |
| CLAUDE.md | Tần suất lặp lại lỗi cũ | Người mới merge PR đầu tiên sau mấy ngày |
| Feedback loop | CI xanh ngay lần đầu | Thời gian review mỗi PR |
| PR review | Bao lâu có nhận xét đầu tiên | Lỗi chặn được so với lỗi lọt |

## Áp dụng: bộ minh chứng cho app lịch

```manhinh
= Thư mục minh chứng
[ ] intent.md có lịch sử Git
[ ] CLAUDE.md, mục "hay làm sai" có ít nhất 3 dòng thật
[ ] Commit test đứng trước commit code
[ ] 1 PR có nhận xét của AI và phản hồi của bạn
[ ] Bảng so thời gian: có AI và không có AI
```

## Cẩn thận

- Đừng làm cả 12 bài một lúc. Một bài làm thật hơn mười bài làm cho có.
- Nhật ký phiên có thể chứa dữ liệu nhạy cảm, đọc lại trước khi nộp làm minh chứng.

## Tự kiểm tra

1. Vì sao test phải được commit trước khi sửa code?
2. Việc nào trong dự án của bạn bắt buộc người duyệt?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| SDLC | Vòng đời phát triển phần mềm |
| Intent | Ý định: vấn đề và kết quả mong muốn |
| Leading / lagging | Số thấy sớm / số thấy muộn |
