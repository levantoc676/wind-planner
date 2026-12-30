```luong
= Từ Facebook sang một danh sách dùng được
👥 | Lấy danh sách bạn bè | Của chính tài khoản mình
📄 | Ra file Excel hoặc CSV | Tên, link trang cá nhân
🔗 | Ghép với file cũ | `DanhSachBanBe` trên máy
💌 | Thêm lịch sử mừng cưới | Ai, bao nhiêu, khi nào
```

## Vấn đề

File Excel bạn bè nhập tay nên thiếu người, sai tên, không có link Facebook. Tới dịp cưới hỏi thì không biết đã mừng ai, ai đã mừng mình.

**Ý tưởng gốc:** mua gói Facebook Premium của J2TEAM để lấy thông tin bạn bè, sau đó ghép với file Excel `DanhSachBanBe` để cập nhật thông tin và lịch sử tặng quà cưới.

## Thử cách miễn phí trước

Facebook cho tự tải dữ liệu của mình, trong đó có **danh sách tên bạn bè**:

1. Ảnh đại diện → **Cài đặt và quyền riêng tư → Cài đặt**.
2. **Trung tâm tài khoản** (Meta Account) → **Thông tin và quyền của bạn → Xuất thông tin của bạn**.
3. Chỉ chọn mục **bạn bè**, định dạng **JSON**, xuất về thiết bị.

Nguồn: [hướng dẫn xuất dữ liệu Facebook, có ảnh](https://redact.dev/blog/download-facebook-data) (tiếng Anh).

| | Xuất từ Facebook | Tiện ích J2TEAM |
|---|---|---|
| Chi phí | Miễn phí | Có gói trả phí |
| Có gì | Chủ yếu là tên | Chưa kiểm chứng gói Premium lấy được những trường nào |
| Rủi ro | Không | Tiện ích đọc được Facebook của mình; tự động lấy dữ liệu có thể trái điều khoản |

Nếu chỉ cần tên để ghép danh sách thì cách miễn phí đã đủ. Hỏi J2TEAM đúng những trường mình cần **trước khi trả tiền**.

## File Excel nên có những cột nào

```manhinh
= DanhSachBanBe.xlsx (tên là ví dụ)
# Sheet 1: BanBe
- Mã · Tên · Biệt danh · Nhóm · Link Facebook | BB001 · Nam · Nam còi · Đại học
# Sheet 2: MungCuoi
- Ngày · Mã người · Chiều · Số tiền · Dịp | 12/2026 · BB001 · Mình mừng · 500.000
```

Dùng **mã người** thay cho tên. Có ba bạn tên Nam thì vẫn không nhầm.

## Ghép hai danh sách

1. Đưa danh sách từ Facebook vào sheet `FB`.
2. Tạo cột tên chuẩn hoá: `=TRIM(LOWER(B2))` để "Nam " và "nam" khớp nhau.
3. Tìm người đã có:

```text
=XLOOKUP(TRIM(LOWER(B2)), FB!C:C, FB!D:D, "chưa thấy")
```

4. Lọc "chưa thấy" và các tên trùng, ghép tay phần này. Đừng để công thức tự quyết khi trùng tên.

## Lưu ý

- Đây là thông tin của người khác. **Chỉ để trên máy mình**, không đưa danh sách thật lên GitHub hay web Wind.
- Chỉ giữ cột thật sự dùng: tên, nhóm, link, lịch sử mừng.
- Không nhập mật khẩu Facebook vào tiện ích hay trang nào khác ngoài Facebook.

## Việc cần làm

- [ ] Xuất dữ liệu từ Facebook, xem có đủ dùng không
- [ ] Tách file cũ thành 2 sheet, thêm mã người
- [ ] Xong thì nối với [sổ mừng cưới qua Telegram](#telegram/bot-so-mung-cuoi)
