# Cách thêm bài vào Lab thực hành

Mỗi bài toán là một file `src/data/lab/<id>.md`. `<id>` là chữ thường không dấu, ví dụ `cache-stampede`. Viết xong chạy `node scripts/lab.js`, rồi `npm test`.

```
---
ten: Tên bài toán
nhom: Backend Java
thuTu: 6
mo: Một câu nói bài này luyện gì.
---

## Chuẩn bị
Phần đọc, không có ô đánh dấu xong.

# Nhóm 1: Tên nhóm trường hợp

## TH1. Tên trường hợp
Mục đích, code, lệnh chạy, câu SQL kiểm tra.

### Kết quả
Kết quả mong đợi và cách sửa. Phần này được ẩn, người học tự đoán trước rồi mới mở.
```

- Bài toán cùng `nhom` nằm chung một khung ở trang danh sách. Nhóm mới thì chỉ cần ghi tên mới.
- `thuTu` là vị trí trong danh sách, không ghi thì nằm cuối.
- Tiến độ lưu theo **số TH**. Thêm TH mới thì dùng số tiếp theo, không đánh số lại TH cũ.
- Mỗi TH có đúng một `### Kết quả`. Mỗi TH nên gây được lỗi trước, rồi mới sửa.
- Code phải chép ra là dùng được. SQL nên chạy thử trước khi đăng. Tài liệu đã tra thì để link ở cuối.
