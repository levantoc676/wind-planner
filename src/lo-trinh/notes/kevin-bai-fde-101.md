---
title: "Forward Deployed Engineering 101"
channel: "AI Engineer (Kevin Bai, Anthropic)"
source: https://www.youtube.com/watch?v=KwhgfwOSToQ
length: "17:48"
published: 2026-07-28
saved: 2026-12-30
---

# Forward Deployed Engineering 101

Ghi chú từ bài nói của Kevin Bai, từng làm ở Palantir và xây nhóm FDE tại Rippling.

## Tóm tắt

FDE là kỹ sư phần mềm làm việc trực tiếp với khách hàng, dựng giải pháp trên nền tảng sẵn có của công ty. Khách không mua phần mềm hay giờ công, họ mua **kết quả**. Mô hình này chỉ hợp khi bán thứ phức tạp cho người mua không rành kỹ thuật.

## Khi nào cần FDE ([3:34](https://youtu.be/KwhgfwOSToQ?t=214))

| | Người mua rành kỹ thuật | Người mua không rành |
|---|---|---|
| **Sản phẩm phức tạp** | Tự dùng được, như GitHub | **Cần FDE** |
| **Sản phẩm dễ cấu hình** | Tự dùng được | Tự dùng được, như Slack |

## Ý chính

- Lãnh đạo doanh nghiệp quan tâm doanh số hay sản lượng, không quan tâm dữ liệu được tổ chức ra sao ([2:27](https://youtu.be/KwhgfwOSToQ?t=147)).
- FDE giống cách startup làm sát với khách đầu tiên, nhưng áp dụng cho doanh nghiệp lớn ([6:46](https://youtu.be/KwhgfwOSToQ?t=406)).
- **Phải có nền tảng chung.** Viết mới từ đầu cho từng khách thì đó là công ty gia công, và chi phí bảo trì sẽ rất lớn ([7:49](https://youtu.be/KwhgfwOSToQ?t=469)).
- AI làm phần mềm dễ tùy biến hơn, nên nhiều sản phẩm trở nên khó hiểu với khách và cần người triển khai cùng ([11:06](https://youtu.be/KwhgfwOSToQ?t=666)).

## Hỏi đáp

- **Thành phần chung nên nhỏ đến đâu?** Tùy ngành. Có nơi dựng sẵn khoảng 60%, có nơi cần từng mảnh nhỏ ([13:12](https://youtu.be/KwhgfwOSToQ?t=792)).
- **Cái gì đưa vào nền tảng?** Thứ dùng lại được thì đưa vào. Thứ riêng của một khách thì để riêng ([15:20](https://youtu.be/KwhgfwOSToQ?t=920)).
- **Có nên làm một mình?** Nên có ít nhất hai người, tránh chỉ một người nắm hết thông tin.
- **Người phù hợp?** Người bạn sẽ tuyển làm kỹ sư, và dám để họ gặp khách hàng ([16:24](https://youtu.be/KwhgfwOSToQ?t=984)).

## Áp dụng cho capstone

1. Hỏi người dùng muốn kết quả gì, chưa nói về công nghệ.
2. Dùng lại phần đã làm: đọc hóa đơn, eval, trace, bước duyệt.
3. Ghi rõ phần nào chung, phần nào riêng cho người dùng này.

## Cẩn thận

- Số liệu giá trị hợp đồng trong bài là anh nhớ và nói lại, cần tra nguồn trước khi trích.
- Phụ đề hay ghi FDE thành "FTE", Palantir thành "Palunteer".

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Primitive | Thành phần cơ bản dùng để lắp ghép |
| ACV | Giá trị hợp đồng trung bình mỗi năm |
| Go to market | Cách đưa sản phẩm ra thị trường |
| Bespoke | Làm riêng cho một khách |
| Dev shop | Công ty gia công phần mềm |
