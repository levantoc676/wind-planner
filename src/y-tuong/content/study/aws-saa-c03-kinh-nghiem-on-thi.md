**Website tổng hợp:** [aws.trongle.tech](https://aws.trongle.tech). Tác giả tự xây khi ôn thi: kiến thức đã học, phần dễ nhầm và các câu từng làm sai. Tài liệu đã rút gọn, muốn hiểu sâu thì dựa vào từ khoá mà đào thêm.

## Kỳ thi trông thế nào

```the
📝 | 65 câu | Chọn một hoặc chọn nhiều đáp án
⏱️ | 130 phút | Trung bình 2 phút một câu
🎯 | 720 / 1000 | Điểm đỗ tối thiểu
💵 | 150 USD | Chưa gồm thuế
```

Đề là tiếng Anh và câu khá dài. Khi đăng ký, xem mục hỗ trợ (accommodations) để biết người không nói tiếng Anh bản ngữ có được thêm giờ không.

### Bốn mảng kiến thức

```manhinh
= Tỉ lệ điểm theo hướng dẫn thi của AWS
~ Kiến trúc an toàn | 30 | 30%
~ Kiến trúc bền, chịu lỗi | 26 | 26%
~ Kiến trúc hiệu năng cao | 24 | 24%
~ Tối ưu chi phí | 20 | 20%
```

Bảo mật chiếm nhiều nhất. Người làm backend hay bỏ qua IAM và mạng, đó lại là chỗ mất điểm.

## Lộ trình của người đã đỗ (khoảng 5 tháng)

```lotrinh
Tháng 1–3 | Học kiến thức | Khoá của Stéphane Maarek trên Udemy, vừa xem vừa ghi chú phần quan trọng
Tháng 4–5 | Luyện đề | Khoảng 11–12 đề, xem lại thật kỹ câu sai
Ngày thi | Đỗ | Hiểu bản chất, không học thuộc đáp án
```

Quan điểm của tác giả: **chất lượng hơn số lượng**. Sau mỗi đề, tìm hiểu vì sao sai và phân tích cả các đáp án còn lại.

## Cách xem lại một câu sai

```luong
❌ | Câu sai | Đừng xem đáp án vội
🔑 | Gạch từ khoá | "ít công vận hành", "rẻ nhất", "gần thời gian thực"
🧩 | Từng đáp án | Vì sao đúng, vì sao ba cái kia sai
🗂️ | Ghi một dòng | Từ khoá nào dẫn tới dịch vụ nào
🔁 | Làm lại | Sau 3 ngày và sau 2 tuần
```

```manhinh
= Mẫu một dòng trong sổ câu sai
# Đề 3, câu 41
- Tôi chọn | SQS Standard
- Đáp án | SQS FIFO
- Từ khoá bỏ sót | "đúng thứ tự"
! Thấy "in order" và "exactly once" thì nghĩ tới FIFO
```

## Từ khoá trong đề thường dẫn tới đâu

| Trong đề thấy | Nghĩ tới trước |
|---|---|
| least operational overhead (ít công vận hành) | Dịch vụ được quản lý sẵn: Lambda, Fargate, Aurora Serverless |
| most cost-effective (rẻ nhất) | Spot, S3 lớp lạnh, trả theo dùng |
| decouple (tách rời các phần) | SQS, SNS, EventBridge |
| in order, exactly once | SQS FIFO |
| static content, global users | CloudFront đứng trước S3 |
| millisecond latency, key-value | DynamoDB |
| temporary access (quyền tạm) | IAM Role, STS, không dùng access key cố định |
| private access tới S3 | VPC Endpoint |

Đây là gợi ý để đọc nhanh, vẫn phải đọc hết đề vì một điều kiện nhỏ có thể đổi đáp án.

## Những cặp hay nhầm

```sosanh
= Security Group và Network ACL
Security Group | Network ACL
Gắn vào máy | Gắn vào subnet
Chỉ có luật cho phép | Có cả cho phép và chặn
Tự cho chiều trả lời đi qua | Phải mở cả hai chiều
```

```sosanh
= Multi-AZ và Read Replica
Multi-AZ | Read Replica
Để không chết | Để đọc nhanh
Bản dự phòng, tự chuyển khi hỏng | Bản sao để chia bớt lượt đọc
Đồng bộ | Không đồng bộ, có thể trễ
```

| Cặp | Khác nhau |
|---|---|
| SQS / SNS | SQS: một tin, một bên lấy. SNS: một tin, gửi nhiều bên |
| ALB / NLB | ALB hiểu HTTP, đường dẫn. NLB ở tầng TCP, rất nhanh, IP cố định |
| EBS / EFS / S3 | Ổ cứng của một máy / ổ chung nhiều máy / kho file qua API |
| CloudWatch / CloudTrail | Máy chạy ra sao / ai đã làm gì |

## Kế hoạch cho người đi làm, 20 tuần

| Tuần | Làm gì | Mốc |
|---|---|---|
| 1–3 | IAM, EC2, EBS, load balancer, Auto Scaling | Tự vẽ được web 3 tầng |
| 4–6 | RDS, Aurora, ElastiCache, Route 53, S3 | Biết chọn kho dữ liệu |
| 7–9 | SQS, SNS, Lambda, DynamoDB, API Gateway | Vẽ hệ thống không máy chủ |
| 10–12 | VPC, bảo mật, giám sát, dự phòng thảm hoạ | Xong khoá học |
| 13–18 | Mỗi tuần 2 đề, còn lại xem câu sai | Ổn định trên 75–80% |
| 19–20 | Làm lại sổ câu sai, 1 đề tính giờ | Đặt lịch thi |

Mốc 75–80% ở đề luyện là kinh nghiệm chung, không phải quy định của AWS.

## Thực hành mà không tốn tiền

- Bật cảnh báo ngân sách **trước** khi tạo bất cứ thứ gì.
- Phần lớn thao tác S3, SQS, Lambda thử được bằng [AWS Emulator chạy trên máy](#st-aws/aws-emulator-test-local).
- Học xong là xoá: NAT Gateway, load balancer và Elastic IP không gắn máy vẫn tính tiền.

## Ngày thi

- Lượt 1: câu nào quá 2 phút thì đánh dấu, đi tiếp. Lượt 2 quay lại.
- Không bỏ trống câu nào, trả lời sai không bị trừ điểm.
- Loại hai đáp án sai rõ trước, rồi so hai cái còn lại với từ khoá trong đề.

## Nguồn

- [aws.trongle.tech](https://aws.trongle.tech), kinh nghiệm của tác giả, lưu ngày 25/11/2026
- [Trang kỳ thi của AWS](https://aws.amazon.com/certification/certified-solutions-architect-associate/): thời gian, số câu, giá
- [Hướng dẫn thi SAA-C03](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html): điểm đỗ và các mảng kiến thức
- Khoá của Stéphane Maarek trên Udemy: lúc lưu không kèm link

Bảng từ khoá, các cặp dễ nhầm và kế hoạch 20 tuần là phần viết thêm. Kiểm tra lại giá và cấu trúc đề trước khi đăng ký.
