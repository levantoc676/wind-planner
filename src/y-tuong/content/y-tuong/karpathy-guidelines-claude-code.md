## Vấn đề

Khi nhờ AI (Claude Code, Cursor) viết code, hay gặp mấy lỗi quen thuộc: AI tự đoán ý mà không hỏi, viết code phức tạp quá mức cần, và sửa luôn cả những chỗ không liên quan đến task.

## Ý tưởng

Dùng bộ hướng dẫn trong repo [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills). Repo này gói một file `CLAUDE.md` dựa trên nhận xét của Andrej Karpathy về các lỗi LLM hay mắc khi code. Có thể áp dụng cho các project Java của mình, đồng thời học cách viết instruction cho agent (phục vụ hướng đi AI prompting).

## 4 nguyên tắc chính

1. **Nghĩ trước khi code:** nêu rõ giả định, đưa ra các cách hiểu khác nhau, đề xuất cách đơn giản hơn nếu có, chưa rõ thì hỏi lại.
2. **Đơn giản trước:** chỉ viết lượng code tối thiểu; không thêm tính năng "phòng hờ", không tạo abstraction chỉ dùng một lần, không xử lý lỗi thừa.
3. **Sửa đúng chỗ:** chỉ đụng vào phần được yêu cầu, giữ style code hiện có; thấy dead code không liên quan thì báo, không tự xoá.
4. **Làm theo mục tiêu kiểm chứng được:** biến task thành mục tiêu kiểm tra được (vd. viết test fail trước), lặp đến khi pass.

> Bộ nguyên tắc ưu tiên cẩn thận hơn tốc độ – task đơn giản không cần làm đủ quy trình. Nên gộp chung với rule riêng của từng project.

## Cách cài

**Plugin cho Claude Code (khuyên dùng):**

```
/plugin marketplace add forrestchang/andrej-karpathy-skills
/plugin install andrej-karpathy-skills@karpathy-skills
```

**Theo từng project:** copy `CLAUDE.md` của repo vào project; nếu project đã có `CLAUDE.md` thì nối thêm vào cuối.

**Cursor:** repo có sẵn rule trong `.cursor/rules/`, mở project là áp dụng.

## Việc cần làm

- [ ] Đọc kỹ `CLAUDE.md` và `EXAMPLES.md` trong repo
- [ ] Cài plugin, thử trên một project Java
- [ ] So sánh kết quả trước / sau khi có hướng dẫn
- [ ] Rút ra cách viết instruction cho agent của riêng mình
