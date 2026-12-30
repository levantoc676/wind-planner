## Đang biết gì

Bài này mới chỉ là **link lưu lại**: [tramchiase.io.vn/autotransfer](https://tramchiase.io.vn/autotransfer/).

> Ngày 30/12/2026, Claude thử mở trang nhưng không đọc được, tìm trên mạng cũng không thấy bài nào mô tả công cụ này. Vì vậy phần dưới **không đoán** nó làm gì, mà ghi cách tự kiểm tra.

```luong
= Xem một công cụ lạ trong 4 bước
👀 | Đọc trang giới thiệu | Nó giải quyết việc gì?
🕵️ | Kiểm tra độ tin cậy | Ai làm, có mã nguồn không
🧪 | Thử ở chỗ an toàn | Máy ảo, tài khoản phụ
✍️ | Ghi kết luận vào đây | Dùng, bỏ, hay tự làm
```

## Bốn câu cần trả lời khi mở trang

| Câu hỏi | Ghi vào đây |
|---|---|
| Nó chuyển cái gì? (file, dữ liệu hay tiền) | |
| Chạy trên web, Windows hay điện thoại? | |
| Miễn phí hay trả phí? | |
| Có đòi đăng nhập hoặc xin quyền gì? | |

## Dừng lại ngay nếu

- Đòi **mật khẩu, mã OTP** hoặc đăng nhập ngân hàng.
- Bắt tắt phần mềm diệt virus để cài.
- File tải về không rõ người làm. Đưa lên [VirusTotal](https://www.virustotal.com) kiểm tra trước, nhưng đừng đưa file riêng tư lên đó.

## Nếu nó là công cụ chuyển file

Có thể so với vài thứ đã có sẵn và miễn phí:

| Công cụ | Hợp với |
|---|---|
| [LocalSend](https://localsend.org) | Gửi file giữa điện thoại và máy tính cùng Wi-Fi |
| `robocopy` (có sẵn trong Windows) | Tự chép thư mục theo lịch |
| [Syncthing](https://syncthing.net) | Giữ hai máy luôn giống nhau |

Ví dụ tự chép thư mục mỗi tối bằng `robocopy` và Task Scheduler:

```bat
robocopy "D:\personal\QuanTrong" "E:\Backup\QuanTrong" /E /R:2 /W:5 /LOG:"E:\Backup\log.txt"
```

## Việc cần làm

- [ ] Mở trang, trả lời 4 câu trên
- [ ] Đổi tiêu đề bài thành đúng vấn đề nó giải quyết
- [ ] Không thấy hữu ích thì chuyển trạng thái sang **Bỏ**
