```luong
= Một ý tưởng lên web như thế nào
💬 | Chat với Claude | "Lưu giúp tôi ý tưởng này…"
🗂️ | Chọn đúng chủ đề | Viết tiêu đề, tóm tắt, tag
🐙 | Commit lên GitHub | Có lịch sử, sửa nhầm lấy lại được
🚀 | Vercel cập nhật | Web tự có bài mới
```

## Vấn đề

Ý tưởng nằm rải rác ở Notes, Messenger, giấy, tab trình duyệt. Lúc cần thì không tìm ra, và không biết mình đã từng nghĩ tới chưa.

```sosanh
Trước | Bây giờ
Mỗi nơi một ít | Một trang, chia theo chủ đề
Ghi vài chữ rồi không hiểu mình viết gì | Tiêu đề dạng "Vấn đề: cách giải quyết"
Quên mất | Có trạng thái: Mới, Đang nghĩ, Đang làm, Đã xong, Bỏ
```

## Dữ liệu nằm ở đâu

```manhinh
= Thư mục y-tuong
- data/sections.json | Danh sách các mục
- data/y-tuong/telegram.json | Mỗi chủ đề một file
- content/y-tuong/ten-bai.md | Bài viết dài
- images/ và files/ | Ảnh, file tải về
- hinh.js | Hình minh hoạ trong bài
```

Lúc đầu mọi ý tưởng nằm chung trong một file `ideas.json`. Giờ đã tách theo chủ đề để dễ sửa và ít đụng nhau.

## Đã có gì

- [x] Ý tưởng, Study, Kinh nghiệm, Công thức nấu ăn, Ghi nhớ
- [x] Tìm kiếm, lọc theo tag và trạng thái
- [x] Gộp vào web Wind chung với Planner, Tin tức, Phỏng vấn Java
- [x] Hình minh hoạ và bản thử bấm được ngay trong bài

## Còn thiếu

- [ ] Khoá đăng nhập Google cho phần Ý tưởng
- [ ] Chọn **một repo chính**. Dữ liệu đang có ở cả `wind-ideas` và `wind-planner`, sửa một bên thì bên kia không đổi theo
- [ ] [Bot Telegram ghi ý tưởng](#telegram/bot-ghi-y-tuong-vao-wind) khi không ngồi máy tính
- [ ] Mỗi tháng xem lại: ý nào làm, ý nào bỏ

## Cách chọn ý tưởng để làm

Hỏi ba câu, được 2 trên 3 thì đáng thử:

```the
🔁 | Tuần này có gặp lại vấn đề đó không? | Không gặp lại thì chưa gấp
🌙 | Làm bản nhỏ trong một buổi tối được không? | Không được thì chia nhỏ
📈 | Có giúp xin việc hoặc học AI không? | Một công đôi việc
```

---

**Nguồn:** ghi chép riêng, không có bài gốc để dẫn link.
