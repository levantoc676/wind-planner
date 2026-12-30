---
title: "Introduction to Model Context Protocol"
channel: "Claude Academy"
source: https://academy.claude.com/courses/introduction-to-model-context-protocol
length: "10 bài, khoảng 1 giờ"
saved: 2026-12-30
---

# Introduction to Model Context Protocol

Ghi chú cho khoá nhập môn MCP bằng Python.

> Đã đọc: danh sách bài và mục tiêu khoá. Chưa xem video. Giải thích và code là viết thêm.

> **Nên biết trước:** trang khoá có thông báo *sắp ngừng* và gợi ý học **Build an MCP server** thay thế. Ít thời gian thì đọc ghi chú này lấy khái niệm rồi học thẳng khoá kia.

## Tóm tắt

Trước MCP, mỗi app AI muốn nối GitHub đều phải tự viết công cụ GitHub. **MCP** là chuẩn chung: viết **một lần** thành MCP server, app nào hỗ trợ cũng cắm vào được. Giống USB-C.

```sosanh
Không có MCP | Có MCP
3 app × 4 dịch vụ = 12 bộ nối | 3 app + 4 server = 7 phần
Mỗi app tự viết schema | Server tự khai báo
Đổi API thì sửa khắp nơi | Sửa một server
```

## Ba vai

```luong
🖥️ | Host | App bạn dùng: Claude Code, app của bạn
🔌 | Client | Phần nối, nằm trong host
🗄️ | Server | Giữ công cụ, nói chuyện với hệ thống thật
🌐 | Dịch vụ | GitHub, database, app lịch
```

## Ba thứ server đưa ra

```the
🔧 | Tool | **Model** quyết định gọi. Ví dụ: tạo sự kiện
📄 | Resource | **App hoặc người** chọn đưa vào. Ví dụ: lịch tuần này
💬 | Prompt | **Người dùng** chọn. Ví dụ: "Tổng kết tuần"
```

Nhớ nhanh: tool là *hành động*, resource là *dữ liệu*, prompt là *câu lệnh soạn sẵn*.

## Một câu hỏi đi qua những đâu

```lotrinh
1 | Client hỏi server | "Có công cụ gì?"
2 | Client đưa danh sách cho Claude | Cùng câu hỏi của người dùng
3 | Claude chọn | `tao_su_kien` với tham số
4 | Client gửi server chạy | Server gọi API thật
5 | Kết quả quay lại | Claude viết câu trả lời
```

## Viết server bằng Python

```python
from mcp.server import MCPServer   # bản 1 của thư viện: from mcp.server.fastmcp import FastMCP
from pydantic import Field

mcp = MCPServer("lich")

@mcp.tool()
def tim_su_kien(ngay: str = Field(description="Ngày cần xem, YYYY-MM-DD")) -> str:
    """Liệt kê sự kiện trong một ngày của lịch cá nhân."""
    return goi_api(f"/api/events?date={ngay}")

@mcp.resource("lich://tuan-nay")
def tuan_nay() -> str:
    return goi_api("/api/events/week")

if __name__ == "__main__":
    mcp.run()          # mặc định chạy qua stdio
```

Nhờ decorator, bạn không phải tự viết JSON Schema.

## Thử trước khi gắn vào Claude

```bash
mcp dev lich.py
```

Trang **MCP Inspector** mở trên trình duyệt: bấm từng công cụ, xem dữ liệu ra. Sửa hết lỗi ở đây trước.

## Cẩn thận

- Server chạy kiểu stdio **không được `print` lung tung**: chữ in ra lẫn vào đường truyền và làm hỏng kết nối. Ghi log ra stderr hoặc file.
- Chỉ cài server từ nguồn tin được. Nó chạy với quyền của bạn.

## Áp dụng tuần 8

Làm xong server có đúng **một** công cụ `tim_su_kien`, thử bằng Inspector, gắn vào Claude Code và hỏi "mai mình có lịch gì".

## Tự kiểm tra

1. Lịch tuần này nên là tool hay resource? Vì sao?
2. MCP có thay tool use không?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| stdio | Trao đổi qua đường vào ra của chương trình trên cùng máy |
| Protocol | Quy ước chung để hai bên hiểu nhau |
| Inspector | Trang thử MCP server |
