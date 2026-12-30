---
title: "AgentGuide: lộ trình xin việc cho dev"
channel: "adongwanai (GitHub)"
source: https://github.com/adongwanai/AgentGuide/blob/main/docs/05-roadmaps/learning-roadmap-development.md
length: "Tiếng Trung, lộ trình 8 tuần"
saved: 2026-12-30
---

# AgentGuide: lộ trình xin việc cho dev

Ghi chú để đối chiếu hồ sơ của bạn với yêu cầu tuyển kỹ sư làm agent.

> Đọc qua bản tóm tắt của trang. Phần so với hồ sơ của bạn là viết thêm.

## Tóm tắt

Lộ trình nhắm tới **2–3 hệ thống chạy được thật**, có triển khai và theo dõi. Nó nghiêng về kỹ thuật vận hành, đúng thế mạnh của người từ backend sang.

```lotrinh
Tuần 1 | Nền | FastAPI, LangChain, RAG đơn giản
Tuần 2 | RAG nâng cao | Hybrid, rerank, đo bằng RAGAs, Milvus
Tuần 3 | Agent và tool | ReAct, function calling, bộ nhớ, xử lý lỗi
Tuần 4 | Nhanh hơn | Redis cache, bất đồng bộ, vLLM
Tuần 5 | Vận hành | LangSmith, Prometheus, Grafana, Docker
Tuần 6 | Nhiều agent | AutoGen, CrewAI
Tuần 7–8 | Dự án lớn, hồ sơ, phỏng vấn thử | 2 dự án
```

8 tuần là nhịp học cả ngày. Vừa làm vừa học thì gấp hai, ba lần.

## So với lộ trình 24 tuần của bạn

| Kỹ năng | Lộ trình của bạn | Cần thêm? |
|---|---|---|
| Gọi LLM, prompt, JSON | Chặng 1 | Đủ |
| RAG, hybrid, rerank | Chặng 4 | Đủ |
| Agent, tool, MCP | Chặng 3, 5 | Đủ |
| Đánh giá | Chặng 6 | Đủ |
| Docker, Redis | Bạn đã làm ở Java | Chỉ cần đưa vào dự án AI |
| **Prometheus, Grafana** | Có trong dự án flash sale | Gắn thêm cho dự án AI |
| **FastAPI** | Chưa rõ | Nên biết ở mức viết được một API |
| vLLM, tự chạy model | Không có | Bỏ qua, trừ khi tin tuyển ghi rõ |
| CrewAI, AutoGen | Không có | Đọc qua, LangGraph là đủ |

## Hai dự án mẫu trong tài liệu

```the
🎧 | Chăm sóc khách | Hỏi database đơn hàng trước, không có mới tìm tài liệu
📈 | Nghiên cứu đầu tư | Ba agent: gom tin, đọc báo cáo, viết
```

Mục tiêu họ đặt cho dự án một là trên 200 request mỗi giây và P99 dưới 500 ms. Con số đó khó đạt nếu mỗi request đều chờ LLM trả lời. Hãy hỏi nó tính cho phần nào (có thể là phần tìm kiếm hoặc câu trả lời từ cache) trước khi ghi con số tương tự vào hồ sơ.

Bản hợp với bạn hơn:

```sosanh
Dự án mẫu | Đổi thành
Chăm sóc khách tổng quát | Trợ lý hoá đơn cho kế toán
Milvus, Kubernetes | PostgreSQL có pgvector, Docker Compose
Số liệu đẹp | Số liệu thật, kèm cách đo
```

## Hồ sơ: mỗi dự án viết thế nào

```sosanh
Yếu | Mạnh
"Xây chatbot bằng LangChain" | "Trợ lý hoá đơn, đúng 18/20 mẫu, giảm từ 6 phút xuống 1 phút mỗi hoá đơn"
"Có dùng Redis" | "Cache giảm chi phí mỗi câu hỏi từ … xuống …"
"Triển khai Docker" | "Có theo dõi lỗi, từng phát hiện và sửa sự cố …"
```

Chỉ ghi số bạn đo được và giải thích được cách đo.

```manhinh
= Kiểm tra hồ sơ
[ ] 2 dự án mở lên dùng thử được
[ ] Mỗi dự án có 1 con số trước và sau
[ ] README có sơ đồ và ảnh chụp
[ ] Kể được 1 sự cố và cách sửa
[ ] Có bộ test đánh giá chạy lại được
[ ] Không lộ key, dữ liệu khách
```

## Cẩn thận

- Lộ trình viết cho thị trường Trung Quốc. Đọc 10 tin tuyển ở Việt Nam và đếm từ khoá để chỉnh lại.
- Đừng học hết mọi công cụ trong danh sách. Hai dự án làm kỹ thắng mười công cụ biết tên.

## Áp dụng tuần 24

Lập bảng 10 tin tuyển: cột là kỹ năng, đánh dấu bạn **đã có bằng chứng** (link, commit, số liệu) hay chưa. Lấp ô trống xuất hiện nhiều nhất.

## Tự kiểm tra

1. Mở hồ sơ ra, dòng nào không có bằng chứng?
2. Người phỏng vấn mở GitHub của bạn 60 giây, họ thấy gì đầu tiên?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| QPS | Số request mỗi giây |
| P99 | 99% request nhanh hơn mức này |
| vLLM | Phần mềm chạy model trên máy chủ của mình |
| RAGAs | Bộ công cụ đo chất lượng RAG |
