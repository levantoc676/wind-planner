---
title: "hello-agents, chương 12: đánh giá agent"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/docs/chapter12/Chapter12-Agent-Performance-Evaluation.md
length: "Có bản tiếng Anh, đọc khoảng 3 giờ"
saved: 2026-12-30
---

# hello-agents, chương 12: đánh giá agent

Ghi chú cho chương đánh giá agent: chấm gọi công cụ, chấm việc tổng hợp, chấm bằng model.

> Đọc phần chữ của bản tiếng Anh trong repo. Không chạy bộ đo. Phần áp dụng là viết thêm.

## Tóm tắt

Chấm agent khó hơn test phần mềm vì ba lẽ: **nhiều đáp án đúng**, **mỗi việc một tiêu chí**, **chạy tốn tiền**. Chương đưa ra ba kiểu chấm cho ba tình huống.

```the
🔧 | BFCL | Gọi công cụ có đúng không
🌍 | GAIA | Làm việc nhiều bước có ra đáp án không
📝 | Judge, Win rate, người | Nội dung viết ra có tốt không
```

## 1. BFCL: chấm lần gọi công cụ

Hơn 1.100 câu, bốn nhóm khó dần:

| Nhóm | Tình huống |
|---|---|
| Simple | Một hàm, gọi một lần |
| Multiple | Nhiều hàm, chọn đúng một |
| Parallel | Phải gọi nhiều hàm cùng lúc |
| Irrelevance | **Không hàm nào hợp**, đúng ra không được gọi |

Chấm bằng cách so **cấu trúc** chứ không so chữ:

```sosanh
= Đều tính là đúng
Model gọi | Đáp án
`dat(gio=14, phong="A")` | `dat(phong="A", gio=14)`
`cong(2+3)` | `cong(5)`
```

Tên hàm phải đúng y hệt, thứ tự tham số không quan trọng.

## 2. GAIA: chấm việc thật

466 câu hỏi đời thực, ba mức khó. Phải đọc file, tìm web, suy luận nhiều bước. Đáp án ngắn nên so được sau khi **chuẩn hoá**: bỏ dấu phẩy và đơn vị ở số, bỏ hoa thường và mạo từ ở chữ.

```manhinh
= Đọc kết quả theo mức (ví dụ)
~ Mức 1 | 90 | 90%
~ Mức 2 | 60 | 60%
~ Mức 3 | 30 | 30%
! Tụt mạnh từ mức 1 sang 2: agent yếu ở nối nhiều bước, không phải yếu kiến thức
```

Hai số nên học theo: **độ tụt giữa các mức** và **số bước trung bình** cho câu làm đúng.

## 3. Chấm nội dung không có đáp án

| Cách | Làm | Đọc kết quả |
|---|---|---|
| **LLM Judge** | Model chấm 1–5 theo 4 tiêu chí | Từ 3,5 là đạt, từ 4,5 là xuất sắc |
| **Win rate** | Đặt hai bài cạnh nhau, hỏi bài nào hơn | Khoảng 50% nghĩa là ngang hàng thật |
| **Người chấm** | Duyệt, từ chối, cần sửa | Chuẩn nhất, đắt nhất |

Model làm giám khảo có tật: thích bài **dài**, thích bài **đứng trước**, thích giọng giống mình. Cách bớt: đảo thứ tự hai bài, chấm hai lần, và cho người chấm lại một mẫu nhỏ để so.

## Áp dụng: đo agent lịch

```luong
📝 | 30 câu | 20 thường, 5 mơ hồ, 5 không được làm
🔧 | Chấm công cụ | Đúng tên, đúng tham số
🏁 | Chấm kết quả | Lịch cuối cùng có đúng không
👣 | Chấm đường đi | Bao nhiêu bước, có đi vòng không
```

| Chỉ số | Mục tiêu tự đặt |
|---|---|
| Gọi đúng công cụ | ≥ 90% |
| Kết quả đúng | ≥ 85% |
| Từ chối đúng câu không được làm | **100%** |
| Số bước trung bình | ≤ 4 |
| Chi phí mỗi câu | Ghi lại, theo dõi |

## Đánh giá theo ba tầng

```lotrinh
Mỗi lần sửa | 10 câu, vài phút | Chỉ chấm bằng code
Trước khi phát hành | Đủ 30 câu | Code và LLM judge
Mỗi quý, đổi model | Bộ lớn | Thêm người chấm
```

## Cẩn thận

- Điểm cao ở bộ đo công khai không có nghĩa là tốt cho việc của bạn.
- GAIA cần xin quyền truy cập trên Hugging Face và token.
- Tác giả lưu ý gói `bfcl-eval` dễ xung đột phiên bản numpy, nên cài ở môi trường riêng.

## Tự kiểm tra

1. Vì sao cần câu mà đáp án đúng là *không gọi gì*?
2. Win rate 80% là tin tốt hay đáng nghi?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Benchmark | Bộ đề chung để so các hệ thống |
| AST | Cây cấu trúc của một câu lệnh |
| Normalize | Đưa về cùng dạng trước khi so |
