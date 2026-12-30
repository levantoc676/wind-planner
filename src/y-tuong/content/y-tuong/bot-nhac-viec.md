```luong
= Một lời nhắc đi như thế nào
💬 | Bạn nhắn | `/nhac 20:00 ra ngân hàng`
🗃️ | Bot lưu lại | Giờ nhắc, nội dung, có lặp không
⏱️ | Mỗi phút kiểm tra | Có việc nào tới giờ chưa
🔔 | Điện thoại rung | Kèm nút Xong và Nhắc lại
```

## Vấn đề

Nhớ ra việc lúc đang bận, định bụng lát làm rồi quên luôn. Mở app lịch, tạo sự kiện, chọn giờ thì quá nhiều bước cho một việc nhỏ.

## Thử ngay

Gõ như đang nhắn cho bot. Đây là bản thử, không lưu lời nhắc thật.

```thu
nhac
```

## Bot hiểu ba kiểu giờ

| Kiểu | Ví dụ | Nghĩa |
|---|---|---|
| Giờ cụ thể | `/nhac 20:00 ra ngân hàng sao kê` | 20:00 hôm nay, qua giờ rồi thì ngày mai |
| Sau bao lâu | `/nhac 30p tắt bếp`, `/nhac 2h gọi về nhà` | Tính từ lúc nhắn |
| Lặp lại | `/nhac mỗi thứ 2 8:00 họp nhóm` | Mỗi tuần một lần |

## Khi tới giờ

```chat
# 20:00
< ⏰ **Ra ngân hàng sao kê**
[✅ Xong] [⏰ Nhắc lại 10 phút]
> (bấm Nhắc lại 10 phút)
< Ok, 20:10 mình nhắc lại.
# 20:10
< ⏰ **Ra ngân hàng sao kê** (lần 2)
```

## Cách làm bằng Spring Boot

1. Bảng `nhac_viec` trong SQLite: `id`, `noi_dung`, `luc` (giờ nhắc kế tiếp), `lap`, `trang_thai`.
2. Đọc tin bằng thư viện TelegramBots, tách giờ bằng regex như bảng trên.
3. Một hàm chạy nền mỗi 30 giây lấy các việc đã tới giờ:

```java
@Scheduled(fixedDelay = 30_000)
public void guiNhac() {
    for (NhacViec v : repo.findByTrangThaiAndLucLessThanEqual("CHO", Instant.now())) {
        bot.gui(v.getNoiDung(), nutXong(v.getId()), nutNhacLai(v.getId()));
        if (v.coLap()) v.sangLanSau(); else v.setTrangThai("DA_GUI");
        repo.save(v);
    }
}
```

4. Bấm **Xong** thì đổi trạng thái, nâng cấp sau: đổi luôn trên mục [Ghi nhớ](#ghi-nho).

## Lưu ý

- Dùng `<=` giờ hiện tại chứ không phải `==`. Bot tắt 10 phút rồi bật lại vẫn gửi bù được.
- Luôn tính theo múi giờ `Asia/Ho_Chi_Minh`. Nhiều server chạy giờ UTC, lệch 7 tiếng.
- Máy chạy bot tắt thì không có lời nhắc. Việc rất quan trọng vẫn nên đặt báo thức điện thoại.

## Xong khi

- [ ] Ba kiểu giờ đều nhắc đúng
- [ ] Nút Xong và Nhắc lại hoạt động
- [ ] Tắt bot rồi bật lại, lời nhắc vẫn còn

---

**Tài liệu tham khảo:** [Telegram Bot API](https://core.telegram.org/bots/api) · [Tạo bot đầu tiên, ví dụ Java](https://core.telegram.org/bots/tutorial)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
