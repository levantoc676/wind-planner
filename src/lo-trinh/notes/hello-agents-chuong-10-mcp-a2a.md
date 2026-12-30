---
title: "hello-agents, chương 10: giao thức MCP và A2A"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/docs/chapter10/Chapter10-Agent-Communication-Protocols.md
length: "Có bản tiếng Anh, đọc khoảng 2 giờ"
saved: 2026-12-30
---

# hello-agents, chương 10: giao thức MCP và A2A

Ghi chú cho chương so ba giao thức: MCP, A2A và ANP.

> Đọc phần lý thuyết của bản tiếng Anh trong repo. Code thực hành chỉ xem lướt.

## Tóm tắt

```the
🔌 | MCP | Agent nói chuyện với **công cụ**
🤝 | A2A | Agent nói chuyện với **agent khác**
🌍 | ANP | Agent **tìm thấy nhau** trong mạng lớn
```

| | MCP | A2A | ANP |
|---|---|---|---|
| Ai đề xuất | Anthropic | Google | Cộng đồng mở |
| Ví như | Ổ cắm | Cuộc điện thoại | Danh bạ và bưu điện |
| Độ chín | Dùng thật nhiều | Đang lớn | Còn sơ khai |
| Bạn cần lúc nào | **Ngay bây giờ** | Khi hai hệ thống agent phải phối hợp | Biết tên là đủ |

## MCP và Function Calling không thay nhau

```sosanh
Function Calling | MCP
Khả năng của **model** | Quy ước giữa **phần mềm**
Biết khi nào cần gọi, điền tham số gì | Công cụ được khai báo và nối ra sao
Như biết cách gọi điện | Như chuẩn mạng để máy nào cũng gọi được máy nào
```

Hai thứ chạy cùng nhau: MCP đưa danh sách công cụ tới, function calling để model chọn.

## MCP chọn công cụ thế nào

```luong
📋 | `list_tools()` | Hỏi server có gì
📝 | Đưa vào prompt | Tên, mô tả, tham số
🧠 | Model chọn | Dựa vào **chất lượng mô tả**
🔧 | Chạy | Qua server
💬 | Trả lời | Ghép kết quả
```

MCP không phụ thuộc đường truyền. Chương liệt kê 5 cách, thực tế nhớ ba:

| Cách | Dùng khi |
|---|---|
| Trong bộ nhớ | Viết test |
| stdio | Server chạy cùng máy |
| HTTP | Server ở nơi khác, nhiều người dùng |

## A2A: giao việc cho agent khác

Chương so với kiểu "một sếp điều phối mọi thứ": sếp chết là cả hệ thống dừng, mọi tin đi qua một chỗ nên nghẽn, thêm người phải sửa sếp.

A2A xoay quanh hai khái niệm: **Task** (việc được giao, có trạng thái) và **Artifact** (sản phẩm trả về).

```lotrinh
Tạo | Giao việc | "Viết báo cáo tháng 12"
Thương lượng | Nhận hay từ chối | Có đủ khả năng không
Đang làm | Báo tiến độ | 40%
Xong hoặc lỗi | Trả artifact | File báo cáo, hoặc lý do lỗi
```

## ANP: biết để đọc hiểu

Ba bước: tìm agent qua dịch vụ tra cứu, xác minh danh tính bằng chữ ký, rồi trao đổi theo định dạng chuẩn. Chưa có hệ sinh thái chín, không cần học sâu.

## Chọn thế nào

```luong
❓ | Nối với file, database, API? | MCP
❓ | Nhiều agent khác hệ thống phối hợp? | A2A
❓ | Hàng trăm agent chưa biết nhau? | ANP
✅ | Một agent, vài công cụ | Có khi chẳng cần giao thức nào
```

## Cẩn thận

- **Vài code mẫu A2A dùng `eval()`** để tính toán. Hàm này chạy bất cứ thứ gì người gửi viết vào. Chỉ chạy thử trên máy mình, không đưa ra mạng.
- Chọn MCP server của các hãng lớn hoặc repo chính thức, đọc quyền trước khi cài.
- Đừng dùng nhiều agent chỉ vì nghe hay.

## Áp dụng tuần 8

Vẽ sơ đồ: app lịch, MCP server, Claude Code, và một agent nhắc việc trên Telegram. Đánh dấu đường nào là MCP, đường nào chỉ là gọi API thường.

## Tự kiểm tra

1. Chatbot tra đơn hàng cần giao thức nào?
2. Vì sao mô tả công cụ quan trọng hơn code công cụ trong bước chọn?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Peer-to-peer | Ngang hàng, không qua trung tâm |
| Single point of failure | Một chỗ hỏng làm cả hệ thống dừng |
| DID | Mã danh tính không do một bên nào quản lý |
