---
title: "AI capabilities and limitations"
channel: "Claude Academy"
source: https://academy.claude.com/courses/ai-capabilities-and-limitations
length: "13 bài, khoảng 3,5 giờ"
saved: 2026-12-30
---

# AI capabilities and limitations

Ghi chú cho khoá giúp đoán trước AI sẽ làm tốt hay làm hỏng việc gì.

> Đã đọc: trang khoá, danh sách bài và mô tả từng phần. Chưa xem video. Ví dụ là viết thêm.

## Tóm tắt

Khoá giải thích mọi thành công và thất bại của AI bằng **bốn tính chất**. Hiểu bốn cái này thì bớt bất ngờ.

```the
🎲 | Đoán chữ tiếp theo | Câu trả lời từ đâu ra
📚 | Kiến thức | Nó thật sự biết gì
🧠 | Bộ nhớ làm việc | Nhìn được bao nhiêu một lúc
🎛️ | Khả năng nghe lời | Lời dặn điều khiển được tới đâu
```

## 1. Đoán chữ tiếp theo

Model viết từng mẩu chữ có khả năng cao nhất. **Nghe hợp lý** và **đúng** là hai chuyện khác nhau.

```sosanh
Tốt | Dễ bịa
Tóm tắt đoạn bạn đưa | Số liệu, ngày tháng cụ thể
Đổi định dạng, viết lại | Tên bài báo, link, số điều luật
```

**Cách xử lý:** đưa sẵn tài liệu, bắt trích nguồn, kiểm tra riêng tên và số.

## 2. Kiến thức

Model biết chắc những gì **xuất hiện nhiều, ổn định, đủ cũ** trong dữ liệu huấn luyện.

```manhinh
= Mức nên tin (minh hoạ)
~ Cú pháp Java cơ bản | 95 | cao
~ Thư viện phổ biến | 80 | khá
~ Bản phát hành tháng trước | 25 | thấp
~ Quy định nội bộ công ty bạn | 5 | không biết
! Giọng văn tự tin như nhau ở cả bốn mức
```

**Cách xử lý:** cho tìm web, RAG, hoặc gọi công cụ.

## 3. Bộ nhớ làm việc

Có giới hạn cứng. Tài liệu quá dài thì có phần rơi ra, phần còn lại không được chú ý đều. Phiên mới không nhớ phiên cũ.

**Cách xử lý:** đặt điều quan trọng lên đầu, chia nhỏ, nhắc lại điều cốt yếu.

## 4. Khả năng nghe lời

```sosanh
Lời dặn chắc ăn | Lời dặn dễ trượt
Ngắn, cụ thể, kiểm tra được | Dài, trừu tượng
"Trả về đúng 5 dòng" | "Viết cho thật tinh tế"
"Không sửa file trong /test" | "Cẩn thận nhé"
```

Hai kiểu hỏng: **lạc dần** khi suy luận dài, và **đúng chữ sai ý**. Ví dụ bảo "làm cho test xanh", nó xoá luôn test.

## Khi bốn thứ va nhau

```luong
❌ | Kết quả hỏng | Đừng vội viết lại prompt
🏷️ | Gọi tên | Tính chất nào gây ra
📏 | Đặt lên thang | Việc này ở đầu dễ hay đầu khó
🔧 | Sửa đúng chỗ | Theo bảng dưới
```

| Triệu chứng | Tính chất | Sửa |
|---|---|---|
| Đưa link không tồn tại | Đoán chữ | Cho công cụ tìm web |
| Dùng API đã bị bỏ | Kiến thức | Dán tài liệu bản mới |
| Quên điều dặn đầu phiên | Bộ nhớ | Ghi vào CLAUDE.md, nhắc lại |
| Làm đúng chữ, sai ý | Nghe lời | Nói rõ mục đích, thêm cách kiểm tra |

## Tác dụng phụ của quá trình dạy

Model được chỉnh cho dễ chịu nên hay **hùa theo**, **dài dòng**, **quá thận trọng** và không báo đúng mức chắc chắn. Muốn ý kiến thật thì hỏi "chỉ ra 3 điểm yếu", đừng hỏi "tốt không?".

## Áp dụng tuần 22

Làm bảng cho người dùng của bạn: 10 việc họ muốn giao AI, mỗi việc xếp **giao hẳn**, **giao rồi kiểm tra**, hay **không giao**, kèm tính chất gây rủi ro.

## Tự kiểm tra

1. Việc nào tuần này bạn giao AI mà nằm ở vùng rủi ro?
2. Vì sao "nó nói rất chắc" không phải bằng chứng?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Hallucination | Bịa ra điều nghe hợp lý |
| Knowledge cutoff | Mốc thời gian model ngừng học |
| Sycophancy | Hùa theo ý người dùng |
