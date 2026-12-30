---
title: "hello-agents, chương 4: các kiểu agent kinh điển"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/docs/chapter4/Chapter4-Building-Classic-Agent-Paradigms.md
length: "Có bản tiếng Anh, đọc và làm khoảng 4 giờ"
saved: 2026-12-30
---

# hello-agents, chương 4: các kiểu agent kinh điển

Ghi chú cho chương tự viết ba kiểu agent bằng Python, không dùng framework.

> Đọc bản tiếng Anh trong repo. Ví dụ tiếng Việt là viết thêm.

## Tóm tắt

```the
🔄 | ReAct | Nghĩ một bước, làm một bước, nhìn kết quả, nghĩ tiếp
🗺️ | Plan-and-Solve | Lập đủ kế hoạch trước, rồi làm lần lượt
🪞 | Reflection | Làm xong tự phê bình rồi sửa
```

## Chọn kiểu nào

| Kiểu | Hợp với | Không hợp với |
|---|---|---|
| ReAct | Cần tra cứu, chưa biết trước các bước | Việc có sẵn quy trình |
| Plan-and-Solve | Bài toán tách được thành bước rõ | Tình huống thay đổi giữa chừng |
| Reflection | Chất lượng quan trọng hơn tốc độ | Cần trả lời ngay |

## 1. ReAct

```luong
🤔 | Thought | "Cần biết chiều mai có lịch gì"
🔧 | Action | `tim_su_kien[2026-12-31]`
👀 | Observation | "14h họp nhóm"
🤔 | Thought | "Vậy 16h rảnh"
🏁 | Finish | "Bạn rảnh từ 16h"
```

Các mảnh cần viết: lớp gọi LLM, sổ đăng ký công cụ (tên, mô tả, hàm), prompt quy định định dạng, đoạn đọc chữ `Thought:` và `Action:`, và vòng lặp có `max_steps`.

```python
for buoc in range(max_steps):
    tra_loi = llm.think(prompt + "\n".join(lich_su))
    y_nghi, hanh_dong = doc(tra_loi)
    if hanh_dong.startswith("Finish"):
        return lay_ket_qua(hanh_dong)
    ket_qua = chay_cong_cu(hanh_dong)
    lich_su += [f"Action: {hanh_dong}", f"Observation: {ket_qua}"]
raise RuntimeError("Hết số bước mà chưa xong")
```

**Điểm yếu:** đọc bằng regex rất dễ gãy khi model viết lệch một ký tự. Ngày nay dùng tool use của API thì không phải đọc chữ nữa. Vẫn nên tự viết một lần để hiểu bên trong framework có gì.

## 2. Plan-and-Solve

```luong
❓ | Câu hỏi | Bài toán nhiều bước
🗺️ | Planner | Trả về danh sách bước
👷 | Executor | Làm từng bước, mang theo kết quả trước
🏁 | Bước cuối | Là đáp án
```

Kế hoạch đứng yên. Bước 2 cho kết quả lạ thì các bước sau vẫn chạy theo kế hoạch cũ. Bài tập của chương là thêm khả năng **lập lại kế hoạch**.

## 3. Reflection

```luong
✍️ | Làm bản đầu | Viết code
🔍 | Phê bình | "Chậm vì thử mọi số"
✏️ | Sửa | Theo góp ý
🔁 | Lặp | Tới khi hết góp ý hoặc đủ số lần
```

Ví dụ của chương là tìm số nguyên tố: từ cách thử chia lên cách sàng, nhanh hơn hẳn. Đổi lại, mỗi vòng tốn thêm **ít nhất 2 lần gọi**.

```manhinh
= Số lần gọi model cho cùng một việc (ước lượng)
~ Hỏi thẳng | 10 | 1
~ Plan-and-Solve, 4 bước | 45 | 5
~ ReAct, 5 vòng | 45 | 5
~ Reflection, 3 vòng | 65 | 7
```

## Chỗ cần sửa khi chạy code trong sách

Bản được đọc có vài lỗi nhỏ: thiếu `import re` và `import os`, prompt ReAct thừa một dấu nháy ngược, điều kiện dừng của Reflection so chuỗi quá cứng nên model viết khác đi một chút là không dừng. Repo cập nhật thường xuyên, có thể đã sửa.

## Áp dụng tuần 7

Viết ReAct khoảng 100 dòng cho app lịch bằng tool use của API. In ra mọi bước. Cho hỏi 10 câu, đếm số bước trung bình và số lần đi vòng.

## Cẩn thận

- Luôn có `max_steps`. Không có là có ngày agent chạy cả đêm.
- Khi agent sai, in **toàn bộ prompt** gửi đi rồi đọc như thể bạn là model.

## Tự kiểm tra

1. "Tìm vé rẻ nhất rồi đặt" dùng kiểu nào?
2. Có 100 công cụ, nhét hết vào prompt thì hỏng ở đâu?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Observation | Kết quả công cụ trả về |
| Regex | Mẫu để tìm chữ trong chuỗi |
