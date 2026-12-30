---
title: "ai-agents-from-zero, bài 17: gọi tool"
channel: "didilili (GitHub)"
source: https://github.com/didilili/ai-agents-from-zero/blob/main/translations/en/17-Tools%E5%B7%A5%E5%85%B7%E8%B0%83%E7%94%A8.md
length: "Bản dịch tiếng Anh, đọc khoảng 40 phút"
saved: 2026-12-30
---

# ai-agents-from-zero, bài 17: gọi tool

Ghi chú cho bài gọi công cụ bằng LangChain, có so với cách gọi thẳng API.

> Đọc bản tiếng Anh trong repo, bỏ qua code nhúng.

## Tóm tắt

Model **quyết định** gọi gì với tham số nào. Chương trình **thực thi**. Mọi kiểm soát (quyền, kiểm tra, ghi log) nằm ở phía bạn.

```luong
❓ | Người dùng | "Hà Nội trời thế nào?"
🧠 | Model | Trả về `tool_calls`
🔧 | Code của bạn | Gọi API thời tiết
📥 | ToolMessage | Đưa kết quả lại
💬 | Model | Viết câu trả lời
```

## Khai báo công cụ

```python
from langchain_core.tools import tool
from pydantic import BaseModel, Field

class ThoiTiet(BaseModel):
    thanh_pho: str = Field(description="Tên tiếng Anh, ví dụ Hanoi")

@tool(args_schema=ThoiTiet)
def xem_thoi_tiet(thanh_pho: str) -> str:
    """Xem thời tiết hiện tại của một thành phố.
    Không dùng cho dự báo ngày mai."""
    ...

model_co_tool = model.bind_tools([xem_thoi_tiet])
```

`bind_tools` **không chạy** công cụ. Nó chỉ báo cho model biết có công cụ này.

```sosanh
Gọi thẳng Messages API | LangChain
Tự viết JSON Schema | Lấy từ kiểu dữ liệu và docstring
Tự viết vòng lặp | Có agent dựng sẵn
Thấy rõ mọi thứ gửi đi | Bị che bớt, khó dò lỗi hơn
Gắn với một nhà cung cấp | Đổi model dễ hơn
```

## Ba thứ hay lẫn

| Tên | Là gì |
|---|---|
| `AIMessage.tool_calls` | **Yêu cầu** của model |
| Kết quả hàm | Dữ liệu thật sau khi chạy |
| `ToolMessage` | **Biên lai** gửi lại, có `tool_call_id` để khớp với yêu cầu |

## Vì sao dùng Pydantic

Giống DTO và `@Valid` trong Spring: kiểu rõ, sai thì báo ngay, đọc như tài liệu.

## Nguyên tắc cho dự án thật

```the
1️⃣ | Một việc | Mỗi công cụ làm một chuyện rõ ràng
📦 | Đầu ra ổn định | Đừng lúc trả chuỗi, lúc trả object
🔂 | Gọi lại không sao | Tách việc đọc và việc ghi
⏱️ | Có giới hạn | Timeout, số lần thử, tần suất
🔐 | Phân quyền | Xoá, trả tiền, gửi tin phải xác nhận
📝 | Ghi log | Tham số, thời gian, lỗi
```

Cách chia lớp quen với dân Java:

```luong
🎛️ | tools | Vỏ mỏng cho model nhìn
⚙️ | service | Nghiệp vụ thật
🔌 | client | Gọi hệ thống ngoài
```

Nhờ vậy đổi model hay đổi framework không phải sửa nghiệp vụ.

## Khi nào không cần công cụ

Hỏi khái niệm, tóm tắt đoạn văn đã có, viết lại câu. Chỉ thêm công cụ khi cần **dữ liệu mới**, **hệ thống ngoài**, **tính chính xác** hoặc **hành động thật**.

## Áp dụng tuần 7

Viết cùng một công cụ `tim_su_kien` hai lần: gọi thẳng API và bằng LangChain. So số dòng code, và so xem khi lỗi thì bên nào dễ tìm hơn.

## Tự kiểm tra

1. `bind_tools` có chạy hàm không?
2. Thiếu `tool_call_id` khi model gọi 2 công cụ thì sao?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Decorator | Dòng `@…` trên hàm, giống annotation trong Java |
| Docstring | Đoạn mô tả ngay dưới tên hàm |
| Idempotent | Gọi nhiều lần kết quả vẫn như gọi một lần |
