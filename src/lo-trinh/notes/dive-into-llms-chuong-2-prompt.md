# Dive into LLMs, chương 2: prompt và chuỗi suy luận

Lordog và nhóm ĐH Giao thông Thượng Hải · tiếng Trung

[Mở chương gốc](https://github.com/Lordog/dive-into-llms/tree/main/documents/chapter2)

Ghi chú tự viết lại bằng tiếng Việt, ví dụ đổi sang hóa đơn cho sát việc của bạn.

## Tóm tắt

Có ba cách ra đề cho model: chỉ nêu yêu cầu, kèm vài ví dụ mẫu, hoặc bảo nó làm từng bước. Chương này cho bạn thử cả ba rồi so kết quả.

## Ý chính

### 1. Zero-shot: chỉ nêu yêu cầu

Dùng khi việc phổ biến và dễ hiểu. Nhanh, ít token, nhưng định dạng trả về dễ thay đổi.

```
Lấy tên người bán và tổng tiền trong đoạn sau. Trả về JSON.
```

### 2. Few-shot: kèm ví dụ mẫu

Model bắt chước định dạng và cách xử lý trong ví dụ. Hợp với việc có quy ước riêng.

```
Đoạn: "Cty An Phát, tổng cộng 1.100.000đ"
Kết quả: {"ban": "Cty An Phát", "tong": 1100000}

Đoạn: "Cửa hàng Minh, không ghi tổng"
Kết quả: {"ban": "Cửa hàng Minh", "tong": null}

Đoạn: "<đoạn cần đọc>"
Kết quả:
```

Ví dụ thứ hai quan trọng nhất: nó dạy model trả `null` thay vì tự bịa số.

### 3. Chain of Thought: làm từng bước

Yêu cầu model chia bài toán thành các bước nhỏ trước khi chốt đáp án. Hợp với bài nhiều phép tính hoặc nhiều điều kiện.

### 4. Program of Thought: để code tính

Thay vì tự tính, model viết code, máy chạy code. Với tiền và thuế, đây là cách nên dùng.

```python
tien_hang = 1_000_000
thue = tien_hang * 10 // 100
tong = tien_hang + thue
```

### 5. Self-consistency: hỏi nhiều lần, lấy đa số

Đặt temperature lớn hơn 0, hỏi cùng một câu nhiều lần, chọn đáp án xuất hiện nhiều nhất. Chi phí tăng theo số lần hỏi, nên chỉ dùng cho câu quan trọng.

## Bài thực hành

Mất khoảng một buổi tối, làm trong tuần 2.

1. Lấy 10 đoạn hóa đơn giả, tự ghi đáp án đúng.
2. Viết 3 prompt: zero-shot, few-shot, few-shot có làm từng bước.
3. Chạy cả 10 đoạn cho mỗi prompt, đếm số câu đúng.
4. Cố tình sửa một ví dụ mẫu thành sai rồi chạy lại. Ghi điểm thay đổi thế nào.
5. Lập bảng: prompt, số câu đúng, số token. Chọn một bản và viết lý do.

## Tự kiểm tra

- **Vì sao phải có ví dụ thiếu dữ liệu?** Để model biết trả về rỗng, không bịa.
- **Khi nào không cần bảo model làm từng bước?** Khi việc đơn giản, hoặc khi dùng model suy luận vì nó đã tự làm.
- **Tính thuế nên để ai làm?** Để code làm. Model chỉ đọc số.

## Cẩn thận

- Code mẫu trong README bị dính dòng ở vài chỗ, chép nguyên có thể lỗi. Hãy mở file notebook để đối chiếu.
- Bài gốc gọi Qwen của Alibaba. Bạn dùng Claude API đã học ở mục trước là được.
- Lời giải thích từng bước nghe hợp lý chưa chắc đáp án đúng. Vẫn phải chấm bằng đáp án.

## Thuật ngữ

| Tiếng Trung | Tiếng Anh | Nghĩa |
|---|---|---|
| 提示词 | Prompt | Lời yêu cầu gửi cho model |
| 零样本 | Zero-shot | Không kèm ví dụ |
| 少样本 | Few-shot | Kèm vài ví dụ |
| 思维链 | Chain of Thought | Chuỗi suy luận từng bước |
| 自洽性 | Self-consistency | Hỏi nhiều lần, lấy đa số |
