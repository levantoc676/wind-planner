---
title: "ai-agents-from-zero: bộ câu hỏi phỏng vấn"
channel: "didilili (GitHub)"
source: https://github.com/didilili/ai-agents-from-zero/blob/main/translations/en/AI%E6%99%BA%E8%83%BD%E4%BD%93%E4%B8%8E%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%94%E7%94%A8%E5%BC%80%E5%8F%91%E9%9D%A2%E8%AF%95%E9%A2%98%E5%BA%93.md
length: "Hơn 80 câu có đáp án, bản dịch tiếng Anh"
saved: 2026-12-30
---

# ai-agents-from-zero: bộ câu hỏi phỏng vấn

Ghi chú chọn lọc từ bộ câu hỏi có đáp án, nghiêng về làm ứng dụng thật.

> Đọc danh sách câu và kỹ khoảng 10 đáp án trong bản tiếng Anh. Diễn đạt lại bằng tiếng Việt.

## Vì sao nên dùng bộ này

Mỗi câu có đáp án, độ khó, **mức hay gặp** và câu hỏi nối tiếp. Lọc câu có nhãn `必刷` (phải học) và `高频` (hay gặp) để học trước.

| Phần | Chủ đề | Ưu tiên |
|---|---|---|
| 1–2 | Căn bản, prompt, chống chèn lệnh | Cao |
| 3–4 | RAG và tìm kiếm | **Rất cao** |
| 5–6 | Tool, agent, LangGraph | **Rất cao** |
| 7 | Bộ nhớ, MCP, nhiều agent | Cao |
| 8 | Coze, Dify | Thấp, ít dùng ở Việt Nam |
| 9 | An toàn, đánh giá, chi phí | **Rất cao** |
| 10 | Thiết kế hệ thống | Cao, để cuối |
| 11 | Kể dự án | **Bắt buộc** |

## Kể dự án: câu quyết định

```luong
💼 | Vấn đề | Trước đó ai khổ, khổ thế nào
🏗️ | Cách làm | Một câu, chưa kể công nghệ
🙋 | Phần tôi làm | Tách khỏi phần của nhóm
🧗 | Chỗ khó | Một ca hỏng thật và cách sửa
📊 | Kết quả | Con số, và cách đo
```

```sosanh
Người nghe chán | Người nghe hỏi tiếp
"Em dùng LangGraph, Redis, Qdrant…" | "Kế toán mất 2 giờ một ngày gõ hoá đơn"
"Hệ thống chạy tốt" | "18 trên 20 hoá đơn đúng, 2 cái sai do ảnh mờ"
```

## Sáu câu nên trả lời trôi chảy

### 1. RAG trả lời kém, bạn dò thế nào?

Chia ba đoạn: **trước khi tìm** (câu hỏi rõ chưa), **lúc tìm** (cắt đoạn, embedding, số đoạn, bộ lọc), **sau khi tìm** (context quá dài, prompt không cho phép nói "không biết"). Với tài liệu công ty, xem thêm phiên bản tài liệu và quyền có lọc nhầm không.

### 2. Hybrid, rerank, viết lại câu hỏi khác nhau ở đâu?

```the
✏️ | Viết lại câu hỏi | Người hỏi khác cách tài liệu viết
🔀 | Hybrid | Tìm theo nghĩa bỏ sót mã lỗi, tên riêng
🏅 | Rerank | Đã lấy đúng nhưng xếp sai thứ tự
```

### 3. "Ảo giác công cụ" là gì?

Model gọi công cụ không tồn tại, điền tham số vô lý, hoặc ghi khi chỉ nên đọc. Chặn bằng: danh sách tên cho phép, kiểm tra schema lúc chạy, ít công cụ mỗi tình huống, xác nhận việc nguy hiểm, giới hạn số lần thử.

### 4. Khi nào agent được coi là xong?

Bốn lớp: mục tiêu đã đạt, công cụ chính chạy thành công, trạng thái đã kết thúc (xong, lỗi, cần người), và chốt an toàn (số bước, thời gian, lặp mà không tiến triển). Đừng chỉ tin câu "tôi đã xong" của model.

### 5. MCP khác function calling thế nào?

Function calling là cách **model** nói muốn gọi gì. MCP là cách **ứng dụng** nối với công cụ theo chuẩn chung. Dùng cùng nhau.

### 6. Đánh giá agent ra sao?

Đánh giá **đường đi** (đúng công cụ, có đi vòng không) và **kết quả** (xong việc chưa). Lúc chạy thật theo dõi tỉ lệ chuyển người, tỉ lệ thử lại, độ trễ. Quan trọng nhất là vòng: gom ca hỏng → sửa → thêm vào bộ test.

## AI Engineer khác vị trí nghiên cứu thuật toán

```sosanh
AI Engineer ứng dụng | Nghiên cứu thuật toán
Đưa model vào hệ thống, ổn định, an toàn, rẻ | Làm chính model giỏi hơn
RAG, agent, tích hợp, theo dõi | Huấn luyện, dữ liệu, thí nghiệm
Kinh nghiệm backend là lợi thế lớn | Cần toán và nghiên cứu nhiều hơn
```

Bạn đi từ Java backend nên nhấn vào: thiết kế API, giao dịch, log, chịu tải, bảo mật. Nhiều ứng viên AI thiếu đúng phần đó.

## Kế hoạch 7 ngày

```lotrinh
Ngày 1 | Kể dự án | Viết và quay video
Ngày 2–3 | RAG | Phần 3, 4
Ngày 4 | Tool, agent | Phần 5, 6
Ngày 5 | An toàn, đánh giá, chi phí | Phần 9
Ngày 6 | Thiết kế hệ thống | 2 đề, vẽ ra giấy
Ngày 7 | Phỏng vấn giả | 45 phút không dừng
```

## Cẩn thận

- Đáp án mẫu nghe giống nhau. Thay ví dụ trong đó bằng dự án của bạn.
- Không biết thì nói cách bạn sẽ tìm ra. Đừng đoán bừa.

## Tự kiểm tra

1. Kể dự án trong 3 phút mà không nhắc tên công nghệ ở phút đầu.
2. Nêu một ca hỏng thật trong tool của bạn.
