**Link:** [designed-to-scale.vercel.app](https://designed-to-scale.vercel.app/), tên đầy đủ *System Design — an interactive course*, tác giả Dilum Sanjaya. Mỗi chủ đề là một sơ đồ động, bấm để xem hệ thống xử lý từng bước khi người dùng tăng.

> Trang cần bật JavaScript, nên xem trên máy tính để sơ đồ hiện rõ.

## Bức tranh chung: một hệ thống lớn dần lên thế nào

```lotrinh
100 người | Một máy chạy tất cả | App và database chung một server
10.000 | Tách database | App và database không giành CPU, RAM của nhau
100.000 | Thêm máy app + load balancer | Một máy chết vẫn còn máy khác
1 triệu | Thêm cache và hàng đợi | Giảm đọc database, việc nặng làm sau
10 triệu | Chia nhỏ database | Mỗi máy giữ một phần dữ liệu
```

Con số chỉ để hình dung. Hệ thống thật nâng cấp khi **đo thấy** chỗ nghẽn, không phải khi đạt một số người dùng nào đó.

## Sáu chủ đề trong khoá

### 1. Load balancing (cân bằng tải)

```luong
👥 | Người dùng | Hàng nghìn request
⚖️ | Load balancer | Chọn máy đang rảnh
🖥️ | App 1, 2, 3 | Mỗi máy nhận một phần
```

- **Round robin:** chia lần lượt. Đơn giản, hợp khi các máy giống nhau.
- **Least connections:** máy ít việc nhất nhận. Hợp khi request dài ngắn khác nhau.
- **Câu cần tự hỏi:** phiên đăng nhập lưu ở đâu? Lưu trong RAM của App 1 thì sang App 2 là mất.

### 2. Caching (bộ nhớ đệm)

```luong
❓ | App hỏi | "Còn bao nhiêu vé?"
⚡ | Redis | Có sẵn thì trả ngay
🗄️ | Database | Chưa có mới hỏi
💾 | Ghi lại Redis | Kèm hạn dùng
```

- **Khó nhất** là lúc dữ liệu đổi: cache còn giữ số cũ.
- **Cache stampede:** key hết hạn đúng lúc đông, hàng nghìn request cùng lao vào database. Chống bằng khoá hoặc thêm chút ngẫu nhiên vào hạn dùng.

### 3. Sharding (chia nhỏ database)

```the
= Chia theo mã khách hàng
🟦 | Shard 1 | Khách có mã dư 0
🟩 | Shard 2 | Khách có mã dư 1
🟨 | Shard 3 | Khách có mã dư 2
```

- Ghi nhanh hơn vì chia ra nhiều máy, nhưng câu lệnh cần dữ liệu từ nhiều shard sẽ chậm và khó.
- Chọn khoá chia sai thì một máy gánh hết. Ví dụ chia theo ngày: mọi đơn hôm nay dồn vào một shard.
- Thử index, cache và read replica trước. Sharding là bước gần cuối.

### 4. Consensus (các máy đồng ý với nhau)

Ba máy giữ cùng dữ liệu, mạng đứt giữa chừng. Tin máy nào? Quy tắc phổ biến là **quá bán**: 2 trên 3 máy đồng ý thì tính là xong. Vì thế các cụm thường có 3 hoặc 5 máy, không phải 2 hay 4.

### 5. Queues (hàng đợi)

```sosanh
Làm ngay trong request | Đưa vào hàng đợi
Người dùng chờ gửi email xong | Trả lời ngay, email gửi sau
Email lỗi thì đặt vé lỗi theo | Email lỗi thì thử lại riêng
Đông quá thì sập | Đông quá thì xếp hàng
```

Đổi lại, một tin có thể được xử lý **hai lần**. Bên nhận phải chịu được việc đó (idempotent), nếu không khách bị trừ tiền hai lần.

### 6. Thiết kế một hệ thống hoàn chỉnh

Phần cuối ghép tất cả lại. Khi xem, dừng ở mỗi thành phần và tự hỏi: *bỏ nó đi thì hỏng chỗ nào?*

## Áp dụng: hệ thống bán vé tàu Tết

```luong
= Lúc mở bán 8h sáng
👥 | 50.000 người | Cùng bấm một giây
⚖️ | Load balancer | Chia cho các máy app
⚡ | Redis | Kiểm tra và giữ chỗ
📨 | Kafka | Xếp hàng đơn đã giữ được chỗ
🗄️ | Database | Ghi dần, chốt vé
```

| Chủ đề trong khoá | Trong dự án vé tàu | Cách chứng minh |
|---|---|---|
| Load balancing | 2–3 bản app sau Nginx | Tắt một bản lúc đang bắn tải |
| Caching | Danh sách chuyến, số chỗ còn trong Redis | So thời gian trả lời có và không có cache |
| Queues | Tạo đơn, gửi email qua Kafka | Dừng bên nhận 1 phút, xem đơn có mất không |
| Cả hệ thống | Không bán trùng một ghế | Đếm vé trong database sau khi bắn tải |

Đo bằng k6, cách làm có trong bài [load test bằng k6](#st-test-api/hoc-k6).

## Cách học một chủ đề trong 40 phút

```luong
▶️ | 10 phút | Bấm hết sơ đồ, chưa ghi gì
✍️ | 10 phút | Tắt trang, vẽ lại ra giấy
🔎 | 5 phút | Mở lại, tìm chỗ vẽ sai
🎯 | 10 phút | Áp vào vé tàu Tết
🎤 | 5 phút | Nói thành lời như đang phỏng vấn
```

Muốn học bằng tiếng Việt thì dùng mục **System Design** ngay trên web này (52 bài), rồi mở khoá này để xem sơ đồ động cùng chủ đề.

## Khung trả lời khi phỏng vấn

1. Hỏi lại yêu cầu: bao nhiêu người, đọc nhiều hay ghi nhiều, sai số được phép.
2. Ước lượng số request mỗi giây và dung lượng.
3. Vẽ bản đơn giản nhất chạy được.
4. Chỉ ra chỗ nghẽn đầu tiên, rồi mới thêm cache, hàng đợi hay chia database.
5. Nói cái giá của mỗi thứ vừa thêm.

## Nguồn

- [Designed to Scale](https://designed-to-scale.vercel.app/). Danh sách chủ đề lấy từ lần lưu ngày 22/11/2026. Lần này công cụ đọc trang không mở được, nên phần giải thích là viết thêm, không phải trích từ khoá.
