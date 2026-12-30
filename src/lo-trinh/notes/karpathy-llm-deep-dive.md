---
title: "LLM như ChatGPT được tạo ra thế nào"
channel: "Andrej Karpathy"
source: https://www.youtube.com/watch?v=7xTGNNLPyMI
length: "3:31:24"
saved: 2026-12-30
---

# LLM như ChatGPT được tạo ra thế nào

Ghi chú từ video "Deep Dive into LLMs like ChatGPT" của Andrej Karpathy. Video không cần biết toán.

## Tóm tắt

Một LLM được tạo qua ba giai đoạn, giống cách học một cuốn sách giáo khoa. Đầu tiên đọc rất nhiều (pre-training), sau đó xem bài giải mẫu (supervised fine-tuning), cuối cùng tự làm bài tập (reinforcement learning). Hiểu ba giai đoạn này sẽ giải thích được vì sao model giỏi nhiều việc khó nhưng lại bịa thông tin hoặc đếm sai chữ. Lời khuyên của ông: coi nó là công cụ, luôn kiểm tra lại, và bạn chịu trách nhiệm cho kết quả.

## Ba giai đoạn

```text
Pre-training        đọc internet            -> base model (đoán chữ tiếp theo)
        |
Fine-tuning (SFT)   học hội thoại mẫu       -> trợ lý biết trả lời
        |
RL                  tự giải, giữ cách đúng  -> model biết suy luận
```

## Ý chính

### 1. Dữ liệu ([1:00](https://youtu.be/7xTGNNLPyMI?t=60))

- Dữ liệu lấy từ internet rồi lọc rất kỹ. Bộ FineWeb làm ví dụ còn khoảng 44 TB chữ, tương đương 15 nghìn tỷ token.

### 2. Token ([7:47](https://youtu.be/7xTGNNLPyMI?t=467))

- Model không đọc từng chữ cái mà đọc token, tức là các mẩu chữ. Mỗi token ứng với một con số.
- Thử xem câu của bạn bị cắt thế nào tại tiktokenizer.vercel.app.

### 3. Mạng nơ-ron đoán token tiếp theo ([14:27](https://youtu.be/7xTGNNLPyMI?t=867))

- Đầu vào là dãy token, đầu ra là xác suất cho token kế tiếp. Huấn luyện là chỉnh tham số để đoán ngày càng khớp dữ liệu.
- Khi chạy, model chọn token theo xác suất, nên cùng câu hỏi có thể ra câu trả lời khác nhau ([26:01](https://youtu.be/7xTGNNLPyMI?t=1561)).

### 4. Base model chưa phải trợ lý ([42:52](https://youtu.be/7xTGNNLPyMI?t=2572))

- Nó chỉ viết tiếp văn bản kiểu internet. Karpathy ví tham số của model như một file nén mất dữ liệu của internet: nhớ mang máng, không nhớ chính xác.
- Đưa vài ví dụ mẫu vào prompt thì base model cũng làm theo được. Đó là few-shot.

### 5. Dạy thành trợ lý ([1:01:06](https://youtu.be/7xTGNNLPyMI?t=3666))

- Người gán nhãn viết các hội thoại mẫu theo tài liệu hướng dẫn, model học bắt chước.
- Vì vậy câu trả lời giống như mô phỏng một người gán nhãn có chuyên môn, không phải một trí tuệ thần kỳ.

### 6. Vì sao model bịa ([1:20:32](https://youtu.be/7xTGNNLPyMI?t=4832))

- Dữ liệu mẫu toàn câu trả lời tự tin, nên gặp cái tên không có thật model vẫn trả lời tự tin.
- Cách giảm thứ nhất: dạy model nói "không biết" với những câu nó thật sự không biết.
- Cách giảm thứ hai: cho dùng công cụ như tìm kiếm web để lấy thông tin mới.

### 7. Trí nhớ mờ và trí nhớ làm việc ([1:39:38](https://youtu.be/7xTGNNLPyMI?t=5978))

- **Tham số** là thứ đọc từ lâu, nhớ mờ.
- **Context window** là thứ đang nằm trước mắt, dùng được ngay.
- Muốn tóm tắt một chương sách thì dán chương đó vào, đừng bắt model tự nhớ. Đây cũng là lý do RAG có ích.

### 8. Hỏi "bạn là model nào" không đáng tin ([1:41:46](https://youtu.be/7xTGNNLPyMI?t=6106))

- Model không tự biết mình là ai. Nó chỉ trả lời đúng khi được dạy riêng hoặc được ghi trong system prompt.

### 9. Model cần token để suy nghĩ ([1:46:56](https://youtu.be/7xTGNNLPyMI?t=6416))

- Mỗi token chỉ có một lượng tính toán giới hạn. Bắt trả lời ngay một con số thì dễ sai. Cho viết từng bước thì đúng hơn.
- Tính toán, đếm thì bảo "use code" để model viết và chạy code thay vì tính nhẩm ([1:55:38](https://youtu.be/7xTGNNLPyMI?t=6938)).

### 10. Giỏi không đều ([2:01:11](https://youtu.be/7xTGNNLPyMI?t=7271))

- Kém đánh vần vì nhìn token chứ không nhìn chữ cái. Ví dụ nổi tiếng là đếm chữ r trong "strawberry".
- Có thể giải bài khó nhưng lại nói 9.11 lớn hơn 9.9. Ông gọi đây là năng lực kiểu phô mai Thụy Sĩ: nhìn chung chắc chắn nhưng có những lỗ thủng bất ngờ.

### 11. Reinforcement learning ([2:14:42](https://youtu.be/7xTGNNLPyMI?t=8082))

- Cho model giải một bài rất nhiều lần, giữ lại các cách ra đáp án đúng rồi học từ đó.
- Từ đây model tự học cách thử lại và kiểm tra lại, điều bài báo DeepSeek-R1 mô tả công khai ([2:27:47](https://youtu.be/7xTGNNLPyMI?t=8867)).
- AlphaGo từng đi nước 37 mà gần như không người nào đi. RL có thể tìm ra cách con người chưa nghĩ tới ([2:42:07](https://youtu.be/7xTGNNLPyMI?t=9727)).

### 12. RLHF ([2:48:26](https://youtu.be/7xTGNNLPyMI?t=10106))

- Dùng cho việc không có đáp án đúng sai rõ ràng, như viết truyện cười. Người xếp hạng vài câu trả lời, một model khác học theo cách chấm đó.
- Lợi: xếp hạng dễ hơn tự viết, nên dữ liệu tốt hơn.
- Hại: model chấm điểm chỉ mô phỏng con người và có thể bị đánh lừa, nên không chạy mãi được.

### 13. Sắp tới và cách theo dõi ([3:09:39](https://youtu.be/7xTGNNLPyMI?t=11379))

- Ông dự đoán model xử lý cả âm thanh, hình ảnh, và agent làm việc dài hơn dưới sự giám sát của người.
- Muốn chạy model nhỏ trên máy mình thì thử LM Studio ([3:18:34](https://youtu.be/7xTGNNLPyMI?t=11914)).

## Áp dụng ngay khi làm app AI

| Điều đã học | Việc nên làm |
|---|---|
| Tham số chỉ nhớ mờ | Đưa tài liệu vào context, trích nguồn |
| Tính nhẩm hay sai | Để code cộng tiền, đối chiếu tổng |
| Cần token để nghĩ | Cho suy luận trước, kết quả sau cùng |
| Trả lời có ngẫu nhiên | Chạy nhiều mẫu, đo bằng eval |
| Giỏi không đều | Luôn có người kiểm tra việc quan trọng |

## Những chỗ cần cẩn thận

- Video quay đầu năm 2025. Cách model được tạo ra vẫn đúng, nhưng tên model, giá và danh sách "model tốt nhất" đã cũ.
- Vài lỗi ví dụ trong video có thể không còn xảy ra với model mới.

## Chia buổi học

1. [0:00 đến 59:23](https://youtu.be/7xTGNNLPyMI?t=0): dữ liệu, token, base model.
2. [59:23 đến 2:07:28](https://youtu.be/7xTGNNLPyMI?t=3563): trợ lý, vì sao bịa, cách suy nghĩ. Đây là phần có ích nhất cho người làm app.
3. [2:07:28 đến hết](https://youtu.be/7xTGNNLPyMI?t=7648): RL, RLHF, tổng kết.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Pre-training | Huấn luyện trên lượng lớn văn bản |
| Base model | Model chỉ biết viết tiếp văn bản |
| SFT | Dạy theo hội thoại mẫu |
| Inference | Lúc model chạy để trả lời |
| Hallucination | Model bịa thông tin |
| Reward model | Model chấm điểm thay người |
| Parameters / weights | Các con số model học được |

## Bài tập

Phần này do Claude soạn, không có trong video.

1. Hỏi một model về một người có tên bạn tự bịa, 3 lần. Ghi lại nó có bịa không.
2. Cho nó nhân hai số 6 chữ số, một lần trả lời ngay, một lần dùng code. So với máy tính.
3. Hỏi nội dung một điều luật cụ thể, rồi dán nguyên văn điều đó vào và hỏi lại.

**Kết quả cần có:** một trang ghi ba thí nghiệm, mỗi cái kèm một câu giải thích theo video.
