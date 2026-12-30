---
title: "hello-agents: câu hỏi phỏng vấn agent"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/hello-agents/blob/main/Extra-Chapter/Extra01-%E9%9D%A2%E8%AF%95%E9%97%AE%E9%A2%98%E6%80%BB%E7%BB%93.md
length: "92 câu, tiếng Trung"
saved: 2026-12-30
---

# hello-agents: câu hỏi phỏng vấn agent

Ghi chú chọn lọc: câu nào nên học trước, kèm gợi ý trả lời cho các câu hay gặp.

> Đọc danh sách câu hỏi qua bản tóm tắt. Gợi ý trả lời là tự viết, không dịch từ file đáp án. File đáp án (Extra01-参考答案.md) nằm cùng thư mục.

## 92 câu chia thế nào

| Nhóm | Số câu | Với vị trí AI Engineer ứng dụng |
|---|---|---|
| LLM căn bản | 16 | Học 5 câu chính |
| Model nhìn ảnh (VLM) | 11 | Bỏ qua |
| RLHF, huấn luyện | 13 | Biết khái niệm |
| **Agent** | 13 | **Học hết** |
| **RAG** | 12 | **Học hết** |
| **Đánh giá** | 10 | **Học hết** |
| Tương lai của LLM | 9 | Đọc cho vui |
| Khác | 8 | Chuẩn bị 2 câu |

```manhinh
= Nên dồn sức vào đâu
~ Agent, RAG, đánh giá | 60 | 35 câu
~ LLM căn bản | 25 | 5 câu
~ Phần còn lại | 15 | lướt
```

## Cách ôn một câu

```luong
🙈 | Che đáp án | Tự nói 90 giây
📝 | Ghi chỗ bí | Từ khoá thôi
📖 | Đọc đáp án | Bù phần thiếu
🔗 | Gắn dự án | "Trong app lịch, tôi…"
🔁 | 3 ngày sau | Nói lại
```

## Gợi ý cho các câu hay gặp

### Agent

**Agent khác chatbot chỗ nào?** Agent có mục tiêu, tự chọn bước tiếp theo, dùng được công cụ và nhìn kết quả để sửa hướng. Chatbot chỉ trả lời từng câu.

**ReAct hoạt động thế nào?** Lặp: nghĩ, làm, quan sát. Mạnh khi chưa biết trước các bước. Yếu ở chỗ dễ đi vòng, nên cần giới hạn số bước.

**Thiết kế bộ nhớ ra sao?** Ngắn hạn là hội thoại hiện tại, đầy thì tóm tắt. Dài hạn ghi ra ngoài, tìm lại khi cần. Nói thêm về *quên* và *xoá theo yêu cầu* là được điểm.

**Khó nhất khi làm agent thật?** Sai số cộng dồn. Mỗi bước đúng 95% thì 10 bước chỉ còn khoảng 60%. Cách bớt: ít bước hơn, kiểm tra giữa chừng, người duyệt ở chỗ rủi ro.

**Làm sao cho an toàn?** Quyền tối thiểu, xác nhận trước việc không quay lại được, coi nội dung từ web và tài liệu là dữ liệu chứ không phải lệnh, ghi log.

### RAG

**RAG hay fine-tuning?** Cần *kiến thức* hay đổi và có nguồn thì RAG. Cần *phong cách, thói quen* thì fine-tuning. Có thể dùng cả hai.

**Chọn cỡ đoạn thế nào?** Bắt đầu theo cấu trúc tài liệu, thử vài cỡ, đo tỉ lệ tìm đúng đoạn. Đừng nói một con số cố định.

**"Lost in the middle" là gì?** Thông tin ở giữa context dài dễ bị bỏ qua. Lấy ít đoạn hơn, xếp đoạn quan trọng lên đầu hoặc cuối.

**Đo RAG thế nào?** Tách hai tầng: tìm có đúng đoạn không, và trả lời có trung thành với đoạn đó không.

### Đánh giá

**Vì sao BLEU, ROUGE không đủ?** Chúng đếm chữ trùng. Trả lời đúng nhưng diễn đạt khác bị điểm thấp, sai một chữ "không" lại điểm cao.

**Dùng LLM chấm có gì đáng ngờ?** Thiên vị bài dài, bài đứng trước, giọng giống mình. Đảo thứ tự và cho người kiểm tra mẫu.

### LLM căn bản: 5 câu là đủ

1. Self-attention là gì, vì sao hơn RNN với câu dài.
2. Vì sao cần mã vị trí.
3. Token là gì, vì sao tiếng Việt thường tốn token hơn tiếng Anh.
4. Temperature và top-p.
5. Vì sao model bịa.

## Câu nên chuẩn bị sẵn chuyện thật

- Dự án agent bạn thích nhất và vì sao.
- Bạn dùng AI khi viết code thế nào, kiểm tra ra sao.

## Áp dụng tuần 24

Mỗi ngày 5 câu, quay video câu trả lời. Dùng mục **Phỏng vấn thử** trên web để tập phản xạ.

## Tự kiểm tra

Chọn ngẫu nhiên 3 câu nhóm Agent, trả lời mỗi câu 90 giây có kèm ví dụ dự án của mình.
