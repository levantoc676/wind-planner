---
title: "Xây agent với MCP"
channel: "AI Engineer (Mahesh Murag, Anthropic)"
source: https://www.youtube.com/watch?v=kQmXtrmQ5Zg
length: "1:44:11"
published: 2025-03-01
saved: 2026-12-30
---

# Xây agent với MCP

Ghi chú từ workshop "Building Agents with Model Context Protocol".

## Tóm tắt

MCP là chuẩn chung để ứng dụng AI nối với công cụ và dữ liệu. Viết server một lần, ứng dụng nào hỗ trợ MCP cũng dùng được. Điểm quan trọng nhất của workshop là phân biệt **ai điều khiển cái gì**: model, ứng dụng hay người dùng.

## Ý chính

### 1. Vì sao cần chuẩn chung ([1:07](https://youtu.be/kQmXtrmQ5Zg?t=67))

- Model chỉ tốt khi có đủ ngữ cảnh. Trước đây mỗi nhóm tự viết một kiểu kết nối riêng.
- Anh so sánh với API giữa web và backend. Trong công ty lớn, nó giống microservice: một nhóm lo server dữ liệu, các nhóm khác chỉ việc dùng ([7:33](https://youtu.be/kQmXtrmQ5Zg?t=453)).

### 2. Ba phần của MCP ([9:39](https://youtu.be/kQmXtrmQ5Zg?t=579))

| Phần | Ai điều khiển | Ví dụ |
|---|---|---|
| Tool | Model tự quyết khi nào gọi | Tạo sự kiện, tìm kiếm |
| Resource | Ứng dụng quyết khi nào nạp | File, danh sách việc |
| Prompt | Người dùng chọn | Mẫu "tóm tắt pull request" |

- Tool làm được nhiều việc, nhưng resource và prompt cho ứng dụng cách tương tác tốt hơn việc nhồi tất cả vào tool ([20:30](https://youtu.be/kQmXtrmQ5Zg?t=1230)).

### 3. MCP và framework agent ([17:12](https://youtu.be/kQmXtrmQ5Zg?t=1032))

- Không thay thế nhau. LangGraph lo vòng lặp và luồng xử lý, MCP lo phần kết nối công cụ và dữ liệu.

### 4. Agent là LLM có thêm khả năng ([26:53](https://youtu.be/kQmXtrmQ5Zg?t=1613))

- Agent gồm LLM, công cụ và bộ nhớ, chạy trong vòng lặp. MCP là lớp dưới cùng cung cấp công cụ và dữ liệu.
- Demo ([30:02](https://youtu.be/kQmXtrmQ5Zg?t=1802)): một agent điều phối ba agent con, gồm tìm kiếm, kiểm chứng và viết báo cáo. Người viết chỉ tập trung vào nhiệm vụ của từng agent.

### 5. Chia trách nhiệm ([44:05](https://youtu.be/kQmXtrmQ5Zg?t=2645))

- Server ở gần hệ thống đích nhất, nên việc như thử lại khi lỗi hoặc xác thực nên nằm ở server.
- Nhiều công cụ quá thì gom nhóm và chỉ đưa ra nhóm cần dùng ([47:16](https://youtu.be/kQmXtrmQ5Zg?t=2836)).

### 6. Khả năng nâng cao ([53:30](https://youtu.be/kQmXtrmQ5Zg?t=3210))

- **Sampling:** server nhờ LLM của phía client xử lý giúp. Client vẫn giữ quyền về chi phí và riêng tư.
- **Kết hợp:** một chương trình vừa là client vừa là server, nên agent có thể gọi agent ([56:40](https://youtu.be/kQmXtrmQ5Zg?t=3400)).

### 7. Chạy từ xa và tìm server ([1:14:00](https://youtu.be/kQmXtrmQ5Zg?t=4440))

- Đăng nhập kiểu OAuth cho server từ xa, và một registry để tìm server đáng tin ([1:22:32](https://youtu.be/kQmXtrmQ5Zg?t=4952)).
- Phải chọn lọc server, vì mức tin cậy ngày càng quan trọng ([1:18:06](https://youtu.be/kQmXtrmQ5Zg?t=4686)).

## Nên xem đoạn nào

- **Xem kỹ:** [0:00](https://youtu.be/kQmXtrmQ5Zg?t=0) đến 26:53. Đây là phần cần cho bài MCP server.
- **Xem khi làm agent:** [26:53](https://youtu.be/kQmXtrmQ5Zg?t=1613) đến 44:05.
- **Lướt:** phần hỏi đáp và lộ trình sau đó.

## Cẩn thận

- Workshop từ đầu năm 2025. Lúc đó đăng nhập và registry còn là kế hoạch, kết nối từ xa dùng SSE. Khi viết code, xem tài liệu MCP hiện tại.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Client / Server | Bên dùng / bên cung cấp công cụ |
| stdio | Kết nối với server chạy trên cùng máy |
| Composability | Ghép nhiều phần nhỏ thành hệ thống |
| Registry | Nơi đăng ký và tìm server |
| Orchestrator | Agent điều phối |
