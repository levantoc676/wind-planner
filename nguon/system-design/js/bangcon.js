/* Bảng con trong hình: cho xem dữ liệu thật bên trong một khối ở đúng bước đó.
   Mỗi dòng: bài / Tên bước | Tiêu đề | dòng ; dòng ; … | kết luận
   Trong một dòng dùng "::" để chia cột trái, phải. Đầu dòng: "+ " là tốt (xanh), "- " là xấu (đỏ).
   Kết luận bắt đầu bằng "!" thì nền đỏ. Tên bước phải đúng như trong bài, sai thì build.mjs báo. Số chỉ để minh họa. */
window.BANGCON=`
request / Hỏi DNS | Danh bạ DNS | shop.vn :: 203.0.113.10 ; api.shop.vn :: 203.0.113.11 ; Nhớ trong :: 5 phút | Lần sau khỏi hỏi lại
request / Bắt tay | Trước khi gửi được request | Hỏi DNS :: 30 ms ; Chào nhau (TCP) :: 30 ms ; Thống nhất khóa (TLS) :: 30 ms | Chưa gửi gì đã mất 90 ms
request / Trong Spring | Đường đi trong server | 1. Lấy thread :: 200/200 ; 2. Filter đăng nhập :: 1 ms ; 3. Controller, service :: 5 ms ; - 4. Mượn kết nối DB :: đứng chờ | !Kẹt ở số 4, không phải CPU
request / Đo từng chặng | DevTools, mục Timing | DNS :: 5 ms ; - Chờ server :: 180 ms ; Tải về :: 20 ms | Trong 180 ms, database chiếm 140
latency / Phép tính vàng | Đang chạy cùng lúc | 200/giây × 0,05 giây :: 10 ; 200/giây × 0,5 giây :: 100 ; - 200/giây × 2 giây :: 400 | Chậm đi là số đang chạy phình ra
latency / p95, p99 | 100 lượt mở trang | 99 lượt :: 50 ms ; - 1 lượt :: 5 giây ; Trung bình :: 100 ms | !Trung bình đẹp, che mất 1 người
latency / Cộng dồn | Lượt mở trang dính chỗ chậm | Gọi 1 nơi :: 1% ; Gọi 10 nơi :: 10% ; - Gọi 100 nơi :: 63% | Gọi càng ít nơi càng tốt
latency / Đo cho đúng | Gộp cả lỗi vào thì sao? | 900 lượt thành công :: 200 ms ; 100 lượt lỗi :: 5 ms ; - Gộp lại :: 180 ms | !Lỗi nhiều mà số lại đẹp hơn
uoc-luong / DB quá tải | Từng chặng chịu được bao nhiêu | + 5 server :: 1.000/giây ; Đang cần :: 500/giây ; - Database :: 300/giây | !Chỗ yếu nhất quyết định
uoc-luong / Số nên thuộc | Bảng nhẩm nhanh | 1 triệu mỗi ngày :: 12/giây ; 1 tỷ mỗi ngày :: 12.000/giây ; 1 triệu dòng × 1 KB :: 1 GB ; 1 tỷ dòng × 1 KB :: 1 TB | Nhớ hai dòng, hai dòng kia nhân 1.000
scale / Tìm chỗ nghẽn | Đang thiếu gì? | + CPU server :: 20% ; + RAM server :: 40% ; - Thread :: 200/200 đang chờ ; - Query :: 3 giây | Sửa query, đừng mua thêm máy
scale / Mất session | Session nằm trong RAM | + Server 1 :: An, giỏ 3 món ; - Server 2 :: không có An | !Sang Server 2 là phải đăng nhập lại
scale / Tự co giãn | Luật: CPU quá 70% thì thêm máy | 19:00, CPU 45% :: 1 máy ; - 20:00, CPU 85% :: bật thêm ; + 20:02, CPU 65% :: 2 máy | Máy mới cần chừng 2 phút
scale / Nghẽn mới | Kết nối database (tối đa 200) | 2 server × 10 :: 20 ; 10 server × 10 :: 100 ; - 20 server × 10 :: 200, kín chỗ | !Thêm server nữa là bị từ chối
lb / Round robin | Một vòng chia | Request 1 :: Server 1 ; Request 2 :: Server 1 ; Request 3 :: Server 2 ; Request 4 :: Server 3 | Server 1 mạnh gấp đôi nên nhận hai
lb / Ít kết nối | Việc đang làm dở | - Server 1 :: 3 báo cáo nặng ; + Server 2 :: 0 việc ; Server 3 :: 1 việc | Request mới vào Server 2
lb / Hỏi thăm | Sổ hỏi thăm, 5 giây một lần | + Server 1 :: OK, OK, OK ; + Server 2 :: OK, OK, OK ; - Server 3 :: trượt, trượt | Trượt nhiều lần liền mới rút ra
lb / Tầng 4, tầng 7 | Load balancer nhìn thấy gì? | Tầng 4: IP :: 203.0.113.7 ; Tầng 4: cổng :: 443 ; Tầng 7: đường dẫn :: /orders ; Tầng 7: cookie :: session=abc | Tầng 7 biết nhiều hơn nên chia khéo hơn
lb / Chia theo đường | Luật chia đường | /api/* :: nhóm API ; /images/* :: nhóm giữ file ; Còn lại :: trang web | Nhóm nào đông thì tăng nhóm đó
stateless / Server nhớ | Ai nhớ An? | + RAM Server 1 :: abc là An ; - RAM Server 2 :: abc là ai? | !Rơi vào Server 2 là bị đá ra
stateless / Để ra ngoài | Kho chung trong Redis | session:abc :: An, giỏ 3 món ; session:xyz :: Bình, giỏ trống ; Tự hết hạn :: sau 30 phút | Máy nào cũng đọc được
stateless / Chỗ hay quên | Còn gì nằm riêng ở từng máy? | - Ảnh khách tải lên :: ổ đĩa Server 1 ; - Việc hẹn giờ :: chạy cả hai máy ; - Cache trong RAM :: mỗi máy một bản | Tắt máy này thì mất gì?
stateless / Job chạy hai lần | Bảng khóa chung | Việc :: gửi báo cáo 8 giờ ; + Server 1 :: giữ khóa, đang làm ; Server 2 :: không xin được, nghỉ | Khách nhận đúng một email
cache / Lần đầu: miss | Trong Redis lúc này | - giay:42 :: chưa có ; Hỏi database :: 30 ms ; + Cất vào Redis :: giay:42 | Người sau khỏi hỏi database
cache / TTL | Trong Redis | giay:42 :: còn 8 phút ; ao:7 :: còn 2 phút ; - mu:15 :: hết giờ, tự xóa | Lần đọc sau nạp bản mới
cache / Xóa khi ghi | Sửa giá giày 42 | 1. Database :: 100k → 80k ; 2. Commit :: xong ; 3. Redis :: xóa giay:42 ; + Người xem sau :: thấy 80k | Đúng thứ tự: database trước
cache / Vì sao xóa | Ghi đè thì rối thế này | A ghi database :: 80k ; B ghi database :: 70k ; B ghi Redis :: 70k ; - A ghi Redis, tới trễ :: 80k | !Redis 80k, database 70k: lệch
cache / Đầy bộ nhớ | Lần dùng gần nhất | giay:42 :: 1 giây trước ; ao:7 :: 5 giây trước ; mu:15 :: 2 phút trước ; - tat:3 :: 3 giờ trước | Bỏ tat:3 để lấy chỗ
cache / Hết hạn loạt | Cộng thêm vài phút ngẫu nhiên | giay:42 :: 60 + 3 phút ; ao:7 :: 60 + 8 phút ; mu:15 :: 60 + 1 phút | Key hết hạn rải rác, không dồn
cdn / Người đầu tiên | Kho ở Singapore | - Người 1 xem a.jpg :: chưa có, 220 ms ; + Người 2 :: có rồi, 20 ms ; + Người 3 :: có rồi, 20 ms | Server gốc chỉ gửi một lần
cdn / Giữ bao lâu | Tên file đổi theo nội dung | Bản hôm qua :: app.5bf37d.js ; Bản hôm nay :: app.9c21ae.js ; Giữ trong :: 1 năm | Tên mới nên khách tự tải bản mới
cdn / Bảng chọn | Header Cache-Control | app.5bf37d.js :: max-age=31536000 ; index.html :: no-cache ; Trang tài khoản :: private | no-cache là “luôn hỏi lại”
sqlnosql / Hai kiểu | Cùng một đơn, hai cách cất | SQL, bảng orders :: 1024, khách 88 ; SQL, bảng items :: 1024, giày, 1 đôi ; MongoDB :: {id:1024, items:[…]} | SQL tách bảng, MongoDB gộp một cục
sqlnosql / Bốn loại | Hỏi kiểu gì thì dùng loại đó | Đưa khóa, lấy giá trị :: Redis ; Lấy cả một đơn :: MongoDB ; Ghi hàng triệu số đo :: Cassandra ; Bạn của bạn :: Neo4j | NoSQL là bốn loại, không phải một
sqlnosql / Gộp hay tách | Tự hỏi hai câu | + Món trong đơn :: ít, luôn xem cùng ; Nên :: gộp ; - Bình luận :: tăng mãi ; Nên :: tách | Tăng không giới hạn thì tách
sqlnosql / Dùng cả hai | Dữ liệu nào ở đâu? | Đơn hàng :: PostgreSQL ; Phiên đăng nhập :: Redis ; Tìm kiếm :: Elasticsearch | Thêm một kho là thêm một thứ phải lo
index / Mục lục | Index theo customer_id | 87 :: dòng 40, 912 ; + 88 :: dòng 15, 203, 777… ; 89 :: dòng 6 | Nhảy thẳng tới 88, đọc 12 dòng
index / Đi trong cây | Tìm khách 88 | Gốc: 1-1.000? :: rẽ trái ; Tầng 2: 1-100? :: rẽ trái ; + Lá: có 88 :: dòng 15, 203… | 5 triệu dòng, chỉ 3-4 bước
index / Thứ tự cột | Tìm khách 88, từ 1/12 | + (khách, ngày) :: đọc 12 dòng ; - (ngày, khách) :: đọc 400.000 dòng | Cột so bằng đứng trước
index / Thiếu cột đầu | Index (status, created_at) | CANCELLED :: 1/12, 3/12, 9/12 ; NEW :: 2/12, 5/12 ; PAID :: 1/12, 4/12, 8/12 | !Tìm theo ngày: phải dò từng nhóm
index / EXPLAIN | Đọc kết quả EXPLAIN | - Seq Scan on orders :: đọc hết bảng ; rows=5000000 :: 3.000 ms ; + Index Scan :: dùng index ; rows=12 :: 3 ms | Bảng lớn mà Seq Scan là phải xem
engine / Ghi nhật ký | Cuối file nhật ký (WAL) | 501 :: đơn 1023, tạo ; 502 :: kho giày, trừ 1 ; + 503 :: đơn 1024, tạo | Ghi xong dòng 503 là báo COMMIT
engine / Mất điện | Bật máy lại | Đã chép vào file :: tới dòng 500 ; + Làm lại :: 501, 502, 503 ; Mất :: 0 đơn | Nhật ký còn thì dữ liệu còn
engine / Dọn rác | Các bản của dòng “giày” | - Bản 1, giá 100k :: không ai đọc ; Bản 2, giá 80k :: An đang đọc ; + Bản 3, giá 70k :: mới nhất | VACUUM chỉ dọn được bản 1
engine / LSM-Tree | Dữ liệu nằm ở đâu? | + RAM, đang gom :: 3.000 dòng mới ; File 3 :: 10 phút trước ; File 2 :: 1 giờ trước ; File 1 :: hôm qua | Đầy RAM thì đổ thành File 4
replica / Sao chép gì | Nhật ký tới dòng mấy? | + Bản chính :: 9.120 ; Bản sao 1 :: 9.118 ; Bản sao 2 :: 9.117 | Bản sao 1 còn thiếu 2 dòng
replica / Trễ bản sao | Khách đổi tên từ Ân thành An | + Bản chính :: An ; - Bản sao :: Ân ; Trễ :: 2 giây | !Tải lại trang vẫn thấy tên cũ
replica / Chờ hay không | Bản chính cháy thì mất gì? | - Không chờ, báo sau 2 ms :: mất vài đơn ; + Chờ 1 bản sao, 5 ms :: không mất | Tiền thì chờ, lượt xem thì khỏi
shard / Chia theo khóa | Khách nào ở shard nào? | Khách 3 :: Shard 1 ; Khách 4 :: Shard 2 ; Khách 5 :: Shard 3 ; + Khách 88 :: Shard 2 | Mỗi khách nằm trọn một shard
shard / Shard nóng | Lượt ghi hôm nay | Shard 1, tháng 10 :: 0/giây ; Shard 2, tháng 11 :: 0/giây ; - Shard 3, tháng 12 :: 20.000/giây | !Một máy gánh hết
shard / Hỏi mọi shard | Ai có số 0912…? | Shard 1 :: không ; + Shard 2 :: khách 412 ; Shard 3 :: không | Tìm một người mà hỏi ba máy
shard / Thêm shard | Bao nhiêu dữ liệu phải chuyển? | - hash % 3 → % 4 :: 75% ; + Vòng băm :: 25% | 100 triệu dòng: bớt chuyển 50 triệu
hashring / Chia lấy dư | Thêm máy thứ tư | + 12 :: % 3 = 0, % 4 = 0 ; - 10 :: % 3 = 1, % 4 = 2 ; - 17 :: % 3 = 2, % 4 = 1 ; - 23 :: % 3 = 2, % 4 = 3 | !3 trong 4 key đổi chỗ
hashring / Vòng tròn | Coi vòng như mặt đồng hồ | Máy A, B, C :: 4, 8, 12 giờ ; Key ở 3 giờ :: máy A ; Key ở 7 giờ :: máy B ; Key ở 11 giờ :: máy C | Đi tiếp tới máy đầu tiên gặp
hashring / Node ảo | Mỗi máy gánh bao nhiêu? | - 1 chỗ mỗi máy :: 55%, 30%, 15% ; + 100 chỗ mỗi máy :: 34%, 33%, 33% | Nhiều chỗ thì chia đều
uid / Lộ số liệu | Đối thủ đặt hai đơn | 1/12 :: đơn 1024 ; 31/12 :: đơn 9800 ; - Trừ nhau :: 8.776 đơn | !Lộ doanh số cả tháng
uid / Snowflake | 64 bit gồm những gì? | Bỏ trống :: 1 bit ; Thời gian :: 41 bit ; Mã máy :: 10 bit, 1.024 máy ; Số thứ tự :: 12 bit, 4.096 số | 4.096 số mỗi mili giây một máy
uid / Chọn cái nào | Chọn trong 10 giây | Một database :: số tự tăng ; Nhiều máy, cần ngắn :: Snowflake ; Tạo ở client :: UUID v7 | ID khó đoán vẫn phải kiểm tra quyền
cap / Chọn đúng | Đứt cáp, còn 1 bàn | + Hà Nội, có quá bán :: nhận khách ; - Sài Gòn, không chắc :: từ chối ; Bán trùng :: 0 | Mất khách, nhưng không bán sai
cap / Chọn chạy | Lượt thích của một bài | Hà Nội :: 101 ; Sài Gòn :: 98 ; + Nối lại, cộng dồn :: 199 | Lệch một lúc rồi khớp
cap / Đếm phiếu | Có 3 bản (N = 3) | - Ghi 1, đọc 1 :: 2, có thể cũ ; + Ghi 2, đọc 2 :: 4, chắc mới ; + Ghi 3, đọc 1 :: 4, chắc mới | Cộng lại lớn hơn 3 là chắc
cap / Gộp thế nào | Hai bản cùng một địa chỉ | Hà Nội, 10:01 :: 12 Hàng Bông ; + Sài Gòn, 10:03 :: 5 Lê Lợi | !Lấy bản mới hơn thì bản 10:01 mất
consensus / Vì sao số lẻ | Chịu được mấy máy chết? | + 3 máy, cần 2 phiếu :: chết 1 ; - 4 máy, cần 3 phiếu :: vẫn chết 1 ; + 5 máy, cần 3 phiếu :: chết 2 | Máy thứ 4 tốn tiền mà không thêm gì
consensus / Bầu leader | Bầu nhiệm kỳ 2 | + Máy 2 :: tự bầu mình ; + Máy 3 :: bầu Máy 2 ; - Máy 1 :: im lặng | 2 trên 3 phiếu: Máy 2 làm leader
consensus / Ghi chung | Nhật ký dòng 129 | + Máy 1, leader :: đã lưu ; + Máy 2 :: đã lưu ; Máy 3 :: lưu sau cũng được | Đủ 2 trên 3 là báo khách xong
consensus / Leader cũ | Kho chung nhớ số lớn nhất | + Máy 2 ghi, số 5 :: nhận ; Số lớn nhất :: 5 ; - Máy 1 ghi, số 4 :: từ chối | Số cũ hơn là không được ghi
lock / Bán trùng | Ai làm gì, lúc nào | An đọc :: còn 1 ; Bình đọc :: còn 1 ; An ghi :: 0 ; - Bình ghi :: 0 | !1 ghế, 2 vé, không báo lỗi
lock / Một câu lệnh | UPDATE … WHERE con > 0 | + An :: trừ được 1 dòng ; Còn lại :: 0 ; - Bình :: trừ được 0 dòng | 0 dòng nghĩa là hết ghế
lock / Version | Ghế 12A | An, Bình cùng đọc :: version 5 ; + An lưu, WHERE v = 5 :: thành 6 ; - Bình lưu, WHERE v = 5 :: 0 dòng | Bình phải đọc lại rồi làm lại
lock / Mức cách ly | Mức nào chặn lỗi gì? | Read Uncommitted :: gần như không ; Read Committed :: đọc bản nháp ; Repeatable Read :: đọc lại ra số khác ; Serializable :: mọi lỗi | Mức dưới chặn luôn lỗi mức trên
lock / Chờ nhau | Ai giữ, ai chờ | - An :: giữ ghế 1, chờ ghế 2 ; - Bình :: giữ ghế 2, chờ ghế 1 ; Database :: hủy lệnh của Bình | Ai cũng khóa ghế 1 trước là hết kẹt
files / Kho file | Một dòng trong database | Tên :: anh-meo.jpg ; Nặng :: 5 MB ; Người tải :: An ; Chỗ cất :: anh/2026/7f3a.jpg | 5 MB ở kho, database giữ vài chữ
files / Tải thẳng | Đường link tạm | Chỉ cho file :: anh/2026/7f3a.jpg ; Chỉ được :: tải lên ; Hết hạn :: sau 5 phút | Server chỉ ký, không bê file
files / File độc | Kiểm tra meo.jpg | Đuôi file :: .jpg ; - Ruột thật :: virus ; Trạng thái :: CHỜ DUYỆT | !Đừng tin tên file
api / Đúng động từ | Gọi hai lần thì sao? | + GET /orders/5 :: chỉ xem ; + PUT /orders/5 :: vẫn một đơn ; + DELETE /orders/5 :: đã xóa ; - POST /orders :: thành hai đơn | Chỉ POST là phải cẩn thận
api / Lỗi cho rõ | Câu trả lời lỗi tốt | status :: 409 ; code :: ORDER_SHIPPED ; detail :: Đơn đã giao, không hủy được ; traceId :: 7f3a | Người gọi biết phải làm gì tiếp
api / Phân trang | GET /orders?limit=20 | items :: 20 đơn ; next :: sau đơn 1004 ; Hỏi 10.000 đơn :: vẫn chỉ trả 100 | Luôn có giới hạn trên
api / gRPC | File order.proto | Hàm :: LayDon ; Gửi vào :: id kiểu số ; Trả về :: đơn hàng ; + Máy sinh ra :: code cho hai bên | Sửa .proto là hai bên cùng biết
queue / Thả vào queue | Trong hàng đợi | email đơn 1022 :: đang làm ; email đơn 1023 :: chờ ; + email đơn 1024 :: vừa vào | Khách đã có trả lời sau 50 ms
queue / Giao hai lần | Email đơn 1024 | + 10:00:01 :: gửi xong ; - 10:00:02 :: worker chết ; 10:00:32 :: giao lại ; - 10:00:33 :: gửi lần hai | !Khách nhận hai email
queue / Thêm worker | Việc còn tồn: 4.000 | Vào :: 100/giây ; - 1 worker làm 100/giây :: không vơi ; + 2 worker làm 200/giây :: vơi 100/giây | Sau 40 giây là hết việc tồn
queue / Message độc | Email sai địa chỉ | Lần 1 :: lỗi, chờ 1 giây ; Lần 2 :: lỗi, chờ 5 giây ; … ; - Lần 5 :: lỗi, để riêng | Việc phía sau chạy tiếp
kafka / Chia hàng | Topic “đơn hàng” | Partition 0 :: đơn 1, 4, 7 ; Partition 1 :: đơn 2, 5, 8 ; Partition 2 :: đơn 3, 6, 9 | Đơn mới luôn nối vào cuối hàng
kafka / Giữ thứ tự | Trong Partition 1 | Đơn 2 :: tạo ; Đơn 5 :: tạo ; Đơn 2 :: trả tiền ; Đơn 2 :: hủy | Đơn 2 nằm một hàng nên đúng thứ tự
kafka / Đánh dấu | Sổ của Consumer 1 | + 124 :: xong ; + 125 :: xong, đã ghi sổ ; 126 :: đọc tiếp từ đây | Chết rồi bật lại vẫn biết chỗ
kafka / Bị trùng | Bảng ID đã xử lý | + sk-1022 :: xong ; + sk-1023 :: xong ; + sk-1024 :: xong ; - sk-1024 tới lần 2 :: bỏ qua | Kho chỉ trừ một lần
kafka / Outbox | Chung một transaction | + Bảng orders :: đơn 1024 ; + Bảng outbox :: “đơn 1024 tạo” ; Đã gửi Kafka :: chưa | Còn dòng “chưa” thì gửi tiếp
realtime / Nối lại | Tin của đơn 1024 | + 40 :: đã nhận ; - 41 :: lỡ lúc mất mạng ; - 42 :: lỡ lúc mất mạng ; Khách báo :: số cuối là 40 | Server gửi bù 41 và 42
realtime / Còn sống không | Sổ nhịp tim | + An :: 5 giây trước ; + Bình :: 20 giây trước ; - Chi :: 70 giây trước | Chi trượt hai nhịp: đóng kết nối
realtime / Nhiều server | Ai đang nối ở đâu? | Bạn :: Server 1 ; Bạn của bạn :: Server 2 ; Kênh chung :: “Chào nhé” | Server 2 giữ người kia nên Server 2 gửi
failover / Mấy số chín | Mỗi tháng được ngừng | 99% :: 7,2 giờ ; 99,9% :: 43 phút ; 99,99% :: 4 phút ; - 99,9% × 99,9% :: 86 phút | Nối tiếp thì thời gian hỏng cộng lại
failover / Đủ sức gánh | Một máy chết thì sao? | - 2 máy, mỗi máy 70% :: còn lại 140% ; + 2 máy, mỗi máy 50% :: còn lại 100% ; + 3 máy, mỗi máy 65% :: còn lại 98% | Dự phòng phải tính cả lúc hỏng
failover / RTO và RPO | Sự cố lúc 10:00:00 | Bản sao có tới :: 9:59:57 ; - Mất dữ liệu (RPO) :: 3 giây ; Chạy lại lúc :: 10:01:00 ; - Ngừng (RTO) :: 1 phút | Hỏi sếp hai số này trước
failover / Bốn mức | Bao lâu thì dậy? | Chỉ có backup :: 1 ngày ; Giữ sẵn dữ liệu :: vài chục phút ; Chạy sẵn bản nhỏ :: vài phút ; Hai nơi cùng chạy :: vài giây | Càng nhanh càng đắt
ratelimit / Cửa sổ | Tối đa 100 mỗi phút | 10:00:59 :: 100 lần, cho qua ; 10:01:00 :: đếm lại từ 0 ; - 10:01:01 :: 100 lần, cho qua | !200 lần trong 2 giây vẫn lọt
ratelimit / Token bucket | Xô 20, mỗi giây thêm 10 | Giây 0 :: gọi 20, còn 0 ; Giây 1 :: thêm 10 ; + Gọi 15 :: 10 lần được ; - 5 lần còn lại :: 429 | Bùng ngắn được, kéo dài thì không
ratelimit / Nhiều gateway | An được gọi 10 lần | - Mỗi cửa đếm riêng :: 10 + 10 = 20 ; + Đếm chung ở Redis :: an = 10 | Vào cửa nào cũng đúng 10
ratelimit / Đếm theo gì | Mỗi cách hở chỗ nào? | - Theo IP :: oan cả công ty ; - Theo tài khoản :: bot tạo nhiều nick ; + Đếm cả hai :: ít oan, ít lọt | Đăng nhập sai thì đếm cả hai
retry / Không rõ kết quả | Hết 3 giây, đối tác đang ở đâu? | Chưa nhận :: gọi lại được ; Đang làm :: phải chờ ; - Đã trừ tiền :: gọi lại là trừ đôi | !Ba khả năng, phải hỏi lại
retry / Nhân lên | Một cú bấm | App gọi Order :: 3 lần ; Order gọi Payment :: 9 lần ; - Payment gọi ngân hàng :: 27 lần | !Chỉ một tầng được thử lại
retry / Backoff | Lịch thử lại của hai khách | Lần 1 :: 1,3 giây và 1,8 giây ; Lần 2 :: 2,1 giây và 2,7 giây ; Lần 3 :: 4,6 giây và 4,2 giây | Lệch nhau nên không dồn cục
retry / Hạn chót | Khách chỉ chờ 5 giây | App đã dùng :: 3,8 giây ; Còn cho đối tác :: 1,2 giây ; - Quá 1,2 giây :: dừng hết | Mọi tầng cùng biết để dừng
observe / Bốn chỉ số | Bảng theo dõi | Độ trễ p95 :: 2,1 giây ; + Request :: 300/giây ; + Lỗi :: 0,2% ; - Pool database :: đầy 90% | !Sắp hết kết nối database
observe / Trace | Trace 7f3a, tổng 2,1 giây | Gateway :: 0,05 giây ; Order :: 0,15 giây ; - Database :: 1,9 giây | Sửa database trước
observe / Log cho máy đọc | Một dòng log tốt | trace :: 7f3a ; donHang :: 1024 ; ketQua :: HET_HANG ; ms :: 82 | Gõ 1024 là ra cả câu chuyện
observe / Ngân sách lỗi | 30 ngày, 1 triệu request | Được phép lỗi :: 1.000 ; Đã dùng :: 360 ; + Còn lại :: 640 | Còn thì cứ ra tính năng mới
micro / Cắt ở đâu | Thêm “mã giảm giá” phải sửa | - Cắt theo tầng :: giao diện, xử lý, dữ liệu ; + Cắt theo việc :: chỉ Order | Sửa ít nơi là cắt đúng
micro / Dữ liệu của người khác | Đơn 1024 tự giữ bản chép | Mã món :: 42 ; + Tên lúc mua :: Giày chạy ; + Giá lúc mua :: 500k | 20 món, 0 lần gọi sang Product
micro / Cái giá | Một việc, hai kiểu gọi | + Gọi hàm :: 0,001 ms ; - Gọi qua mạng :: 1-10 ms ; - Mạng có thể :: chậm, mất, trùng | Tách ra là phải lo thêm ba thứ này
discovery / Đăng ký | Danh bạ | + payment 1 :: 10.0.0.5, 3 giây trước ; + payment 2 :: 10.0.0.9, 8 giây trước | 10 giây báo một lần
discovery / Danh bạ cũ | Danh bạ nói một đằng | - payment 1 :: ghi còn sống, thật ra chết ; + payment 2 :: còn sống ; Gạch tên sau :: 30 giây | !30 giây này bên gọi tự lo
discovery / Sẵn sàng chưa | Trượt thì chuyện gì xảy ra? | Readiness trượt :: ngừng gửi khách ; - Liveness trượt :: khởi động lại ; Pod 1 lúc này :: đang nạp, chưa nhận | Đừng cho liveness hỏi database
saga / Saga | Đi tới, rồi đi lùi | + 1. Tạo đơn :: ngược lại: hủy đơn ; + 2. Trừ tiền :: ngược lại: hoàn tiền ; - 3. Giữ hàng :: hết hàng | Hỏng ở 3 thì lùi 2, rồi 1
saga / Đang dở dang | Đơn 1024 qua từng giây | 10:00:00 :: ĐANG XỬ LÝ ; 10:00:01 :: đã trừ tiền ; - 10:00:02 :: hết hàng, hoàn tiền ; 10:00:03 :: ĐÃ HỦY | Khách không thấy “thành công” hụt
saga / Hai kiểu | Chọn kiểu nào? | Tự phối hợp :: 2-3 bước ; Có người chỉ huy :: nhiều bước ; Muốn biết đơn kẹt đâu :: hỏi người chỉ huy | Ít bước thì đừng làm phức tạp
saga / Outbox | Bảng outbox | + Đơn 1022 tạo :: đã gửi ; + Đơn 1023 tạo :: đã gửi ; Đơn 1024 tạo :: chưa gửi | App chết thì dòng này vẫn còn
stream / Cửa sổ | Doanh thu mỗi 5 phút | 10:00-10:05 :: 12 triệu ; 10:05-10:10 :: 9 triệu ; 10:10-10:15 :: đang cộng | Mỗi khúc ra một con số
stream / Ba cửa sổ | Bây giờ là 10:07 | Cố định :: 10:05 đến 10:10 ; Trượt :: 10:02 đến 10:07 ; Phiên của An :: 9:58 tới khi nghỉ | Báo cáo, cảnh báo, hành vi khách
stream / Tới muộn | Đơn đặt 10:04, tới 10:07 | - Tính theo giờ tới :: khúc 10:05, sai ; + Tính theo giờ đặt :: khúc 10:00, đúng ; Chốt khúc 10:00 lúc :: 10:07 | Chờ thêm 2 phút để kịp nhận
stream / Nhớ dở dang | Bản lưu gần nhất | Đang đếm :: 4.812 ; + Bản lưu :: 4.750 ; Đọc lại :: 62 đơn | 4.750 + 62 = 4.812, không sót
jwt / Băm chậm | Bảng users | An :: $2a$12$Kx9… ; Bình :: $2a$12$Qm3… ; Mỗi lần thử :: 0,3 giây | Lộ bảng này cũng khó đọc ngược
jwt / JWT | Bên trong một token | Header :: thuật toán ký ; Payload :: tôi là An, tới 10:15 ; + Chữ ký :: đúng khóa mới ra | !Ai cũng đọc được, đừng để bí mật
jwt / Chọn cái nào | So hai cách | Session: thu hồi :: ngay ; Session: mỗi request :: hỏi kho chung ; JWT: thu hồi :: chờ hết hạn ; JWT: mỗi request :: tự soi chữ ký | Một web, một backend: session
jwt / Hai token | Hai thẻ của An | Thẻ ngắn :: 15 phút, đi kèm request ; Thẻ dài :: 30 ngày, chỉ để đổi ; + Khóa An lại :: hủy thẻ dài | Lộ thẻ ngắn chỉ hại 15 phút
jwt / Lớp thứ hai | Kẻ gian có gì? | - Mật khẩu của An :: có ; + Mã 6 số trên điện thoại :: không có | Thiếu một thứ là không vào được
authz / Theo vai trò | Vai trò và quyền | Nhân viên :: tạo đơn ; Quản lý :: tạo đơn, duyệt đơn ; An là :: quản lý | Code hỏi “được duyệt đơn không?”
authz / Theo dữ liệu | Bạn xin xem đơn | + /orders/5 :: của bạn, 200 ; - /orders/6 :: của Bình, 404 | Kiểm tra chủ đơn ở mọi lần đọc
authz / Nhiều công ty | Bảng hóa đơn dùng chung | + HĐ 01, công ty A :: 5 triệu ; - HĐ 02, công ty B :: 9 triệu ; + HĐ 03, công ty A :: 2 triệu | A chỉ được thấy 01 và 03
authz / Test quyền | API duyệt đơn | + Quản lý :: 200 ; - Nhân viên :: 403 ; - Chưa đăng nhập :: 401 ; - Quản lý công ty khác :: 404 | Thử cả ba dòng bị cấm
crypto / Ba việc khác nhau | Dùng cái nào? | Số thẻ ngân hàng :: mã hóa ; Mật khẩu :: băm ; Token JWT :: ký | Cần đọc lại thì mới mã hóa
crypto / Chọn hàm băm | Thử 1 mật khẩu tốn | - SHA-256 :: gần như 0 ; BCrypt, độ khó 12 :: 0,3 giây ; + Argon2id :: 0,3 giây và nhiều RAM | Chậm với kẻ dò là tốt với bạn
crypto / Đổi khóa | Khóa nào mở cái gì? | Khóa chủ, trong Vault :: mở khóa con ; Khóa con 1 :: đơn năm 2025 ; Khóa con 2 :: đơn năm 2026 | Đổi khóa chủ: chỉ gói lại hai khóa con
crypto / Secret | Mật khẩu database nằm đâu? | - Trong code :: lên Git, coi như lộ ; Biến môi trường :: đỡ hơn ; + Vault :: chạy mới xin, có ghi sổ | Đã lên Git thì phải đổi ngay
testing / Unit test | Các ca cần thử | + Giỏ 500k :: giảm 50k ; + Giỏ 499k :: không giảm ; + Giỏ 0 đồng :: không giảm ; + Giỏ âm :: báo lỗi | Thử đúng ngưỡng, không chỉ ca đẹp
testing / Hai người cùng lúc | 50 luồng mua ghế 12A | + Mua được :: 1 ; Báo hết :: 49 ; Vé trong database :: 1 | Ra 2 vé là khóa đang hỏng
testing / Lúc đỏ lúc xanh | Vì sao lúc đỏ lúc xanh? | - sleep(1000) :: máy chậm là trượt ; - Dùng chung dữ liệu :: test khác sửa mất ; - Lấy giờ hiện tại :: chạy lúc 0 giờ là hỏng | Sửa hoặc tách ra, đừng bấm chạy lại
testing / Test tải | Tăng dần khách giả | + 200 khách :: 80 ms ; + 1.000 khách :: 180 ms ; 1.500 khách :: 600 ms ; - 2.000 khách :: 4 giây | Quá 1.500 là độ trễ vọt lên
cicd / Pipeline nhanh | Từ 40 phút còn 8 phút | Biên dịch :: 1 phút ; Unit test :: 1 phút ; Test với database :: 6 phút, song song | Hỏng sớm thì biết sớm
cicd / Rolling | Ai đang chạy bản nào? | + Server 1 :: bản mới, khỏe ; Server 2 :: bản cũ, đang rút ra ; Khách :: không biết gì | Hai bản cùng chạy một lúc
cicd / Canary | So hai bản | + Bản cũ, 95% khách :: lỗi 0,1% ; + Bản mới, 5% khách :: lỗi 0,1% ; - Nếu bản mới lỗi 2% :: rút về ngay | Ngang nhau: tăng dần lên 25%
cicd / Đổi cột an toàn | Đổi sdt thành phone | Lần 1 :: thêm cột phone ; Lần 2 :: ghi cả hai, chép cũ sang ; Lần 3 :: chỉ đọc phone ; Lần 4 :: xóa cột sdt | Lúc nào cũng lùi được một bước
hldlld / Chia thời gian | 45 phút chia thế nào? | Hỏi yêu cầu :: 5 phút ; Ước lượng :: 5 phút ; Vẽ khung :: 10 phút ; + Đào sâu :: 20 phút ; Điểm yếu :: 5 phút | Chỗ ăn điểm là 20 phút đào sâu
hldlld / Yêu cầu ẩn | Biến thành con số | Nhanh cỡ nào? :: p95 dưới 300 ms ; Ngừng bao lâu? :: 43 phút/tháng ; Mất dữ liệu? :: không mất đơn nào | Có số mới chọn được kiến trúc
hldlld / API và bảng | Ba API, ba bảng | POST /orders :: bảng orders ; GET /orders/5 :: bảng order_items ; POST /payments :: bảng payments | Ô nào không phục vụ API thì bỏ
hldlld / Vẽ trạng thái | Từ đâu được sang đâu? | + MỚI :: ĐÃ TRẢ TIỀN, HỦY ; + ĐÃ TRẢ TIỀN :: ĐANG GIAO, HOÀN TIỀN ; + ĐANG GIAO :: XONG ; - XONG :: không quay lại | Code từ chối mọi bước khác
shorturl / Sinh mã | Đổi 125 sang hệ 62 | 125 ÷ 62 :: 2, dư 1 ; Ghép lại :: 21 ; Link ngắn :: shop.vn/21 | 7 ký tự chứa 3.500 tỷ link
shorturl / Mở link | Trong Redis | + 21 :: shop.vn/giay-42 ; + aZ9 :: shop.vn/sale ; - zzz :: không tồn tại | Mã sai cũng nhớ, để chống dò
shorturl / 301 hay 302 | Một người bấm 3 lần | 301 :: mình đếm được 1 ; + 302 :: mình đếm được 3 | Cần thống kê thì 302
feed / Phát lúc đăng | An đăng bài 8842 | + Hòm thư Bình :: 8842, 8830, 8817 ; + Hòm thư Chi :: 8842, 8839, 8801 ; … :: đủ 300 người | Chỉ chép mã bài, không chép nội dung
feed / Cấu trúc dữ liệu | feed:binh trong Redis | + 8842 :: 10:05 ; 8830 :: 9:40 ; 8817 :: 9:12 ; - Bài thứ 501 :: bỏ | Xếp theo giờ, giữ 500 bài
feed / Cuộn mãi | Vừa có bài mới chen vào đầu | - Xin “trang 2” :: lại thấy 8841 ; + Xin “sau bài 8841” :: 8830, 8817… | Nhớ bài cuối, đừng nhớ số trang
chat / Khác server | Ai đang ở server nào? | An :: Server 1 ; Bình :: Server 2 ; Tin :: An gửi Bình: “Tối nay ăn gì?” | Đẩy vào kênh của Server 2
chat / Lưu ở đâu | Cuộc An và Bình | 126 :: An: Tối nay ăn gì? ; 127 :: Bình: Bún chả nhé ; 128 :: An: 7 giờ | 50 tin cuối nằm sát nhau
chat / Nhiều thiết bị | Bình có hai máy | Điện thoại đã nhận :: tới 128 ; Máy tính đã nhận :: tới 125 ; + Bình đã đọc :: tới 128 | Nhận theo máy, đọc theo người
idem / Lần đầu | Bảng mã thanh toán | + abc :: xong, đã trừ 200k ; Kết quả lưu kèm :: “Thành công” ; Mã :: không được trùng | Mã và kết quả nằm cùng một dòng
idem / Lần sau | Khách bấm lần 2 | Mã gửi lên :: abc ; + Trong bảng :: abc, xong ; Trả lại :: “Thành công” ; + Trừ thêm :: 0 đồng | Bấm mười lần vẫn trừ một lần
idem / Cùng một lúc | Cách nhau 5 mili giây | + Lần 1 ghi abc :: được, đang làm ; - Lần 2 ghi abc :: trùng mã ; Lần 2 nhận :: 409, thử lại sau | Chỉ một lần được chạy
idem / Mã bị dùng lại | Cùng mã abc | Lần trước :: 200.000 đồng ; - Lần này :: 500.000 đồng ; Trả về :: báo lỗi | !Khác nội dung thì không trả kết quả cũ
breaker / CLOSED | Sổ 20 lần gọi gần nhất | + Thành công :: 19 ; - Lỗi :: 1 ; Tỉ lệ lỗi :: 5% ; Ngưỡng ngắt :: 50% | 5% dưới 50%: vẫn cho qua
breaker / OPEN | Sổ 20 lần gọi gần nhất | + Thành công :: 8 ; - Lỗi :: 12 ; - Tỉ lệ lỗi :: 60% ; Ngưỡng ngắt :: 50% | !Ngắt mạch, trả lời khách ngay
breaker / HALF-OPEN | Thả 3 request đi dò | + Dò 1 :: OK ; + Dò 2 :: OK ; + Dò 3 :: OK | Cả ba đều ổn: nối mạch lại
breaker / Lỗi nào tính | Tính vào sổ hay không? | - Quá giờ :: tính ; - Mất kết nối :: tính ; - 500, 503 :: tính ; + 400, sai số thẻ :: không tính | Chỉ tính lỗi do bên kia hỏng
flashsale / Trừ kho | Trong Redis | con_hang :: 38 → 37 ; + da_mua :: thêm An ; - Khi về 0 :: báo hết hàng | Kiểm tra và trừ trong một lần
flashsale / Xếp hàng | Đơn trong Kafka | + Đơn 1, An :: đã ghi database ; Đơn 2, Bình :: worker đang ghi ; … ; Đơn 100, Chi :: đang chờ | 50.000 người bấm, database nhận 100 đơn
flashsale / Đối chiếu | Cộng lại phải bằng 100 | Còn trong Redis :: 12 ; Đang giữ chỗ :: 8 ; Đã bán, database :: 80 | 12 + 8 + 80 = 100, khớp
git-khu / Ba khu vực | File nào đang ở đâu? | Đang sửa :: Cart.java ; + Đã chọn (add) :: Order.java ; Đã cất (commit) :: User.java | commit chỉ lấy file đã chọn
git-khu / git status | Màu trong git status | + Xanh :: 2 file, đã chọn ; - Đỏ :: 3 file, chưa chọn | commit bây giờ chỉ cất 2 file xanh
git-commit / Lời nhắn | Dở và tốt | - Dở :: fix ; - Dở :: ok roi ; + Tốt :: Chặn đặt trùng khi bấm 2 lần | Đọc là biết commit làm gì
git-commit / Đừng commit | File .gitignore | target/ :: file build ; .env :: mật khẩu ; node_modules/ :: thư viện | Mật khẩu lỡ lên rồi thì phải đổi
git-nhanh / Nhánh là gì | Nhãn dán vào commit | main :: commit B ; + tinh-nang :: commit B, vừa dán ; HEAD :: vẫn đứng ở main | Tạo nhánh chỉ là thêm một nhãn
git-remote / Bị từ chối | Hai bên đang khác nhau | Trên GitHub :: A, B, X của bạn cùng nhóm ; Máy bạn :: A, B, C | !Thiếu X: pull về rồi mới push
git-merge / Xung đột | Trong file bị xung đột | <<<<<<< HEAD :: ; gia = 90 :: nhánh bạn đang đứng ; ======= :: ; gia = 80 :: nhánh gộp vào ; >>>>>>> :: | Chọn một giá, xóa cả ba dòng dấu
git-merge / Gọn lịch sử | git rebase -i HEAD~5 | pick :: Thêm giảm giá ; fixup :: fix ; fixup :: fix 2 ; fixup :: ok roi | 5 commit vụn gộp thành 1
git-pr / Ba kiểu gộp | Main nhận được gì? | Merge commit :: đủ commit + 1 nút nối ; Squash :: 1 commit gọn ; Rebase :: đủ commit, thẳng hàng | Cả nhóm chọn một kiểu
git-undo / Ba kiểu reset | Gỡ commit cuối, code còn không? | + --soft :: còn, đã chọn ; + --mixed :: còn, chưa chọn ; - --hard :: mất sạch | !Chưa chắc thì đừng dùng --hard
git-undo / Bảng chọn | Muốn bỏ cái gì? | File đang sửa :: git restore ; File đã add :: restore --staged ; Commit chưa push :: git reset ; Commit đã push :: git revert | Đã push thì không xóa, chỉ ghi ngược
git-cuu / Reflog | git reflog | HEAD@{0} :: reset --hard, lỡ tay ; + HEAD@{1}, e4f5 :: commit E ; HEAD@{2} :: commit D | git branch cuu e4f5 là lấy lại được
git-cuu / Bisect | 100 commit, tìm 1 cái lỗi | Lần 1 :: còn 50 ; Lần 2 :: còn 25 ; Lần 3 :: còn 13 ; + Lần 7 :: còn 1 | 7 lần thử thay vì 100
git-release / Đánh số | v1.4.2 | 1 :: đổi lớn, có thể hỏng bên dùng ; 4 :: thêm tính năng, vẫn hợp ; 2 :: chỉ sửa lỗi | Sửa lỗi xong thành v1.4.3
`;
