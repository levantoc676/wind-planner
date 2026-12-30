## Vấn đề

Khi Claude hướng dẫn 10 bước, làm đến step 5 bị lỗi, hỏi qua lại mãi mới sửa xong, rồi phải scroll lên tìm step 6.

```sosanh
Hướng dẫn nằm trong chat | Hướng dẫn nằm trong doc
Bước 6 bị đẩy lên rất xa | Luôn ở đúng chỗ
Không nhớ đang ở bước mấy | Đầu trang ghi "Step 5/10"
Lần sau hỏi lại từ đầu | Mở ra làm theo tiếp
```

## Các cách xử lý

1. Nhắn "xong step 5, nhắc lại step 6".
2. Bảo Claude đưa từng bước một, chỉ đưa bước tiếp theo khi tôi nói "xong".
3. Bảo Claude ghi "Đang ở step X/N" cuối mỗi câu trả lời.
4. Ghim toàn bộ hướng dẫn vào một doc (tốt nhất cho việc nhiều bước hoặc phải làm lại nhiều lần).
5. Sửa lỗi phức tạp ở một chat riêng.

```the
= Chọn cách nào
⚡ | Dưới 5 bước | Cách 2: đưa từng bước một
📌 | Trên 5 bước hoặc làm lại nhiều lần | Cách 4: ghim vào doc
🧯 | Lỗi phức tạp giữa chừng | Cách 5: mở chat riêng để sửa
```

## Đánh giá cách dùng doc

**Ưu điểm:** không bị trôi theo chat, theo dõi được tiến độ, sửa được, dùng lại và chia sẻ được.

**Nhược điểm:** phải nhắc Claude cập nhật cho khớp, hơi thừa với việc ngắn.

```manhinh
= Doc trông như thế này
# Đang ở: Step 5/10
[x] 1. Cài Docker
[x] 2. Tạo file cấu hình
[x] 3. Chạy database
[x] 4. Tạo bảng
[ ] 5. Chạy app | đang lỗi
[ ] 6. Mở trình duyệt kiểm tra
# Ghi chú lỗi
! Step 5: cổng 8080 bị chiếm, đổi sang 8081
```

```chat
> xong step 5
< Đã đánh dấu step 5 và ghi lại lỗi cổng 8080. Tiếp theo là step 6: mở localhost:8081.
```

## Prompt mẫu

```text
Hướng dẫn tôi [việc cần làm]. Đưa toàn bộ hướng dẫn vào một doc, gồm:
1. Checklist tiến độ ngắn ở đầu, có dòng "Đang ở: Step X/N".
2. Chi tiết từng bước: mục đích, thao tác, lệnh, kết quả đúng, lỗi hay gặp.
3. Mục "Ghi chú lỗi".
Trong chat chỉ trả lời ngắn. Khi tôi báo "xong step X" hoặc sửa xong lỗi: cập nhật doc và cho tôi biết bước tiếp theo.
```

---

**Nguồn:** ghi chép riêng, không có bài gốc để dẫn link.
