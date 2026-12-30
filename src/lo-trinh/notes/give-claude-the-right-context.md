---
title: "Give Claude the right context"
channel: "Claude Academy"
source: https://academy.claude.com/courses/give-claude-the-right-context
length: "11 bài, khoảng 2 giờ, dạng đọc"
saved: 2026-12-30
---

# Give Claude the right context

Ghi chú cho khoá đưa đúng thông tin vào Claude, không thừa và không thiếu.

> Đã đọc: trang khoá, bài cache hội thoại, bài compaction, và phần đầu các bài file, đếm token, memory tool. Ví dụ là viết thêm.

## Tóm tắt

```lotrinh
Bài 1–2 | Đưa file vào | Ảnh, PDF, tải lên một lần dùng nhiều lần
Bài 3–4 | Có nguồn | Trích dẫn, chỉ gửi tài liệu liên quan
Bài 5–8 | Tiết kiệm | Đếm token, cache, gửi theo lô
Bài 9–11 | Agent chạy dài | Cắt token, nén, ghi nhớ
```

## Bài 1–2: file

- Đặt **ảnh hoặc PDF trước**, câu hỏi sau. Claude thường trả lời tốt hơn.
- PDF được đọc cả chữ lẫn ảnh từng trang, nên không phải tách biểu đồ ra.
- File dùng nhiều lần thì tải lên bằng Files API và gửi mã, thay vì gửi cả file mỗi lượt.

## Bài 3–4: trả lời có nguồn

```luong
📚 | Kho tài liệu | Hàng nghìn trang
🔎 | Tìm | Lấy vài đoạn khớp
📎 | Gửi dạng search result | Kèm tên nguồn
💬 | Câu trả lời | Mỗi ý trỏ về đoạn gốc
```

## Bài 5: đếm trước khi gửi

`count_tokens()` cho biết request nặng bao nhiêu **trước** khi trả tiền. Hợp với app cho người dùng tải file: người gửi 2 trang, người gửi 500 trang. Đặt trần, quá thì báo hoặc chia nhỏ.

## Bài 6–7: prompt caching

API đọc lại từ đầu mỗi lượt. Cache nhớ **phần đầu giống hệt** để lượt sau đọc rẻ hơn.

```sosanh
= Thứ tự trong prompt
Sai: phần đổi đứng trước | Đúng: phần đổi đứng sau
"Bây giờ là 14:02…" + tài liệu dài | Tài liệu dài + "Bây giờ là 14:02…"
Lượt nào cũng khác, cache vô dụng | Tài liệu được đọc từ cache
```

Số liệu trong khoá cho một hội thoại 3 lượt:

| Lượt | Đọc từ cache | Ghi mới | Không cache |
|---|---|---|---|
| 1 | 0 | 14.050 | 4 |
| 2 | 14.050 | 680 | 4 |
| 3 | 14.730 | 300 | 4 |

```python
r = client.messages.create(
    model="claude-opus-5-6", max_tokens=800,
    cache_control={"type": "ephemeral"},   # đặt ở mọi request
    system=HUONG_DAN, messages=lich_su,
)
print(r.usage.cache_read_input_tokens)     # lớn hơn 0 là cache chạy
```

**Cache bằng 0 thì kiểm tra:** có sửa tin cũ không, có quá 5 phút không, prompt có ngắn hơn mức tối thiểu không, có thêm từ 20 khối nội dung trở lên trong một lượt không. Cache 1 giờ ghi đắt gấp đôi, chỉ đáng khi có ít nhất hai lần đọc lại.

## Bài 8: gửi theo lô

Việc không gấp (chấm 500 hoá đơn qua đêm) thì gom vào Message Batches. Mỗi yêu cầu có `custom_id` để ghép kết quả, vì kết quả có thể về không theo thứ tự.

## Bài 9–11: agent chạy dài

```the
✂️ | Cắt token | Chỉ nạp công cụ cần, xoá kết quả cũ, cho Claude viết script gọi công cụ
🗜️ | Compaction | Thay tin cũ bằng bản tóm tắt
📓 | Memory tool | Ghi điều quan trọng ra file, nén xong vẫn còn
```

```luong
📏 | Đo sau mỗi lượt | Cộng cả token đọc từ cache
🚨 | Gần đầy | Đừng đợi API báo lỗi
🗜️ | Xin tóm tắt | Claude phải đọc được cả hội thoại
🔄 | Thay lịch sử | Tóm tắt + việc tiếp theo
📎 | Gửi lại file | PDF cũ không còn trong bản tóm tắt
```

Compaction phía server đang là bản thử nghiệm, tên header có thể đổi.

## Áp dụng tuần 12–13

1. Bật cache cho trợ lý tài liệu, ghi chi phí 10 lượt trước và sau.
2. Chuyển một câu dặn quan trọng sang memory tool, nén hội thoại, hỏi lại xem còn nhớ không.

## Cẩn thận

- Memory tool ghi file: phải kiểm tra đường dẫn nằm trong đúng thư mục, tránh ghi ra ngoài.
- Có cache thì `input_tokens` chỉ là phần **không** cache. Cộng đủ ba số mới ra tổng.

## Tự kiểm tra

1. Vì sao để ngày giờ ở đầu prompt làm hỏng cache?
2. Nén xong, agent quên file PDF. Sửa ở đâu?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Compaction | Nén hội thoại thành bản tóm tắt |
| Batch | Gửi nhiều yêu cầu một lần, nhận kết quả sau |
| Citation | Trích dẫn trỏ về nguồn |
