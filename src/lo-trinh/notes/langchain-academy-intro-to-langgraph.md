---
title: "Introduction to LangGraph, LangChain Academy"
channel: "LangChain Academy"
source: https://academy.langchain.com/courses/intro-to-langgraph
length: "55 bài, khoảng 6 giờ video, miễn phí"
saved: 2026-12-30
---

# Introduction to LangGraph, LangChain Academy

Ghi chú và bản đồ học cho khoá LangGraph chính chủ. Lộ trình của bạn cần module 1 đến 4.

> Đã đọc: trang khoá và danh sách bài. Chưa xem video. Giải thích dựa thêm trên bài 22–26 của ai-agents-from-zero và phần viết thêm.

## Tóm tắt

LangGraph vẽ agent thành **sơ đồ**: mỗi ô là một hàm, mỗi mũi tên là đường đi, và một tờ giấy chung (**state**) đi qua mọi ô. Nhờ vậy nó rẽ nhánh, lặp, dừng chờ người duyệt rồi chạy tiếp được.

```the
📄 | State | Tờ giấy chung mang theo dữ liệu
📦 | Node | Một hàm: đọc giấy, làm việc, ghi thêm
➡️ | Edge | Đi đâu tiếp theo, có thể có điều kiện
🗺️ | Graph | Cả sơ đồ, `compile()` rồi mới chạy
```

## Học gì, bỏ gì

```lotrinh
Module 0 | Cài đặt | Làm nhanh, đừng sa đà
Module 1 | Bắt buộc · tuần 14 | Đồ thị đơn giản, router, agent, agent có bộ nhớ
Module 2 | Bắt buộc · tuần 14 | Cấu trúc state, reducer, cắt và tóm tắt tin nhắn
Module 3 | Bắt buộc · tuần 15 | Streaming, dừng chờ người, sửa state, quay ngược thời gian
Module 4 | Bắt buộc · tuần 15 | Chạy song song, đồ thị con, trợ lý nghiên cứu
Module 5–6 | Để sau | Bộ nhớ dài hạn, triển khai
```

## Module 1: agent nhỏ nhất

```python
from langgraph.graph import StateGraph, MessagesState, START
from langgraph.prebuilt import ToolNode, tools_condition

def nghi(state: MessagesState):
    return {"messages": [model_co_tool.invoke(state["messages"])]}

g = StateGraph(MessagesState)
g.add_node("nghi", nghi)
g.add_node("tools", ToolNode(cong_cu))
g.add_edge(START, "nghi")
g.add_conditional_edges("nghi", tools_condition)   # cần tool thì rẽ, không thì xong
g.add_edge("tools", "nghi")
app = g.compile()
```

```luong
▶️ | START | Câu hỏi vào
🤔 | nghi | Model quyết định
🔧 | tools | Chạy công cụ, quay lại "nghi"
🏁 | END | Khi model không xin công cụ nữa
```

## Module 2: reducer

Hai ô cùng ghi vào một trường thì **ghi đè hay cộng thêm**? Reducer trả lời câu đó.

```sosanh
Mặc định: ghi đè | `add_messages`: thêm vào
Hợp với "câu trả lời mới nhất" | Hợp với lịch sử chat
Dùng nhầm cho tin nhắn là mất lịch sử | Danh sách dài dần, phải cắt bớt
```

## Module 3: dừng chờ người

Đây là phần đáng tiền nhất khi làm thật.

```chat
= Agent dừng ở bước nguy hiểm
< Tôi định xoá 3 sự kiện tuần này. Duyệt không?
[Duyệt] [Sửa] [Từ chối]
> Từ chối, giữ lại họp nhóm
< Đã giữ họp nhóm, chỉ xoá 2 sự kiện.
```

- Muốn dừng rồi chạy tiếp phải có **checkpointer** lưu trạng thái, và `thread_id` để biết đang nói tới cuộc nào.
- **Time travel:** quay lại một mốc cũ, sửa state, chạy nhánh khác. Dùng để tìm xem agent rẽ sai từ đâu.

## Module 4: ghép thành trợ lý

Chạy song song nhiều nguồn, chia nhỏ rồi gộp (map-reduce), nhét đồ thị con vào đồ thị lớn. Bài cuối là trợ lý nghiên cứu, nên làm theo hết.

## Kế hoạch hai tuần

| Buổi | Việc | Kết quả |
|---|---|---|
| 1–3 | Module 1 | Agent gọi được công cụ lịch |
| 4–5 | Module 2 | Chat 30 lượt không vỡ |
| 6–8 | Module 3 | Hỏi trước khi xoá |
| 9–10 | Module 4 | Hai nhánh song song gộp lại |

## Cẩn thận

- Khoá không ghi yêu cầu đầu vào, nhưng cần Python cơ bản và đã hiểu tool use.
- Code trong khoá có thể dùng model của hãng khác. Đổi phần tạo model, còn đồ thị giữ nguyên.
- Phiên bản thư viện đổi nhanh. Lỗi import thì tra tài liệu trước khi nghi code mình.

## Tự kiểm tra

1. Vẽ lại agent module 1 mà không nhìn.
2. Vì sao dừng chờ người phải có checkpointer?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Reducer | Quy tắc gộp giá trị cũ và mới của một trường |
| Checkpointer | Phần lưu trạng thái sau mỗi bước |
| Human-in-the-loop | Có người duyệt giữa chừng |
