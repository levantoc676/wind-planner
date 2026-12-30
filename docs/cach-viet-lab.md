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

~~~ viết bằng ba dấu ` như khối code, tên ngôn ngữ là huong
huong
Hướng giải quyết của TH này.
---
Vấn đề mà hướng này để lại. TH sau phải sửa đúng vấn đề này.
~~~

~~~ viết bằng ba dấu ` như khối code, tên ngôn ngữ là de
de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Tình huống thực tế.

Yêu cầu:
1. Việc cần làm.

Đạt khi:
- Điều đo được, kiểm tra được.
~~~

Mục đích, code, lệnh chạy, câu SQL kiểm tra.

### Kết quả
Kết quả mong đợi và cách sửa. Phần này được ẩn, người học tự đoán trước rồi mới mở.
```

- Bài toán cùng `nhom` nằm chung một khung ở trang danh sách. Nhóm mới thì chỉ cần ghi tên mới.
- `thuTu` là vị trí trong danh sách, không ghi thì nằm cuối.
- Tiến độ lưu theo **số TH**. Thêm TH mới thì dùng số tiếp theo, không đánh số lại TH cũ.
- **Các TH nối thành chuỗi:** TH1 là cách làm đơn giản nhất, lộ ra vấn đề; TH2 sửa đúng vấn đề đó rồi lộ ra vấn đề mới, cứ thế tiếp tục. TH cuối ghi vấn đề còn lại và "Hướng tiếp". Web tự đưa vấn đề của TH trước vào đầu đề của TH sau.
- Sau khối hướng, mỗi TH có đúng một khối đề bài. Đề phải tự đủ nghĩa, copy sang chỗ khác vẫn hiểu, và không lộ lời giải khi chưa cần. Phần sau đề là code mẫu, được thu gọn.
- Mỗi TH có đúng một `### Kết quả`. Mỗi TH nên gây được lỗi trước, rồi mới sửa.
- Code phải chép ra là dùng được. SQL nên chạy thử trước khi đăng. Tài liệu đã tra thì để link ở cuối.
