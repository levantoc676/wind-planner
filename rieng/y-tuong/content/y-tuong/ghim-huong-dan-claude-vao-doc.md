## Vấn đề

Khi Claude hướng dẫn 10 bước, làm đến step 5 bị lỗi, hỏi qua lại mãi mới sửa xong, rồi phải scroll lên tìm step 6.

## Các cách xử lý

1. Nhắn "xong step 5, nhắc lại step 6".
2. Bảo Claude đưa từng bước một, chỉ đưa bước tiếp theo khi tôi nói "xong".
3. Bảo Claude ghi "Đang ở step X/N" cuối mỗi câu trả lời.
4. Ghim toàn bộ hướng dẫn vào một doc (tốt nhất cho việc nhiều bước hoặc phải làm lại nhiều lần).
5. Sửa lỗi phức tạp ở một chat riêng.

## Đánh giá cách dùng doc

**Ưu điểm:** không bị trôi theo chat, theo dõi được tiến độ, sửa được, dùng lại và chia sẻ được.

**Nhược điểm:** phải nhắc Claude cập nhật cho khớp, hơi thừa với việc ngắn.

## Prompt mẫu

```text
Hướng dẫn tôi [việc cần làm]. Đưa toàn bộ hướng dẫn vào một doc, gồm:
1. Checklist tiến độ ngắn ở đầu, có dòng "Đang ở: Step X/N".
2. Chi tiết từng bước: mục đích, thao tác, lệnh, kết quả đúng, lỗi hay gặp.
3. Mục "Ghi chú lỗi".
Trong chat chỉ trả lời ngắn. Khi tôi báo "xong step X" hoặc sửa xong lỗi: cập nhật doc và cho tôi biết bước tiếp theo.
```
