```luong
= Mừng xong ghi luôn
💌 | Đi đám cưới | Mừng 500k
💬 | Nhắn bot | `+500k Nam – đám cưới 12/2026`
📒 | Lưu vào sổ | Ai, bao nhiêu, dịp gì
🔎 | Sau này hỏi lại | `/da-mung Nam`
```

## Vấn đề

Tới đám cưới một người bạn thì không nhớ họ từng mừng mình bao nhiêu, hoặc mình đã mừng chưa. Phải lục sao kê ngân hàng (việc này đang nằm ở mục [Ghi nhớ](#ghi-nho)).

```chat
= Ghi và tra lại (tên và số tiền là ví dụ)
> +500k Nam – đám cưới 12/2026
< ✅ Mình mừng **Nam** 500.000đ // Dịp: đám cưới 12/2026
> -1tr Hà – cưới mình
< ✅ **Hà** mừng mình 1.000.000đ
> /da-mung Nam
< 📒 **Nam** // Mình đã mừng: 500.000đ (12/2026) // Nam đã mừng: chưa có
```

## Hai chiều của cuốn sổ

| Dấu | Nghĩa | Ví dụ |
|---|---|---|
| `+` | Mình mừng họ | `+500k Nam – đám cưới` |
| `-` | Họ mừng mình | `-1tr Hà – cưới mình` |
| `/da-mung Tên` | Xem lịch sử hai chiều với một người | `/da-mung Nam` |
| `/chua-tra` | Ai đã mừng mình mà mình chưa mừng lại | |

## Dữ liệu cần lưu

```manhinh
= So_mung_cuoi (Google Sheet)
# Người | Chiều, số tiền, dịp
- Nam (đại học) | Mình mừng · 500.000đ · 12/2026
- Hà (công ty cũ) | Mừng mình · 1.000.000đ
- Nam (xóm) | Mình mừng · 300.000đ
```

**Trùng tên là lỗi dễ gặp nhất.** Khi có hai Nam, bot phải hỏi lại "Nam (đại học) hay Nam (xóm)?" chứ không tự đoán.

## Cách làm

1. Chuyển file `DanhSachBanBe` từ Excel trên máy sang **Google Sheet** để bot ghi được khi máy tắt.
2. Thêm một sheet `SoMungCuoi`: Ngày, Mã người, Chiều, Số tiền, Dịp.
3. Dùng lại khung bot và hàm đọc tiền của [bot ghi chi tiêu](#telegram/bot-ghi-chi-tieu).
4. Nhập dữ liệu cũ từ sao kê một lần, sau đó chỉ cần nhắn.

## Lưu ý

- Đây là chuyện riêng của người khác. Để Sheet ở chế độ **chỉ mình xem**, không đưa danh sách thật lên web Wind.
- Số tiền cũ chỉ để tham khảo khi đi mừng, không phải để so đo.

## Xong khi

- [ ] Hỏi tên bất kỳ ra đúng lịch sử hai chiều
- [ ] Hai người trùng tên thì bot hỏi lại

---

**Tài liệu tham khảo:** [Telegram Bot API](https://core.telegram.org/bots/api) · [Apps Script với Google Sheet](https://developers.google.com/apps-script/guides/sheets)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
