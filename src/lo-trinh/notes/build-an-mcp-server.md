---
title: "Build an MCP server"
channel: "Claude Academy"
source: https://academy.claude.com/courses/build-an-mcp-server
length: "13 bài, khoảng 2,5 giờ"
saved: 2026-12-30
---

# Build an MCP server

Ghi chú cho khoá làm MCP server từ đầu tới lúc người khác dùng được.

> Đã đọc: trang khoá, bài chọn cách nối, bài đăng nhập, và phần đầu các bài tool, resource, prompt, HTTP. Ví dụ app lịch là viết thêm.

## Tóm tắt

Khoá theo chân một công ty giả định làm server đặt phòng họp. Bài học lớn nhất: **thiết kế công cụ theo việc người ta nhờ, không theo API đang có**.

```lotrinh
Bài 1–4 | Server đầu tiên | Có cần MCP không, viết, thử, gắn vào Claude Code
Bài 5–6 | Viết chữ cho Claude đọc | Mô tả và thông báo lỗi
Bài 7–9 | Resource và prompt | Thứ người dùng tự chọn
Bài 10–13 | Cho người khác dùng | URL, đăng nhập, giữ trạng thái, việc chạy lâu
```

## Bài 1: có cần MCP không?

| Ai dùng | Chọn |
|---|---|
| Người dùng app Claude trên web, điện thoại | **MCP server có URL** |
| Chỉ lập trình viên dùng Claude Code, đã có sẵn lệnh CLI | **CLI** |
| Chỉ một app của bạn gọi Claude API | **Gọi API trực tiếp** |
| Nhiều kiểu cùng lúc | MCP server có URL |

## Bài 2: một việc, một công cụ

```sosanh
= Người dùng nói: "Tìm phòng cho 6 người lúc 14h rồi đặt"
Bê nguyên API | Theo việc cần làm
`get_rooms`, `get_room_detail`, `get_bookings`, `check_conflict`, `post_booking` | `find_available_rooms`, `book_room`
Claude phải gọi 5 lần, dễ sót | 2 lần
Trả về mọi trường | Chỉ trả tên phòng, sức chứa, giờ trống
```

- **Tách đọc và ghi.** Người dùng cho tìm thoải mái mà vẫn được hỏi trước khi đặt.
- Trả về ít trường thôi, vì mọi thứ đều chiếm bộ nhớ của Claude.

## Bài 5–6: mô tả và lỗi

Thông báo lỗi là **chỉ dẫn cho bước tiếp theo**.

```sosanh
Lỗi vô ích | Lỗi giúp Claude tự sửa
"400 Bad Request" | "Ngày phải dạng YYYY-MM-DD, nhận được 31/12"
"Conflict" | "Phòng A đã có người 14h–15h. Gọi find_available_rooms để tìm phòng khác"
```

## Bài 7–9: tool, resource hay prompt

```luong
❓ | Ai quyết định dùng? | Bắt đầu từ câu này
🧠 | Claude | → tool
📎 | Người, muốn đính kèm dữ liệu | → resource, gõ `@`
💬 | Người, hay gửi lại một câu | → prompt
```

## Bài 10–11: đưa lên mạng

App Claude nối tới server **từ máy của Anthropic**, không phải từ máy bạn. Nên cần URL HTTPS công khai, server trong mạng nội bộ sẽ không nối được.

| Đăng nhập | Biết là ai? | Dùng khi |
|---|---|---|
| Không có | Không | Chỉ đọc dữ liệu công khai, chạy rẻ |
| API key | Không, cả nhóm chung một key | Chỉ cần chặn người ngoài |
| OAuth | **Có** | Công cụ hành động thay từng người |

Chọn trước khi cho người khác thêm URL, vì đổi sau phải gỡ ra và thêm lại.

## Bài 12–13: hai chuyện hay gặp

- **Chuyển dữ liệu giữa hai công cụ:** trả về một *mã* (handle) để lần gọi sau đưa lại, đừng bắt Claude chép cả khối dữ liệu.
- **Việc chạy lâu:** báo tiến độ đều, nếu không phía gọi tưởng đã treo và ngắt.

## Áp dụng: MCP cho app lịch

```manhinh
= Thiết kế đề xuất
# Tool đọc
- tim_su_kien | theo khoảng ngày
- tim_gio_trong | theo thời lượng
# Tool ghi, cần xác nhận
- luu_su_kien | tạo hoặc sửa
- xoa_su_kien | theo mã
# Resource
- lich://tuan-nay
# Prompt
- Tổng kết tuần
```

API Spring Boot giữ nguyên, server MCP chỉ là lớp mỏng gọi vào.

## Cẩn thận

- URL không có đăng nhập là ai biết cũng gọi được.
- Token OAuth chỉ cho biết *là ai*. *Được làm gì* thì server của bạn phải tự kiểm tra.

## Tự kiểm tra

1. App lịch chỉ mình bạn dùng trong Claude Code thì cần HTTP không?
2. Viết lại lỗi "Event not found" cho hữu ích.

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Streamable HTTP | Cách MCP chạy qua mạng |
| OAuth | Chuẩn đăng nhập bằng tài khoản có sẵn |
| Handle | Mã ngắn trỏ tới dữ liệu server đang giữ |
