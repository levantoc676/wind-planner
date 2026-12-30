---
title: "Các lệnh Claude Code cần biết"
channel: "nghenhandev"
source: https://www.youtube.com/playlist?list=PLCGWStO-BdfA
length: "17 video, mỗi video khoảng 1 phút"
saved: 2026-12-30
---

# Các lệnh Claude Code cần biết

Bảng tra cho danh sách phát 17 video ngắn tiếng Việt. Phần giải thích lấy theo **tài liệu chính thức của Claude Code** (xem ngày 30/12/2026) và tên bài, không phải lời trong video.

## Tóm tắt

Mỗi video chỉ dạy một lệnh. Đọc bảng này trước để biết lệnh nào giải quyết việc gì, rồi xem video khi cần nhìn thao tác thật.

## Học ngay buổi đầu

| Bài | Lệnh | Làm gì |
|---|---|---|
| 1 | Cài đặt | Cài Claude Code |
| 2 | `/init` | Tạo file CLAUDE.md cho dự án |
| 3 | Hỏi bình thường | Nhờ giải thích code có sẵn |
| 4 | `/plan` | Bắt Claude viết kế hoạch trước khi làm |
| 6 | `/permissions` | Đặt lệnh nào được chạy, phải hỏi, hoặc bị cấm |
| 7 | `/diff` | Xem các thay đổi trong thư mục làm việc |
| 8 | `/rewind` | Quay cuộc chat hoặc code về mốc trước |

## Giữ phiên làm việc gọn

| Bài | Lệnh | Làm gì |
|---|---|---|
| 5 | `/context` | Xem cái gì đang chiếm context |
| 5 | `/compact` | Tóm tắt hội thoại, vẫn làm tiếp việc đó |
| 5 | `/clear` | Mở hội thoại mới, context trống |
| 13 | `/resume` | Mở lại phiên cũ |
| 17 | `/memory` | Sửa CLAUDE.md, xem và bật tắt ghi nhớ tự động |

## Khi có lỗi

| Bài | Lệnh | Làm gì |
|---|---|---|
| 9 | `/doctor` | Kiểm tra cài đặt và đề xuất cách sửa |
| 10 | `/debug` | Bật log và tìm nguyên nhân trong phiên đang chạy |

## Khi đã quen

| Bài | Lệnh | Làm gì |
|---|---|---|
| 11 | `/model` | Đổi model |
| 12 | `/effort` | Chỉnh mức suy luận |
| 14 | `/branch` | Rẽ nhánh hội thoại và chuyển sang nhánh mới |
| 15 | `/fork` | Chép hội thoại sang phiên chạy nền, còn bạn làm tiếp ở đây |
| 16 | Demo | Làm một trang web trong 60 giây |

## Dễ nhầm

- **`/clear` và `/compact`:** đổi việc thì `/clear`, làm tiếp việc cũ mà context đầy thì `/compact`.
- **`/branch` và `/fork`:** `/branch` đưa bạn sang nhánh mới. `/fork` để bản sao chạy nền.
- **`/rewind` và Git:** `/rewind` tiện khi vừa sửa sai, nhưng không thay được commit.
- **`/doctor` và `/debug`:** cài đặt hỏng thì `/doctor`, đang chạy bị lỗi thì `/debug`.

## Cách học

Mở một dự án Java cũ, chạy lần lượt: `/init`, hỏi giải thích một luồng, `/plan` cho một thay đổi nhỏ, `/diff`, `/rewind`. Năm lệnh này đủ dùng cho tuần đầu.
