---
title: "Introduction to evals"
channel: "Claude Academy"
source: https://academy.claude.com/courses/introduction-to-evals
length: "4 bài, khoảng 1 giờ"
saved: 2026-12-30
---

# Introduction to evals

Ghi chú cho khoá ngắn về eval: dùng số liệu để chọn model và sửa prompt.

> Đã đọc: trang khoá, danh sách bài và mục tiêu. Chưa xem video và ví dụ Meridian bên trong. Ví dụ hoá đơn là viết thêm.

## Tóm tắt

**Eval** là bài kiểm tra trên *dữ liệu của bạn*, cho ra một con số để quyết định. Không có nó, mỗi lần sửa prompt là một lần đoán.

```sosanh
Không có eval | Có eval
"Hình như tốt hơn" | "Từ 14/20 lên 18/20"
Đổi model vì nghe khen | Đổi vì rẻ hơn mà vẫn đạt
Khách báo mới biết hỏng | CI báo trước khi lên
```

## Bài 1: chọn model

1. Hỏi: **một câu sai gây hại bao nhiêu?** Từ đó đặt mức đúng tối thiểu.
2. Trong các model đạt mức đó, chọn cái **rẻ nhất**.
3. Tính giá theo **việc làm xong**, không theo lần gọi. Model rẻ mà phải thử lại 3 lần thì chưa chắc rẻ.

```manhinh
= Ví dụ: mức cần đạt 90% (số giả)
~ Model nhỏ | 82 | 82%, loại
~ Model vừa | 93 | 93%, chọn
~ Model lớn | 96 | 96%, đắt hơn nhiều lần
```

## Bài 2: eval nhỏ nhất dùng được

```luong
📂 | Dữ liệu thật | 20 trường hợp, có cả ca khó
✅ | Đáp án | Người ghi tay
🏃 | Chạy | Cùng prompt, cùng model
📊 | Chấm | Ra một con số
```

| Kiểu kết quả | Chấm bằng |
|---|---|
| Số hoá đơn, ngày, tổng tiền | **Code**: so bằng nhau |
| Phân loại | **Code** |
| Tóm tắt, thư trả lời | **Model khác** theo bảng tiêu chí |

```python
dung = 0
for ca in bo_test:
    kq = trich(ca["anh"])
    khop = kq["so"] == ca["so"] and kq["tong"] == ca["tong"]
    dung += khop
    if not khop: print("SAI", ca["id"], kq)
print(f"{dung}/{len(bo_test)}")
```

Danh sách **SAI** quý hơn con số cuối.

## Bài 3: sửa prompt trước, nâng model sau

```luong
❌ | Đọc từng ca sai | Đừng nhìn mỗi điểm
🗂️ | Gom nhóm | "Sai ngày", "thiếu thuế"
✏️ | Sửa prompt | Cho nhóm lớn nhất
🔁 | Chấm lại | Cả bộ, xem có hỏng ca cũ
💰 | Vẫn chưa đạt | Lúc này mới thử model lớn hơn
```

## Bài 4: sau khi đưa lên

```the
🚦 | Trong CI | Mỗi pull request chạy bộ nhỏ, điểm thấp thì chặn merge
🌙 | Theo lô | Bộ đầy đủ chạy qua Batch API lúc không ai chờ
📉 | Chống trôi | Mỗi đêm chấm một mẫu từ câu hỏi thật
```

**Trôi (drift):** prompt không đổi nhưng người dùng gửi thứ khác trước, điểm tụt dần mà không ai hay.

## Phạm vi khoá

Chỉ cho prompt gọi **một lần**. Không dạy đánh giá agent nhiều bước, phần đó xem ghi chú hello-agents chương 12.

## Áp dụng tuần 13 và 18

Làm 20 ca cho tool đọc hoá đơn hoặc trợ lý tài liệu. Ghi bảng: ngày, prompt bản mấy, model, điểm, giá. Bảng này là minh chứng rất tốt.

## Cẩn thận

- 20 ca mà lệch 1 ca là 5%. Chênh nhỏ có thể chỉ là may rủi.
- Đừng để đáp án lọt vào ví dụ mẫu trong prompt.
- Dữ liệu khách thật phải che tên, số tài khoản trước khi đưa vào bộ test.

## Tự kiểm tra

1. Tóm tắt email chấm bằng code được không?
2. Điểm tăng nhưng 2 ca cũ hỏng, có nhận bản mới không?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Smoke eval | Bộ test nhỏ, chạy nhanh |
| Rubric | Bảng tiêu chí chấm |
| LLM judge | Dùng model chấm bài của model |
