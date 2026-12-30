---
title: "Tool use with the Messages API"
channel: "Claude Academy"
source: https://academy.claude.com/courses/tool-use-with-the-messages-api
length: "9 bài, khoảng 1,5 giờ"
saved: 2026-12-30
---

# Tool use with the Messages API

Ghi chú cho khoá làm công cụ chạy đúng, nhanh và rẻ. Không dạy từ số 0, cần tự viết vòng lặp công cụ một lần trước.

> Đã đọc: trang khoá, bài mô tả công cụ và bài cắt chi phí. Đọc phần đầu của các bài strict, parallel, streaming, code execution, computer use. Ví dụ app lịch là viết thêm.

## Tóm tắt

Công cụ (tool) là hàm của bạn mà Claude được *xin gọi*. Claude chỉ thấy **bản mô tả**, không thấy code bên trong. Vì vậy nó dùng sai thì xem mô tả trước, đừng vội đổi model.

```luong
📋 | Gửi mô tả công cụ | Tên, khi nào dùng, tham số
🙋 | Claude xin gọi | `tool_use`
🔧 | Code của bạn chạy | Kiểm tra quyền rồi mới chạy
📤 | Trả kết quả | `tool_result`
💬 | Claude trả lời | Hoặc xin gọi tiếp
```

## Bài 1: để Claude chọn đúng công cụ

Khoá kể công ty giả định Meridian: chỉ viết lại mô tả và gộp công cụ, cùng một model, cùng 30 câu hỏi.

```manhinh
= Số câu đúng trên 30
~ 6 công cụ, mô tả mỏng | 47 | 14
~ 3 công cụ, mô tả kỹ | 87 | 26
```

Mô tả nên có ít nhất 3–4 câu, đủ bốn ý:

1. Làm gì.
2. Khi nào dùng, **khi nào không dùng** và dùng cái nào thay.
3. Từng tham số nghĩa là gì, định dạng ra sao.
4. **Không** trả về thứ gì.

```python
{
  "name": "tim_su_kien",
  "description": "Tìm sự kiện trong lịch theo khoảng ngày. Dùng khi người dùng "
    "hỏi có lịch gì, rảnh lúc nào. Không dùng để tạo hay sửa, việc đó dùng "
    "luu_su_kien. Trả về mã, tiêu đề, giờ bắt đầu, giờ kết thúc. Không trả về "
    "nội dung ghi chú.",
  "input_schema": {
    "type": "object",
    "properties": {
      "tu_ngay": {"type": "string", "description": "YYYY-MM-DD, tính cả ngày này"},
      "den_ngay": {"type": "string", "description": "YYYY-MM-DD, tính cả ngày này"}
    },
    "required": ["tu_ngay", "den_ngay"]
  }
}
```

| Lỗi | Sửa chỗ nào |
|---|---|
| Chọn nhầm công cụ, gọi quá nhiều | Mô tả, gộp công cụ trùng việc |
| Sai kiểu, sai định dạng | Schema, thêm `input_examples` |

Mỗi lần chỉ sửa một chỗ rồi đo lại.

## Bài 2: strict, chặn dữ liệu sai kiểu

Mặc định Claude *thường* theo schema nhưng không bị ép. Có lúc nó gửi `"2"` thay vì `2`. Thêm `strict: true` thì đầu vào khớp schema, trừ khi Claude từ chối hoặc câu trả lời bị cắt giữa chừng.

> Đúng kiểu không có nghĩa là đúng ý. Ngày `2026-02-30` vẫn là chuỗi hợp lệ, code của bạn phải kiểm tra.

## Bài 3: gọi song song

```sosanh
= Ba lần tra cứu không phụ thuộc nhau
Lần lượt | Song song
19,9 giây | 10,8 giây
```

- Một câu trả lời có thể chứa **nhiều** `tool_use`. Vòng lặp phải xử lý hết.
- Gửi **mọi kết quả trong một tin**. Tách từng tin làm Claude dần ít gọi song song.
- Công cụ lỗi thì trả kết quả kèm `is_error: true`, đừng để cả vòng lặp chết.

## Bài 4–7: trải nghiệm và công cụ có sẵn

```the
🚿 | Streaming | Tên công cụ tới trước, màn hình hiện "đang xem lịch…"
🐍 | Code execution | Claude viết và chạy Python trên máy Anthropic
🌐 | Web search | Tìm web, giới hạn được trong các trang bạn tin
🖱️ | Computer use | Điều khiển app không có API qua ảnh chụp màn hình
```

Với computer use, chính chương trình của bạn bấm chuột và gõ phím. Nên chạy trong máy ảo hoặc container riêng.

## Bài 8: cắt chi phí

Mỗi lượt gửi lại **toàn bộ** hội thoại, nên việc nhiều công cụ đắt lên rất nhanh.

```sosanh
= Ví dụ trong khoá, tháng 9/2026
Vòng lặp thường | Claude viết script gọi công cụ
42 request | 3 request
Khoảng 1,12 triệu token vào | Khoảng 28 nghìn token vào
2,29 USD | 0,07 USD
```

- **Programmatic tool calling:** Claude viết một script gọi 41 công cụ, chỉ kết quả cuối quay về. Không dùng chung với `strict: true`.
- **Prompt caching:** đặt `cache_control` ở công cụ cuối cùng. Đọc từ cache rẻ bằng 1/10. Sửa một chữ trong mô tả là cache phải làm lại.

## Áp dụng tuần 7

Làm 3 công cụ cho app lịch: tìm, lưu, xoá. Viết 15 câu nói thật kèm công cụ đáng lẽ phải gọi, chấm điểm, viết lại mô tả, chấm lại.

## Cẩn thận

- Công cụ xoá, gửi tin, trả tiền phải hỏi người dùng trước. Chặn bằng code, không chặn bằng lời dặn.
- Đặt số vòng tối đa.

## Tự kiểm tra

1. Hai công cụ hay bị nhầm, bạn sửa thế nào?
2. Vì sao `strict` không thay được kiểm tra trong code?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Schema | Bản mô tả kiểu dữ liệu |
| Latency | Độ trễ, thời gian chờ |
| Server tool | Công cụ chạy bên Anthropic, bạn không phải viết code xử lý |
