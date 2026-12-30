---
title: "Các MCP server giúp code với AI đỡ tệ hơn"
channel: "Fireship"
source: https://www.youtube.com/watch?v=PLKrSVuT-Dg
length: "5:44"
published: 2025-10-14
saved: 2026-12-30
---

# Các MCP server giúp code với AI đỡ tệ hơn

Ghi chú từ video "How to make vibe coding not suck" của Fireship. Kênh này nói nhanh và hay đùa, hợp để nắm tổng quan.

## Tóm tắt

Code với AI giống đánh bạc: lúc chạy thì sướng, lúc hỏng thì cứ gõ lại prompt mãi mà vẫn không xong. Cách làm nó đáng tin hơn là cho AI truy cập tài liệu và dữ liệu thật qua MCP server, thay vì để nó đoán.

## MCP là gì ([1:39](https://youtu.be/PLKrSVuT-Dg?t=99))

Một chuẩn chung để AI viết code nói chuyện với hệ thống bên ngoài: app trên máy, server ở xa, hoặc API của bên khác.

## Các nhóm MCP server trong video

| Nhóm | Ví dụ | Giúp gì |
|---|---|---|
| Tài liệu framework ([1:57](https://youtu.be/PLKrSVuT-Dg?t=117)) | Svelte | Đọc đúng tài liệu, tự sửa lỗi cú pháp |
| Thiết kế ([2:32](https://youtu.be/PLKrSVuT-Dg?t=152)) | Figma | Chuyển bản thiết kế thành code |
| API thanh toán ([2:49](https://youtu.be/PLKrSVuT-Dg?t=169)) | Stripe | Tra tài liệu đúng phiên bản, xem dữ liệu |
| Theo dõi lỗi ([3:26](https://youtu.be/PLKrSVuT-Dg?t=206)) | Sentry | Lấy lỗi lúc chạy để AI sửa |
| Quản lý công việc ([3:41](https://youtu.be/PLKrSVuT-Dg?t=221)) | Atlassian, GitHub | Lấy ticket, sửa rồi đóng |
| Hạ tầng cloud ([4:05](https://youtu.be/PLKrSVuT-Dg?t=245)) | AWS, Cloudflare, Vercel | Tạo tài nguyên trên cloud |

Bạn cũng có thể tự viết MCP server riêng, vì đã có thư viện cho các ngôn ngữ phổ biến ([4:38](https://youtu.be/PLKrSVuT-Dg?t=278)).

## Những chỗ cần cẩn thận

- Anh đùa rằng nối Stripe vào thì một prompt có thể hoàn tiền nhầm cho 10.000 khách. Rủi ro này có thật: chỉ cấp quyền đọc hoặc dùng môi trường test khi mới thử.
- Nối cloud thì đặt hạn mức chi tiêu trước.
- MCP server là phần mềm của bên thứ ba, nên xem ai viết và nó xin quyền gì.
- Từ [4:54](https://youtu.be/PLKrSVuT-Dg?t=294) là quảng cáo cho nhà tài trợ.
- Video từ tháng 10/2025, một số server có thể đã đổi.

## Nên bắt đầu với cái nào

Gợi ý của Claude cho người làm Java backend, không có trong video:

1. **GitHub:** đọc issue và pull request của chính bạn.
2. **Công cụ theo dõi lỗi** như Sentry, khi đã có app chạy thật.
3. **MCP server tự viết** cho app lịch, đúng bài thực hành ở chặng 3.

Mỗi server đều chiếm context, nên chỉ bật cái đang dùng.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Vibe coding | Để AI viết code theo cảm tính, ít đọc lại |
| Static analysis | Kiểm tra code mà không cần chạy |
| Runtime error | Lỗi xuất hiện lúc chương trình chạy |
| Provision | Tạo và cấu hình tài nguyên |
