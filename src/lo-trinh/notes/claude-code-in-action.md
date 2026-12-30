---
title: "Claude Code in action"
channel: "Claude Academy"
source: https://academy.claude.com/courses/claude-code-in-action
length: "9 bài, khoảng 1 giờ"
saved: 2026-12-30
---

# Claude Code in action

Ghi chú cho khoá nâng cao: cho Claude Code chạy lâu mà vẫn tin được kết quả.

> Đã đọc: trang khoá và nội dung bài 1. Các bài còn lại chỉ đọc mục tiêu. Ví dụ là viết thêm.

## Tóm tắt

Việc 5 phút thì hỏi rồi xem. Việc vài giờ cần hai thói quen: **chốt phạm vi trước**, **lái trong khi chạy**. Sau đó mới tới tự động hoá và kiểm tra.

```lotrinh
Bài 1 | Lái phiên dài | Kế hoạch, nén, quay lại
Bài 2–5 | Đặt luật | CLAUDE.md, skill kiểm tra, quyền, hook
Bài 6–7 | Tự động | Chạy theo lịch, GitHub Actions
Bài 8–9 | Tin và chia sẻ | Kiểm tra lần chạy không ai xem, plugin
```

## Bài 1: lái một phiên dài

### Chốt phạm vi

Bật plan mode, Claude chỉ nghiên cứu, không sửa file. Đọc kỹ kế hoạch: kế hoạch thiếu chỗ nào thì sau này bất ngờ ở chỗ đó.

### Nén có hướng dẫn

```sosanh
`/compact` | `/compact Giữ quy tắc trùng lịch và các test đang lỗi`
Claude tự chọn giữ gì | Bạn chọn
Có thể mất chi tiết quan trọng | Giữ đúng thứ cần cho phần sau
```

### Quay lại khi đi lạc

Mỗi câu bạn gửi tạo một mốc. Nhấn **Esc hai lần** khi ô nhập đang trống để mở danh sách mốc.

| Chọn | Khi nào |
|---|---|
| Khôi phục code và hội thoại | Cả hướng đi đều sai |
| Chỉ hội thoại | Code ổn, nói chuyện lạc đề |
| Chỉ code | Code hỏng nhưng muốn giữ thảo luận |
| Tóm từ đây / tóm tới đây | Chỉ muốn gọn bớt một nửa |

### Để nó tự chạy

```the
🎯 | `/goal <điều kiện>` | Làm tới khi đạt. Ví dụ: "mọi test trong lich/ đều qua"
🔁 | Loop | Lặp theo chu kỳ, hợp để chờ CI hoặc deploy
🌳 | Worktree | Mỗi phiên một bản code riêng, chạy song song không đè nhau
```

Bộ phận chấm `/goal` **chỉ đọc nội dung phiên**. Vì thế điều kiện phải thấy được trên màn hình, như kết quả test. "Code sạch đẹp" thì không chấm được.

## Bài 2–5: đặt luật

```sosanh
= Đặt ở đâu
Muốn nó biết | Muốn nó không thể làm khác
CLAUDE.md, ngắn gọn | Hook, chạy bằng code
"Ưu tiên record thay cho class" | Chặn sửa file test khi đang sửa lỗi
```

**Skill kiểm tra** là ý hay nhất phần này: viết sẵn cách chứng minh một việc đã xong (build, chạy test, mở trang, chụp màn hình), để lần nào cũng kiểm tra giống nhau.

## Bài 6–7: tự động

- **Headless** (`claude -p "…"`): chạy không cần ngồi gõ, gắn được vào script. Bạn đã dùng cách này trong bài "Muốn nối Claude vào app gen video", mục Kinh nghiệm.
- **Theo lịch:** việc lặp như tóm tắt lỗi mỗi sáng.
- **GitHub Actions:** tự review mỗi pull request.

## Bài 8: tin tới đâu

Nguyên tắc của khoá: **càng ít ngồi xem thì càng phải kiểm tra nhiều**.

```manhinh
= Sau một lần chạy qua đêm
[ ] Đọc tổng kết và danh sách file đã đổi
[ ] Tự chạy lại test trên máy mình
[ ] Xem file test có bị sửa không
[ ] Đọc kỹ chỗ đụng tới tiền, quyền, xoá dữ liệu
! Test xanh vì test bị sửa cho dễ hơn thì không tính
```

## Áp dụng tuần 5

Làm API tạo sự kiện theo kiểu test trước: cho viết test từ spec, bạn đọc test, commit test, rồi đặt `/goal` "mọi test qua, không đổi file trong src/test".

## Cẩn thận

- Chạy lâu tốn hạn mức. Đặt mục tiêu nhỏ, có điểm dừng.
- Tên lệnh có thể đổi theo phiên bản, gõ `/help` để xem bản đang dùng.

## Tự kiểm tra

1. Viết một điều kiện `/goal` chấm được cho app lịch.
2. Khi nào quay lại chỉ code mà giữ hội thoại?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Checkpoint | Mốc để quay lại |
| Headless | Chạy không có giao diện |
| Worktree | Thêm một thư mục làm việc từ cùng một repo Git |
| CI | Hệ thống tự build và test mỗi lần đẩy code |
