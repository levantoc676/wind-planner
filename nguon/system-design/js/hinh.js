/* Chữ và số nằm ngay trên hình, mỗi dòng một bước: số liệu từng khối | việc đang diễn ra trên từng đường | nguyên nhân → kết quả.
   Số liệu của khối giữ nguyên sang bước sau cho tới khi viết lại; "s -" để bỏ. Số chỉ để minh họa. */
window.HINH={};
HINH.request=`
u 1 khách; s CPU 20%; db CPU 15% | u>s Mở shop.vn | Khách bấm mở trang → Request đi qua nhiều chặng → Trang hiện sau 4 giây
d Trả lời 30 ms | u>d shop.vn ở IP nào? | Máy chỉ hiểu số IP → Hỏi danh bạ DNS → Nhận về 203.0.113.10
| u>s Bắt tay TCP, TLS | Hai bên chào nhau → Thống nhất khóa mã hóa → Mất thêm 60 ms
| u>s 40 request, 1 kết nối | Bắt tay xong thì giữ lại → 40 request dùng chung → Khỏi chào lại 40 lần
s CPU 25%; db CPU 20% | u>s GET /san-pham; s>db SELECT sản phẩm | Khách mở trang sản phẩm → Server hỏi database 40 ms → Trả về sau 60 ms
s CPU 40%, 200/200 thread; db 10/10 kết nối | u>s GET /san-pham; s>db Mượn 1 kết nối | 10 kết nối đều có người dùng → Request sau đứng chờ → Chậm dù CPU mới 40%
s CPU 15%, 200/200 thread; db CPU 98% | u>s Vẫn bấm mở trang; s>db Đọc cả 5 triệu dòng | Query thiếu index → Database đọc cả bảng 3 giây → Khách nào cũng phải chờ
u 1 khách; s CPU 30%; db CPU 20% | u>s Xin CSS, JS, ảnh | HTML về trước → Thấy cần thêm 40 file → Tải đủ mới hiện trang
s CPU 10% | u>s Ảnh này đổi chưa? | File đã lưu trong máy khách → Server chỉ đáp “chưa đổi” → Lần sau mở gần như ngay
s CPU 25%; db CPU 20% | u>s GET /san-pham; s>db SELECT sản phẩm | Mở DevTools, thẻ Network → Xem từng chặng mất bao lâu → 140/180 ms nằm ở database
| u>s HTTP qua TLS; s>db Query dữ liệu | Hỏi DNS ra IP → Bắt tay, gửi request → Server xử lý rồi trả trang`;
HINH.latency=`
u 200 người/giây; s CPU 20%; db CPU 15% | u>s Xem sản phẩm; s>db Tìm sản phẩm | Mỗi người chờ 50 ms: độ trễ → Mỗi giây xong 200 người: throughput
s CPU 50% | u>s 200 request/giây; s>db Mỗi query 0,5 giây | 200 request mỗi giây → Mỗi cái mất 0,5 giây → Lúc nào cũng có 100 cái đang chạy
u 950 người/giây; s CPU 95%, Sức chứa 1.000/giây; db CPU 60% | u>s Cùng bấm mua lúc 0 giờ | 950 người cùng bấm mua mỗi giây → Server gần kín chỗ, CPU 95% → Người mới xếp hàng, chờ 4 giây
u 500 người/giây; s CPU 50%; db CPU 40% | u>s 99 nhanh, 1 chậm; s>db Tìm sản phẩm | 99 người chờ 50 ms → 1 người chờ 5 giây → Trung bình 100 ms, che mất người đó
u 200 người/giây; s CPU 45%; db CPU 70% | u>s Mở trang chủ; s>db Gọi 100 lần | Một trang gọi 100 nơi → Mỗi nơi 1% bị chậm → 63% lượt mở trang dính chậm
u 500 người/giây; s CPU 50%; db CPU 40% | u>s Xem sản phẩm; s>db Tìm sản phẩm | Ghi thời gian từng request → Gộp hết lại rồi mới tính p99 → Tách riêng request lỗi
u 1.900 người/giây; s CPU 48%; s2 CPU 48%; db CPU 65% | u>s Nửa số khách; u>s2 Nửa còn lại; s>db Query 40 ms; s2>db Query 40 ms | Thêm server thứ hai → Phục vụ gấp đôi người → Mỗi query vẫn mất 40 ms
u 500 người/giây; s CPU 60%; s2 -; db CPU 55% | u>s Mở trang đơn hàng; s>db 3 query cùng lúc | Khách 100, đơn 200, gợi ý 150 ms → Chạy cùng lúc → Chờ 200 ms thay vì 450 ms
u 4.000 đơn/giây; s CPU 55%; db CPU 30% | u>s Gửi từng đơn; s>db 100 đơn mỗi lần | Gom đủ 100 đơn → Ghi database một lần → Ghi nhiều hơn, đơn đầu chờ lâu hơn
u 1.900 người/giây; s CPU 48%; s2 CPU 48%; db CPU 65% | u>s Nửa số khách; u>s2 Nửa còn lại; s>db Tìm sản phẩm; s2>db Tìm sản phẩm | Một người đã chậm: sửa query, thêm cache → Đông mới chậm: tìm chỗ hết sức`;
HINH.cache=`
u 5.000 người/giây; s CPU 55%; db CPU 92% | u>s Mở trang giày hot; s>db 5.000 query giống nhau | 5.000 người cùng xem một đôi giày → App hỏi database 5.000 lần y hệt → Database CPU 92%
u 1 người đầu tiên; s CPU 10%; c RAM 5%; db CPU 5% | u>s Mở trang giày hot; s>c Có giày này chưa?; s>db Đọc giày | Redis chưa có → App đọc database → Cất vào Redis cho người sau
u 5.000 người/giây; s CPU 35%; c CPU 12%; db CPU 3% | u>s Mở trang giày hot; s>c Lấy giày | Người thứ hai trở đi → Redis trả lời trong 2 ms → Database gần như rảnh
c CPU 12%, 4.950 lượt/giây; db CPU 6% | u>s Mở trang sản phẩm; s>c 99 lượt đọc; s>db 1 lượt đọc | Cứ 100 lượt đọc → 99 lượt Redis lo → Database chỉ còn 50 query/giây
c TTL 10 phút | u>s Mở trang giày hot; s>c Lấy giày; s>db Hết hạn mới hỏi | Key sống 10 phút → Hết giờ Redis tự xóa → Lần đọc sau lấy bản mới
c TTL 10 phút; db CPU 6% | u>s Xem giá giày; s>c Đọc giá cũ; s>db Sửa giá 80k | Shop giảm còn 80k → Redis vẫn giữ 100k → Khách thấy giá cũ
u 1 chủ shop; c RAM 40% | s>db ① Ghi giá 80k; s>c ② Xóa key giày | Ghi database trước → Xóa key trong Redis → Người xem sau lấy đúng 80k
u 2 người cùng sửa giá | s>db A ghi 80k, B ghi 70k; s>c B ghi 70k, A ghi 80k | A và B sửa cùng lúc → Lệnh của A tới Redis trễ → Redis giữ 80k, đúng phải là 70k
u 5.000 người/giây; c RAM 100% | u>s Xem nhiều sản phẩm; s>c Cất key mới; s>db Đọc lại key bị xóa | Redis đầy RAM → Bỏ key ít dùng nhất → Có chỗ cho key mới
u 1 kẻ phá, 2.500 lần/giây; s CPU 70%; c CPU 20%; db CPU 95% | u>s Xem sản phẩm số -1; s>c Có -1 không?; s>db Tìm -1 | Gọi liên tục mã không tồn tại → Redis không bao giờ có → Lần nào cũng đánh thẳng database
u 5.000 người/giây; s CPU 90%; c CPU 15%; db CPU 100% | u>s Mở trang giày hot; s>db 5.000 query cùng lúc | Key giày hot vừa hết hạn → 5.000 người cùng miss → Database CPU 100%
c Mất 100.000 key; db CPU 100% | u>s Xem đủ loại sản phẩm; s>c Key nào cũng mất; s>db Đọc lại tất cả | 100.000 key cùng TTL 1 giờ → 9 giờ hết hạn một loạt → Mọi lượt đọc dồn vào database
s CPU 60%; c -; db CPU 80% | u>s Mở trang sản phẩm; s>c Chờ tối đa 50 ms; s>db Chỉ cho 500/giây | Redis chết → App bỏ qua sau 50 ms → Giới hạn số query để giữ database
s CPU 30%; c CPU 12%; db CPU 6%; cdn Đỡ 80% lượt tải; l RAM 5% | u>cdn Tải ảnh, CSS; u>s Mở trang giày; s>l Hỏi RAM trước; s>c Rồi hỏi Redis; s>db Cuối cùng mới tới | Hỏi chỗ gần nhất trước → Không có mới đi xa hơn → Database chỉ nhận phần rất nhỏ
cdn -; l - | u>s Mở trang sản phẩm; s>c Hỏi Redis trước; s>db Miss mới đọc | Đọc cache trước → Miss thì đọc database rồi cất lại → Có TTL, sửa thì xóa key`;
HINH.kafka=`
p CPU 40%, 200/200 thread; e -; k CPU 30%; t CPU 25% | p>e Gửi email; p>k Trừ kho; p>t Cộng doanh thu | Khách đặt 1 đơn → Order gọi lần lượt 3 bên → Email sập, khách chờ 800 ms
p CPU 20%, 500 đơn/giây; h 500 tin/giây; e CPU 25% | p>h Đơn 1024 vừa tạo; h>e Gửi email; h>k Trừ kho; h>t Cộng doanh thu | Order chỉ báo một tin → Ba bên tự lấy về làm → Khách chờ còn 120 ms
| p>h Một tin; h>e Bản cho email; h>k Bản cho kho; h>t Bản cho thống kê | Queue: một việc, một người làm → Topic: một tin, mỗi nhóm nhận một bản
a 200 tin/giây; b 200 tin/giây; c 200 tin/giây | p>a Đơn 1, 4, 7; p>b Đơn 2, 5, 8; p>c Đơn 3, 6, 9 | Một topic chia ba hàng → Ba hàng nằm trên ba máy → Ghi được nhanh gấp ba
| p>a key = đơn 1; p>b key = đơn 2; p>c key = đơn 3 | Lấy mã đơn làm key → Một đơn luôn vào một hàng → Tạo, trả tiền, hủy đúng thứ tự
x CPU 60%; y CPU 30% | p>a Ghi tin; p>b Ghi tin; p>c Ghi tin; a>x Đọc; b>x Đọc; c>y Đọc | 3 partition, 2 consumer → Một người ôm 2 hàng → Người kia 1 hàng
x CPU 30%; z CPU 30%; w CPU 0% | p>a Ghi tin; p>b Ghi tin; p>c Ghi tin; a>x Đọc; b>z Đọc; c>y Đọc | 3 partition, 4 consumer → Mỗi hàng chỉ một người đọc → Người thứ 4 ngồi chơi
x -; z CPU 60%; w - | p>a Ghi tin; p>b Ghi tin; p>c Ghi tin; a>z Đọc thay; b>z Đọc; c>y Đọc | Consumer 1 chết → Kafka giao hàng 0 cho người khác → Consumer 3 làm gấp đôi
a 128 tin; x CPU 30% | p>a Ghi tin 128; a>x Đọc tin 126 | Đọc xong thì ghi lại vị trí 125 → Khởi động lại → Đọc tiếp từ 126, không mất tin
a -; b -; c - | p>b Ghi đơn 1024; b>a Chép sang; b>c Chép sang | Bản chính nhận tin → Chép sang 2 bản sao → Đủ 2 bản mới báo đã ghi
a 200 tin/giây; x CPU 30%; m CPU 25% | p>a Đơn 1024; a>x Gửi lại đơn 1024; x>m Đã xử lý chưa? | Tin 1024 tới lần hai → Tra bảng ID đã xử lý → Có rồi thì bỏ qua, kho không trừ đôi
d 1 tin hỏng | p>a Tin bị hỏng; a>x Thử 3 lần; x>d Chuyển sang DLT | Một tin hỏng chặn cả hàng → Thử 3 lần không được → Để riêng ra, hàng chạy tiếp
o CPU 30% | p>o Lưu đơn và sự kiện; o>h Gửi sau | Lưu đơn và sự kiện cùng một transaction → Chết giữa chừng vẫn còn → Tiến trình khác gửi lên Kafka
k CPU 70%; e CPU 25%; t CPU 25% | p>h Đơn mới; h>e Gửi email; h>k Đọc lại 7 ngày; h>t Cộng doanh thu | Kafka giữ tin 7 ngày → Kho sửa lỗi xong đọc lại từ đầu → Số liệu các bên lệch vài giây
a 200 tin/giây; b 200 tin/giây; c 200 tin/giây; x CPU 30%; y CPU 30%; z CPU 30% | p>a Ghi theo key; p>b Ghi theo key; p>c Ghi theo key; a>x Đọc; b>z Đọc; c>y Đọc | Order chỉ báo tin → Key giữ thứ tự từng đơn → Đọc lại thì chống trùng bằng ID`;
HINH['uoc-luong']=`
u 1 triệu người/ngày; s Chịu 200/giây | u>s Mỗi người 10 request | Đề cho:: 1 triệu người/ngày, mỗi người 10 request → Sức chứa:: 1 server chịu 200 request/giây → Cần tìm:: Mấy server? Ổ đĩa? Có cần cache?
s Chịu 200/giây | u>s Mỗi người 10 request | Việc 1:: Người × số lần bấm ÷ số giây → Việc 2:: Nhân 5 cho giờ đông nhất → Việc 3:: Chia cho sức chứa 1 máy → Việc 4:: Chỗ nào thiếu thì sửa chỗ đó
s CPU 50%, Nhận 100/giây | u>s 100 request/giây | Công thức:: Số người × số lần bấm ÷ số giây một ngày → Thay số:: 1.000.000 × 10 ÷ 100.000 → Kết quả:: 100 request/giây
u Giờ ăn trưa; s CPU 100%, Nhận 500/giây | u>s 500 request/giây | Công thức:: Trung bình × số lần đông hơn → Thay số:: 100 × 5 → Kết quả:: 500 request/giây
u 500 người/giây; s CPU 100%, Chỉ làm được 200/giây | u>s 500 tới, 300 phải chờ | Công thức:: Cần ÷ Có → Thay số:: 500 ÷ 200 = 2,5 → Kết quả:: Một máy phải gánh gấp 2,5 lần sức
l 500/giây; s CPU 63%; s2 CPU 63%; s3 CPU 63%; s4 CPU 63% | u>l 500 request/giây; l>s 125; l>s2 125; l>s3 125; l>s4 125 | Công thức:: Cao điểm ÷ (sức chứa × 70%) → Thay số:: 500 ÷ (200 × 0,7) = 500 ÷ 140 = 3,6 → Kết quả:: Làm tròn lên: 4 server
s CPU 50%; s2 CPU 50%; s3 CPU 50%; s4 CPU 50%; s5 CPU 50% | u>l 500 request/giây; l>s 100; l>s2 100; l>s3 100; l>s4 100; l>s5 100 | Công thức:: Số máy vừa tính + 1 dự phòng → Thay số:: 4 + 1 → Kết quả:: 5 server
g CPU 50%, 5 máy; db CPU 100%, Chịu 300/giây | u>g 500 request/giây; g>db 500 query/giây | Công thức:: Request/giây × số query mỗi request → Thay số:: 500 × 1 = 500, mà chỉ chịu 300 → Kết quả:: Nghẽn ở database, thêm server vô ích
c CPU 15%; db CPU 47%, Nhận 140/giây | u>g 450 đọc + 50 ghi; g>c Hỏi trước: 450 đọc; g>db 90 đọc + 50 ghi | Công thức:: Đọc × phần cache không đỡ + Ghi → Thay số:: 450 × 20% + 50 = 90 + 50 → Kết quả:: 140 query/giây, dưới mức 300
c RAM 50%; db CPU 47%, 10 triệu món | u>g Xem món ăn; g>c Món hay được xem; g>db Món ít người xem | Công thức:: Số món hay xem × kích thước → Thay số:: 10 triệu × 20% × 2 KB = 4 GB → Kết quả:: Lấy dư gấp đôi: Redis 8 GB
c -; db Ổ đĩa 55%, Mỗi ngày thêm 1 GB | u>g Đặt đơn; g>db Lưu đơn, mỗi đơn 1 KB | Công thức:: Số đơn × kích thước × số ngày × số bản → Thay số:: 1 triệu × 1 KB × 365 × 3 → Kết quả:: Khoảng 1,1 TB mỗi năm
db -; e Ảnh: 2 Gbit/giây | u>e Tải ảnh, 500 KB; u>g Tải chữ, 20 KB | Công thức:: Request/giây × dung lượng × 8 → Thay số:: 500 × 500 KB × 8 → Kết quả:: 2 Gbit/giây, quá sức: đưa ảnh sang CDN
u 1 triệu người/ngày; l 500/giây; g 5 máy, CPU 50%; c 8 GB, RAM 50%; db Ổ 2 TB, CPU 47%; e Lo phần ảnh | u>e Tải ảnh; u>l 500 request/giây; l>g Chia cho 5 máy; g>c 450 lượt đọc; g>db 140 query/giây | Server:: 500 ÷ 140, cộng 1 = 5 máy → Redis:: 4 GB, lấy dư = 8 GB → Ổ đĩa:: 1,1 TB/năm, mua 2 TB
u 10 triệu người/ngày; l 5.000/giây; g 37 máy, CPU 68%; c CPU 60%; db CPU 100%, Chịu 300/giây; e - | u>l 5.000 request/giây; l>g Chia cho 37 máy; g>c 4.500 lượt đọc; g>db 900 đọc + 500 ghi | Server:: 5.000 ÷ 140 = 36, cộng 1 = 37 máy → Database:: 4.500 × 20% + 500 = 1.400/giây → Quyết định:: Thêm server, và chia database
u Khách giả, tăng dần; l -; s CPU 95%; c - | u>s Bấm liên tục | Công thức:: Vẫn là cao điểm ÷ (sức chứa × 70%) → Thay số:: 500 ÷ (340 × 0,7) = 2,1 → Kết quả:: 3 + 1 dự phòng = 4 server
u 1 triệu request/ngày; g 12 request/giây; db 1 GB mỗi triệu dòng | u>g Chia 86.400 giây; g>db Mỗi dòng 1 KB | Tốc độ:: 1 triệu/ngày = 12/giây → Tốc độ:: 1 tỷ/ngày = 12.000/giây → Dung lượng:: 1 triệu × 1 KB = 1 GB
u 1 triệu người/ngày; g 5 máy, CPU 50%; c 8 GB, CPU 15%; db Ổ 2 TB, CPU 47% | u>g 500 request/giây; g>c 450 lượt đọc; g>db 140 query/giây | Giả sử:: 1 triệu người, 10 request mỗi người → Tính:: 100/giây, cao điểm 500, cần 5 server → Vì vậy:: Thêm Redis vì database chỉ chịu 300`;
HINH.scale=`
u 3.000 người/giây; s CPU 98%, Sức chứa 1.000/giây; db CPU 40% | u>s Cùng vào săn sale | Khách tăng gấp ba → Một server chỉ chịu 1.000/giây → CPU 98%, request xếp hàng
u 300 người/giây; s CPU 20%, 200/200 thread; db CPU 95% | u>s Mở trang đơn hàng; s>db Query chậm | Server còn rảnh CPU → Thread đứng chờ database → Thêm CPU cho server là phí tiền
u 1.500 người/giây; s CPU 45%, RAM 64 GB; db CPU 50% | u>s Mua hàng; s>db Lưu đơn | Đổi sang máy to gấp bốn → CPU còn 45% → Nhưng máy này hỏng là sập hết
u 2.000 người/giây; a CPU 40%, 1.000/giây; b CPU 40%, 1.000/giây; l 2.000/giây; db CPU 55% | u>l Mua hàng; l>a Một nửa; l>b Một nửa; a>db Lưu đơn; b>db Lưu đơn | Hai máy giống nhau → Chia đôi lượng khách → Hỏng một máy vẫn chạy
u 1 khách; l -; a CPU 40%; b CPU 40% | u>l Bấm giỏ hàng; l>a Lần 1: đã đăng nhập; l>b Lần 2: sang máy khác | Session nằm trong RAM Server 1 → Lần sau rơi vào Server 2 → Bị bắt đăng nhập lại
u 2.000 người/giây; r CPU 10%, 80.000 session | u>l Bấm giỏ hàng; l>a Một nửa; l>b Một nửa; a>r Khách này là ai?; b>r Khách này là ai? | Session để ở Redis chung → Máy nào cũng tra được → Khách sang máy nào cũng được
u 3.500 người/giây; a CPU 65%; b CPU 62% | u>l Giờ cao điểm; l>a Chia đều; l>b Chia đều; a>r Tra session; b>r Tra session | CPU vượt 70% → Tự bật thêm máy → Vắng khách thì tự tắt bớt
u 20.000 người/giây; a CPU 15%, 10 kết nối; b CPU 15%, 10 kết nối; db CPU 97%, 200/200 kết nối | u>l Săn sale; l>a Chia cho 20 máy; l>b Chia cho 20 máy; a>db Xin kết nối; b>db Xin kết nối | 20 server × 10 kết nối = 200 → Database hết chỗ nối → Server rảnh mà vẫn phải chờ
u 10.000 người/giây; a CPU 50%; b CPU 50%; r CPU 25% | u>l Đông gấp 10; l>a Chia đều; l>b Chia đều; a>r Đọc cache; b>r Đọc cache | Đo xem nghẽn ở đâu → Sửa query, thêm cache trước → Rồi mới thêm máy`;
HINH.lb=`
u 3.000 người/giây; a CPU 98%; b CPU 2%; c CPU 2% | u>a Tất cả vào một địa chỉ | Khách chỉ biết Server 1 → 3.000 người dồn vào đó → Hai máy kia ngồi chơi
l 3.000/giây; a CPU 45%, 1.000/giây; b CPU 45%, 1.000/giây; c CPU 45%, 1.000/giây | u>l Vào shop.vn; l>a Một phần ba; l>b Một phần ba; l>c Một phần ba | Khách chỉ biết load balancer → Nó chia đều cho ba máy → Mỗi máy CPU 45%
a CPU 45%, 16 CPU; b CPU 45%, 8 CPU; c CPU 45%, 8 CPU | u>l Vào shop.vn; l>a Request 1 và 2; l>b Request 3; l>c Request 4 | Chia lần lượt theo vòng → Máy mạnh gấp đôi nhận gấp đôi → CPU ba máy ngang nhau
a CPU 85%, 3 việc nặng; b CPU 30%; c CPU 30% | u>l Xem hàng và xuất báo cáo; l>a Tạm bớt gửi; l>b Gửi vào đây; l>c Gửi vào đây | Server 1 đang làm 3 báo cáo nặng → Load balancer đếm việc đang dở → Request mới sang máy rảnh
u 5.400 người; a CPU 92%, 5.000 người; b CPU 8%, 200 người; c CPU 8%, 200 người | u>l Cả công ty chung một IP; l>a Cùng IP, cùng máy; l>b Vài khách lẻ; l>c Vài khách lẻ | 5.000 nhân viên ra mạng bằng một IP → IP đó luôn về Server 1 → Một máy gánh hết
u 3.000 người/giây; a CPU 60%; b CPU 60%; c CPU 0% | u>l Vào shop.vn; l>a Một nửa; l>b Một nửa; l>c Lỗi 3 lần liền | Server 3 trả lỗi 3 lần → Load balancer ngừng gửi → Hai máy còn lại gánh thay
u -; a CPU 40%; b CPU 40%; c CPU 90% | l>a Còn khỏe không?; l>b Còn khỏe không?; l>c Chưa sẵn sàng | Cứ 5 giây hỏi thăm từng máy → Máy 3 đang khởi động → Trả lời được mới cho nhận khách
u 3.000 người/giây; a CPU 45%; b CPU 45%; c CPU 45% | u>l GET /orders; l>a Đơn hàng; l>b Đơn hàng; l>c Đơn hàng | Tầng 4: chỉ nhìn IP và cổng → Tầng 7: đọc được đường dẫn /orders → Chia được theo nội dung
c CPU 25% | u>l /api và /images; l>a Gọi API; l>b Gọi API; l>c Tải ảnh | Load balancer đọc đường dẫn → /api về nhóm API → /images về nhóm giữ file
a CPU 60%; b CPU 60%; c CPU 5%, 4 request dở | u>l Vẫn mua hàng; l>a Một nửa; l>b Một nửa; c>l Trả nốt khách cũ | Báo ngừng gửi khách mới tới máy 3 → Chờ nó làm nốt 4 request → Tắt, thay bản mới, không ai bị lỗi
l -; l2 3.000/giây; a CPU 45%; b CPU 45%; c CPU 45% | u>l2 Vẫn địa chỉ cũ; l2>b Chia tiếp; l2>c Chia tiếp | Load balancer chính hỏng → Máy dự phòng nhận địa chỉ IP đó → Khách không phải đổi gì
l 3.000/giây; l2 - | u>l Vào shop.vn; l>a Một phần ba; l>b Một phần ba; l>c Một phần ba | Một địa chỉ chung → Chia đều, bỏ qua máy hỏng → Có sẵn một máy dự phòng`;
HINH.stateless=`
u 1 khách; a CPU 30%; b CPU 30% | u>l Bấm giỏ hàng; l>a Lần 1: nhận ra; l>b Lần 2: không quen | Session chỉ nằm trong RAM Server 1 → Lần sau rơi vào Server 2 → Bị đá ra màn hình đăng nhập
u 900 người/giây; a CPU 88%; b CPU 6% | u>l Mua hàng; l>a Khách cũ về máy cũ | Khách quen luôn về Server 1 → Server 1 càng ngày càng đông → Nó chết là mất hết session
a CPU 45%; b CPU 45%; r CPU 8%, 40.000 session | u>l Mua hàng; l>a Một nửa; l>b Một nửa; a>r Khách này là ai?; b>r Khách này là ai? | Session để ở kho chung → Máy nào cũng nhận ra khách → Thêm máy, tắt máy đều được
| u>l Mua hàng; l>a Một nửa; l>b Một nửa; a>r Đọc session; b>r Đọc session | Thêm thư viện Spring Session → Code vẫn gọi HttpSession như cũ → Dữ liệu tự nằm ở Redis
r - | u>l Gửi kèm JWT; l>a Một nửa; l>b Một nửa | Token ghi sẵn “tôi là An” → Server chỉ soi chữ ký → Khỏi hỏi kho chung
u 1 khách; r CPU 8% | u>l Tải ảnh lên, rồi xem lại; l>a Lưu vào ổ máy 1; l>b Xem lại: không có; a>r Xin khóa; b>r Xin khóa | Ảnh lưu ở ổ đĩa Server 1 → Lần xem sau rơi vào Server 2 → Báo không tìm thấy file
u -; a CPU 30%; b CPU 5% | a>r Xin khóa 8 giờ sáng; b>r Xin chậm hơn | 8 giờ, hai máy cùng tới giờ gửi báo cáo → Ai xin được khóa thì làm → Khách chỉ nhận một báo cáo
u 900 người/giây; a CPU 40%; b CPU 40% | a>r Giá vừa đổi; r>b Xóa giá cũ đi; u>l Xem giá; l>b Trả giá cũ | Admin đổi giá trên Server 1 → Server 2 vẫn nhớ giá cũ → Báo qua Redis để nó xóa
a -; b CPU 80% | u>l Vẫn mua hàng; l>b Dồn hết sang đây; b>r Đọc session | Tắt thẳng Server 1 → Khách dồn sang Server 2 → Không ai bị đăng xuất là đạt
a CPU 40%; b CPU 40% | u>l Mua hàng; l>a Một nửa; l>b Một nửa; a>r Đọc kho chung; b>r Đọc kho chung | Session, file, khóa để ở kho chung → Server không giữ gì riêng → Muốn thêm bao nhiêu máy cũng được`;
HINH.cdn=`
u 2.000 người/giây; s CPU 85% | u>s Tải ảnh từ Mỹ về | Khách Hà Nội, server ở Mỹ → Mỗi vòng mạng 230 ms → Trang 40 file nên rất lâu
s CPU 10%; e Đỡ 95% lượt tải | u>e Tải ảnh, CSS | Đặt bản sao ngay ở Hà Nội → Khách tải trong 20 ms → Server ở Mỹ gần như rảnh
u 1 người đầu tiên | u>e Tải ảnh giày; e>s Tôi chưa có ảnh này | CDN chưa có file → Lấy từ server gốc một lần → Giữ lại cho người sau
u 2.000 người/giây | u>e Tải app.5bf37d.js | Tên file có mã theo nội dung → Đổi code thì đổi tên → Giữ cả năm cũng không cũ
| e>s Mã 5bf37d còn đúng?; u>e Tải ảnh | File hết hạn trên CDN → Hỏi server gốc: đổi chưa? → Chưa đổi thì đáp 304, khỏi tải lại
| u>e Mở trang; e>s HTML thì luôn hỏi lại | File có mã: giữ một năm → Trang HTML: luôn hỏi lại → Trang của riêng khách: không lưu
u 10.000 người cùng lúc; s CPU 12% | u>e Cùng xin một file hết hạn; e>s Chỉ 1 người đi lấy | File hết hạn, 10.000 người đang chờ → CDN chỉ cho 1 request về gốc → Lấy xong trả cho tất cả
u 1 khách khác | u>e Mở trang đơn hàng | CDN lỡ lưu trang “Đơn của tôi” → Người sau mở cùng địa chỉ → Thấy đơn hàng của người khác
u 50.000 lượt/giây có bot; e Chặn 90%; s CPU 20% | u>e Bot tấn công; e>s Chỉ khách thật | Bot dồn 50.000 lượt mỗi giây → CDN chặn ngay ở ngoài → Server gốc chỉ thấy khách thật
u 2.000 người/giây; e Đỡ 95% lượt tải; s CPU 10% | u>e Tải ảnh, CSS, JS | Bản sao gần khách nên nhanh → Server gốc nhẹ tải → Dữ liệu riêng thì không lưu`;
HINH.sqlnosql=`
s CPU 25%; a CPU 30%; d CPU 20% | s>a Nối bảng đơn với khách; s>d Lấy cả tài liệu | SQL: bảng có cột cố định → MongoDB: mỗi bản ghi một JSON → Khác nhau ở cách tổ chức
k CPU 10% | s>a Bảng có quan hệ; s>d Tài liệu JSON; s>k Khóa → giá trị | Khóa và giá trị: Redis → Tài liệu: MongoDB → Còn loại cột rộng, đồ thị
a CPU 40% | s>a Trừ tiền và tạo đơn | Tiền, đơn, khách dính chặt nhau → Cần cùng thành công hoặc cùng hủy → Chọn SQL
a -; d CPU 25%, 3 máy | s>d Lấy sản phẩm số 88 | Áo có size, tivi có số inch → Mỗi loại một bộ thuộc tính → Tài liệu JSON rất hợp
| s>d Lấy đơn 1024 một lần | Đơn và các món luôn xem cùng nhau → Gộp chung một tài liệu → Đọc một lần là đủ
a CPU 30%; d CPU 60% | s>a Sửa 1 dòng; s>d Sửa 500 đơn | Khách đổi tên → SQL sửa một chỗ → Bản sao tên trong 500 đơn phải sửa hết
a CPU 30%; d CPU 30% | s>a Lưu cả JSON được; s>d Transaction cũng có | SQL có cột JSON, có chia máy → MongoDB có transaction → Đừng chọn theo lời đồn
d Lẫn 3 kiểu dữ liệu | s>d Đơn cũ ghi sdt; s>a Sai kiểu thì từ chối | Mỗi người ghi một tên cột → 3 năm sau phone lẫn sdt → Code phải tự dò từng kiểu
d CPU 20%; k CPU 10% | s>a Đặt hàng; s>d Xem danh mục; s>k Đang đăng nhập? | Đơn hàng cần đúng: PostgreSQL → Phiên đăng nhập cần nhanh: Redis → Mỗi thứ một chỗ hợp với nó
| s>a Tiền và đơn; s>d Danh mục; s>k Session | Hỏi dữ liệu có quan hệ chặt không → Hỏi đọc ghi kiểu nào → Không chắc thì bắt đầu bằng SQL`;
HINH.index=`
s CPU 10%; db CPU 95% | s>db Đơn của khách 88? | Không có index → Đọc từng dòng trong 5 triệu đơn → Mất 3 giây để tìm 12 đơn
db CPU 5% | s>i Khách 88 ở đâu?; i>db Tới đúng 12 dòng | Index xếp sẵn theo mã khách → Tới thẳng khách 88 → Chỉ đọc 12 dòng, 3 ms
i 5 triệu mục | s>i Rẽ 3 lần là tới; i>db Lấy dòng | Mỗi tầng loại bỏ gần hết → 5 triệu dòng chỉ cần 3-4 tầng → Bảng to gấp 100 lần chỉ thêm 1 tầng
db CPU 20% | s>i Tìm khách 88; i>db Lấy ngày, tổng tiền | Index chỉ có mã khách → Thiếu ngày và tổng tiền → Phải sang bảng 12 lần
db CPU 5% | s>i Khách 88 từ 1/12; i>db Lấy 3 dòng | Index xếp theo khách, rồi theo ngày → Nhảy tới khách 88, đi tiếp từ 1/12 → Đọc đúng 3 dòng
db CPU 35% | s>i Từ 1/12 của khách 88; i>db Lọc thêm | Để ngày đứng trước → Đọc đơn của mọi khách từ 1/12 → Rồi mới lọc ra khách 88
db CPU 25% | s>i Chỉ biết ngày; i>db Lấy dòng | Index xếp theo trạng thái trước → Chỉ hỏi theo ngày → Phải dò trong từng nhóm trạng thái
db CPU 1% | s>i Lấy ngày và tổng tiền | Cho tổng tiền nằm luôn trong index → Hỏi xong là có đủ → Khỏi sang bảng
db CPU 3% | s>i Sau đơn 8841; i>db Lấy 20 dòng | Nhớ đơn cuối của trang trước → Đi tiếp từ đó → Trang 10.000 vẫn nhanh như trang 1
db CPU 95% | s>db WHERE year(ngày) = 2026 | Bọc cột trong hàm → Index không khớp nữa → Database lại quét cả bảng
db CPU 5% | s>i EXPLAIN ANALYZE; i>db Đo thật: 3 ms | Hỏi database định làm gì → Thấy Seq Scan: đang quét bảng → Thấy Index Scan: đã dùng index
i RAM 80%; db CPU 70% | s>db Thêm 1 đơn; s>i Sửa cả 6 index | Thêm một đơn → Phải ghi thêm vào 6 index → Ghi chậm, tốn ổ đĩa
i RAM 30%; db CPU 5% | s>i Tìm theo điều kiện; i>db Lấy vài dòng | Chạy EXPLAIN xem có quét bảng không → Thêm index đúng điều kiện → Đo lại cho chắc`;
HINH.engine=`
s 1.000 đơn/giây; d Ổ đĩa 100% | s>d Ghi mỗi thứ một chỗ | Một đơn nằm rải rác nhiều nơi → Ổ đĩa phải nhảy qua nhảy lại → 1.000 đơn/giây là quá sức
r RAM 60%; d Ổ đĩa 30% | s>r Cần dòng số 88; r>d Lấy cả khối 8 KB | Cần 100 byte → Vẫn đọc cả khối 8 KB → Giữ khối đó trong RAM cho lần sau
w Ổ đĩa 15%; d Ổ đĩa 10% | s>w ① Ghi vào nhật ký; s>r ② Sửa trong RAM; r>d ③ Chép xuống sau | Ghi nối đuôi nhật ký, rất nhanh → Báo khách COMMIT xong → Chép vào file dữ liệu sau
s -; r - | w>d Làm lại từ nhật ký | Mất điện, RAM trống trơn → Nhật ký trên đĩa vẫn còn → Đọc lại và làm lại, không mất đơn
s 1.000 đơn/giây; r RAM 60% | s>r Ghi xong báo luôn; r>w Vài trăm ms sau | Không chờ nhật ký xuống đĩa → Nhanh hơn nhiều → Mất điện thì mất vài đơn cuối
| s>r Đi từ gốc cây; r>d Lấy một lá | Tầng trên của cây nằm sẵn trong RAM → Chỉ đọc đĩa một lần → Hợp với nơi đọc nhiều
d Ổ đĩa 70% | s>r Sửa đơn 88; r>d Thêm bản mới | Sửa là thêm bản mới, giữ bản cũ → Bản cũ dồn lại, bảng phình to → VACUUM đi dọn định kỳ
s 50.000 lượt ghi/giây; d Ổ đĩa 40% | s>w Ghi nhật ký; s>r Gom trong RAM; r>d Đầy thì đổ ra file | Gom nhiều lượt ghi trong RAM → Đổ ra file một lần → Ghi rất nhanh, gộp file sau
| s>r Dòng 88 ở file nào?; r>d Đọc đúng 1 file | Có hàng chục file → Bộ lọc nói file nào chắc chắn không có → Chỉ mở một file
r RAM 95%; d Ổ đĩa 5% | s>r Đọc dữ liệu nóng | Dữ liệu hay dùng vừa trong RAM → Gần như không đọc đĩa → RAM thiếu là chậm hẳn
r RAM 60%; w Ổ đĩa 15% | s>w Ghi nhật ký trước; s>r Sửa trong RAM; r>d Chép sau | Nhật ký nằm chắc trên đĩa rồi mới báo xong → Mất điện thì đọc lại nhật ký → COMMIT rồi là không mất`;
HINH.replica=`
s 4.000 query/giây; p CPU 95% | s>p Đặt hàng và chạy báo cáo | Kế toán chạy báo cáo nặng → Khách đặt hàng cùng lúc → Một database, CPU 95%
p CPU 25%; r1 CPU 40%; r2 CPU 40% | s>p Đặt hàng; s>r1 Xem hàng; s>r2 Chạy báo cáo; p>r1 Chép sang; p>r2 Chép sang | Ghi vào bản chính → Đọc từ hai bản sao → CPU bản chính còn 25%
p CPU 25%, Tới dòng 9.120; r1 Tới dòng 9.118; r2 Tới dòng 9.117 | s>p Đặt hàng; p>r1 Gửi nhật ký; p>r2 Gửi nhật ký | Bản chính ghi mọi thay đổi vào nhật ký → Gửi nhật ký đi → Bản sao làm lại y như vậy
p CPU 25%; r1 CPU 40%; r2 CPU 40% | s>p Hàm có ghi; s>r1 Hàm chỉ đọc; s>r2 Hàm chỉ đọc; p>r1 Chép sang; p>r2 Chép sang | Đánh dấu readOnly cho hàm chỉ đọc → Lớp chọn đường nhìn vào đó → Đọc sang bản sao, ghi vào bản chính
s 1 khách | s>p Đổi tên thành An; s>r1 Tải lại trang; p>r1 Chép trễ 2 giây | Khách đổi tên, lưu vào bản chính → Tải lại, đọc từ bản sao → Bản sao chưa kịp có, vẫn thấy tên cũ
s 4.000 query/giây; p CPU 35% | s>p Người vừa ghi; s>r1 Người khác; s>r2 Người khác | Ai vừa ghi thì đọc bản chính vài giây → Người khác vẫn đọc bản sao → Không ai thấy dữ liệu cũ của mình
| s>p Đặt hàng; p>r1 Chờ xác nhận; p>r2 Không chờ | Chờ một bản sao xác nhận rồi mới báo xong → Chậm thêm vài ms → Bản chính cháy cũng không mất đơn
p -; r1 CPU 70% | s>r1 Đọc và ghi vào đây; r1>r2 Chép sang | Bản chính sập → Bản sao mới nhất lên thay → App trỏ sang địa chỉ mới
p 0 đơn; r1 0 đơn; r2 0 đơn | s>p DELETE quên WHERE; p>r1 Xóa theo; p>r2 Xóa theo | Gõ nhầm lệnh xóa cả bảng → 1 giây sau bản sao cũng xóa theo → Chỉ có backup mới cứu được
p CPU 25%; r1 CPU 40%; r2 CPU 40% | s>p Ghi; s>r1 Đọc; s>r2 Đọc; p>r1 Chép sang; p>r2 Chép sang | Sửa query, thêm cache trước → Rồi thêm bản sao để đọc → Nhớ là bản sao trễ một chút`;
HINH.shard=`
s 20.000 lượt ghi/giây; big CPU 99%, Ổ đĩa 97% | s>big Ghi đơn hàng | Ghi 20.000 đơn mỗi giây → Bản sao không giúp được việc ghi → Một máy hết sức
big CPU 45%, Ổ đĩa 60% | s>big Chỉ đọc tháng 12 | Chia bảng đơn theo từng tháng → Tìm đơn tháng 12 chỉ đọc một mảnh → Vẫn một database, dễ hơn nhiều
s 20.000 lượt ghi/giây; a CPU 45%; b CPU 45%; c CPU 45% | s>k Đơn của khách 88; k>a Khách 3, 6, 9; k>b Khách 1, 4, 88; k>c Khách 2, 5, 8 | Lấy mã khách tính ra số shard → Mỗi khách nằm trọn một shard → Ba máy chia nhau việc ghi
a CPU 2%; b CPU 2%; c CPU 98% | s>k Đơn hôm nay; k>c 100% đơn mới | Chia theo ngày tạo đơn → Đơn hôm nay đều vào shard 3 → Một máy cháy, hai máy chơi
a CPU 30%; b CPU 95%; c CPU 30% | s>k Đơn của các cửa hàng; k>b Chuỗi siêu thị: 40% đơn; k>a Cửa hàng nhỏ; k>c Cửa hàng nhỏ | Chia theo mã cửa hàng → Một chuỗi siêu thị chiếm 40% → Shard 2 quá tải
a CPU 60%; b CPU 60%; c CPU 60% | s>k Tìm số 0912...; k>a Có không?; k>b Có không?; k>c Có không? | Chia theo mã khách, lại tìm theo số điện thoại → Không biết ở shard nào → Phải hỏi cả ba
a CPU 45%; b CPU 45%; c CPU 45% | s>k Tạo đơn; k>a Đơn số 1; k>b Cũng đơn số 1; k>c Lại đơn số 1 | Mỗi shard tự đếm từ 1 → Ba đơn khác nhau cùng số 1 → Cần bộ sinh mã chung
c Shard mới | s>k Đơn của khách 88; k>a Giữ phần lớn; k>b Giữ phần lớn; a>c Chuyển 1/4; b>c Chuyển 1/4 | Thêm shard mà dùng chia lấy dư → 3/4 dữ liệu phải chuyển → Consistent hashing chỉ chuyển 1/4
a CPU 55%; b CPU 45%; c CPU 30%, Đã chép 60% | s>k Đơn mới; k>a Ghi nơi cũ; k>c Ghi cả nơi mới; a>c Chép đơn cũ | Ghi cả hai nơi → Chép dần dữ liệu cũ → So cho khớp rồi mới đọc nơi mới
a CPU 45%; b CPU 45%; c CPU 45% | s>k Đơn của khách 88; k>a Một phần ba; k>b Một phần ba; k>c Một phần ba | Index, cache, bản sao, partition trước → Vẫn không đủ mới chia shard → Chọn khóa có mặt trong đa số query`;
HINH.hashring=`
k 9.000 key; d Vừa thêm | k>a Key đổi chỗ; k>b Key đổi chỗ; k>c Key đổi chỗ; k>d Nhận key lạ | Thêm máy thứ tư, đổi % 3 thành % 4 → 75% key trỏ sang máy khác → Cache trượt hết, database lãnh đủ
a 3.000 key; b 3.000 key; c 3.000 key | k>a Rơi vào 0h-4h; k>b Rơi vào 4h-8h; k>c Rơi vào 8h-12h | Đặt ba máy lên mặt đồng hồ → Key rơi vào giờ nào đó → Đi tiếp tới máy gần nhất
| k>a Key giày; k>b Key áo; k>c Key mũ | Lưu vị trí các máy đã xếp sẵn → Tìm vị trí đầu tiên lớn hơn key → Hết vòng thì quay về đầu
c 1.500 key; d 1.500 key | k>a Không đổi; k>b Không đổi; k>c Còn một nửa; c>d Chuyển 1.500 key | Máy D đứng vào giữa đoạn của C → Chỉ C chia bớt key → A và B không hề hay biết
a 3.000 key; b -; c 6.000 key | k>a Không đổi; k>c Nhận thêm của B | Máy B chết → Key của B đi tiếp tới C → C gánh gấp đôi
a 3.000 key; b 3.000 key; c 3.000 key | k>a 100 điểm trên vòng; k>b 100 điểm trên vòng; k>c 100 điểm trên vòng | Mỗi máy đứng ở 100 chỗ → Các đoạn dài ngắn bù nhau → Một máy chết, các máy còn lại chia đều
| k>a Ghi key giày; a>b Chép bản 2; b>c Chép bản 3 | Key thuộc máy A → Chép thêm sang hai máy kế tiếp → Chết một máy vẫn còn hai bản
a -; b -; c - | k>a CRC16 ra ô 88; k>b CRC16 ra ô 6.000; k>c CRC16 ra ô 12.000 | Chia sẵn 16.384 ô → Có bảng ghi ô nào ở máy nào → Thêm máy thì chuyển bớt ô
a 2.250 key; b 2.250 key; c 2.250 key; d 2.250 key | k>a Một phần tư; k>b Một phần tư; k>c Một phần tư; k>d Một phần tư | Cache nhiều máy → Cassandra, DynamoDB → Thêm bớt máy mà ít xáo trộn
| k>a Một phần tư; k>b Một phần tư; k>c Một phần tư; k>d Một phần tư | Chia lấy dư: đổi gần hết key → Vòng băm: chỉ đổi 1/N → Nhiều điểm ảo để chia đều`;
HINH.uid=`
a CPU 20%; b CPU 20%; d CPU 25% | a>d Thêm đơn, xin số; b>d Thêm đơn, xin số | Server gửi đơn không có số → Database tự đếm lên → Trả về số 1, 2, 3, 4
| a>d Khách mua thật; b>d Đối thủ đặt 2 đơn dò số | Đối thủ đặt đơn đầu tháng: 1024 → Cuối tháng: 9800 → Biết ngay bạn bán được 8.776 đơn
d CPU 60% | a>d f47ac10b-58cc...; b>d 9c5b94b1-35ad... | Mỗi máy tự bịa số ngẫu nhiên rất dài → Không cần hỏi ai → Nhưng chèn lung tung, index chậm
d CPU 25% | a>d 0193a5f2-...; b>d 0193a5f3-... | Phần đầu là thời gian → Số sinh gần nhau thì nằm cạnh nhau → Ghi nhanh như số tăng dần
i Đã phát tới 2.000 | a>i Xin 1.000 số; b>i Xin 1.000 số | Mỗi máy xin trước 1.000 số → Tự phát dần, khỏi hỏi lại → Máy chết thì bỏ phí vài số
a Tối đa 4.096 số/ms; b Tối đa 4.096 số/ms | a>b Khác mã máy, không trùng | Ghép thời gian + mã máy + số thứ tự → Hai máy khác mã nên không trùng → Vừa ngắn vừa tăng dần
a Giờ máy 10:00:03; b Giờ máy 10:00:05 | a>b Có thể sinh trùng số cũ | Đồng hồ bị chỉnh lùi 2 giây → Máy sinh lại khoảng số đã dùng → Phải từ chối sinh số cho tới khi kịp giờ
a -; b - | a>b Gửi 7203...993 | Số quá dài với JavaScript → Trình duyệt làm tròn mất số cuối → Gửi dạng chuỗi là xong
a CPU 20%; b CPU 20%; d CPU 25% | a>d Thêm đơn; b>d Thêm đơn | Một database: số tự tăng → Nhiều máy, cần ngắn: Snowflake → Cần đơn giản: UUID v7
| a>d Ghi kèm mã tự sinh; b>d Ghi kèm mã tự sinh | Hỏi cần ngắn không, cần xếp theo giờ không → Hỏi bao nhiêu số mỗi giây → Rồi mới chọn cách`;
HINH.cap=`
u 1 khách đặt bàn; a CPU 20%; b CPU 20% | u>a Còn bàn không?; u>b Còn bàn không?; a>b Chép qua lại 30 ms | Khách đặt ở Hà Nội → Chép ngay sang Sài Gòn → Hỏi nơi nào cũng ra 10 bàn
u - | a>b Đứt cáp | Cáp giữa hai nơi bị đứt → Hai bên không chép được cho nhau → Chuyện này sớm muộn cũng gặp
| a>b Đứt cáp: chọn đi | C: nơi nào cũng trả đúng số mới → A: máy còn sống là phải trả lời → Đứt cáp thì chỉ giữ được một
u 2 khách đặt bàn cuối | u>a Đặt bàn cuối; u>b Đặt bàn cuối | Đứt cáp, còn đúng 1 bàn → Sài Gòn không chắc nên từ chối → Không bao giờ bán trùng
u 199 người bấm thích | u>a 101 người ở Bắc; u>b 98 người ở Nam | Đứt cáp nhưng ai bấm cũng nhận → Hai nơi hiện hai con số → Lệch một lúc, không sao cả
u 1 khách đặt bàn | u>a Đặt bàn; a>b Ghi giúp, chờ 30 ms | Mạng vẫn tốt → Muốn hai nơi luôn giống nhau → Mỗi lần ghi chờ thêm 30 ms
u 1 khách; a Bản 1; b Bản 2 | u>a Ghi vào 2 bản; u>b Đọc từ 2 bản | Có 3 bản, ghi 2 và đọc 2 → 2 + 2 > 3 nên chắc chắn chạm nhau → Luôn đọc được bản mới
u -; a CPU 20%; b CPU 20% | a>b Gửi phần còn thiếu | Cáp nối lại → Hai bên đưa nhau phần thiếu → Cả hai cùng thành 104 lượt thích
| a>b Hai địa chỉ khác nhau | An sửa ở Hà Nội, vợ sửa ở Sài Gòn → Nối lại thì có hai bản → Lấy bản sau cùng, hoặc hỏi lại khách
u 1 khách | u>a Trừ tiền: cần đúng; u>b Bấm thích: cứ nhận; a>b Chép qua lại | Tiền, kho: thà báo lỗi còn hơn sai → Lượt thích, bảng tin: cứ phục vụ → Chọn theo từng phần`;
HINH.consensus=`
a Nhiệm kỳ 1; b Nhiệm kỳ 1; c Nhiệm kỳ 1 | a>c Nghe tôi này; b>c Không, nghe tôi | Mạng chập chờn 5 giây → Máy 2 tưởng Máy 1 chết, tự lên → Hai máy cùng ra lệnh, dữ liệu loạn
| a>b Xin phiếu: đồng ý | Cụm 3 máy → Cần 2 phiếu mới được làm → Không thể có hai nhóm cùng đủ 2 phiếu
c - | a>b Còn 2/3 phiếu, vẫn chạy | 3 máy: chết 1 vẫn đủ 2 phiếu → 4 máy: cần 3 phiếu, cũng chỉ chết được 1 → Nên dùng số lẻ
a -; b Nhiệm kỳ 2; c Nhiệm kỳ 2 | b>c Bầu cho tôi nhé | Leader im lặng quá lâu → Máy 2 tăng nhiệm kỳ, xin phiếu → Đủ 2 phiếu, thành leader mới
| b>c Của tôi mới hơn | Máy 3 mới có tới dòng 120 → Máy 2 có tới dòng 128 → Chỉ bầu cho máy đủ dữ liệu hơn
a Tới dòng 129; b Tới dòng 129; c Tới dòng 129 | a>b Chép dòng 129; a>c Chép dòng 129 | Khách gửi một lệnh ghi → Leader chép sang hai máy → Quá nửa đã lưu mới báo xong
a Chỉ có 1/3 phiếu; b Nhiệm kỳ 2; c Nhiệm kỳ 2 | b>c Vẫn đủ 2/3 phiếu | Máy 1 bị cắt khỏi mạng → Một mình nên không đủ phiếu → Phải ngừng ghi, tránh lệch dữ liệu
a Tỉnh lại sau 30 giây | a>c Ghi, số thẻ 4; b>c Ghi, số thẻ 5 | Máy 1 treo 30 giây, tưởng mình còn khóa → Máy 2 đã lên thay với số 5 → Số 4 cũ hơn nên bị từ chối
a Tới dòng 129; b Tới dòng 127; c Tới dòng 129 | a>b Đang gửi dòng 128, 129; a>c Đã gửi đủ | Máy phụ luôn chậm hơn một chút → Hỏi nó thì có thể nhận tin cũ → Cần mới nhất thì hỏi cả cụm
| a>b Chép cấu hình; a>c Chép cấu hình | Kubernetes cất cấu hình ở etcd → Kafka đời mới dùng KRaft → Bên trong đều là bỏ phiếu quá nửa
| a>b Tôi giữ khóa; a>c Tôi giữ khóa | Đừng tự viết → Dùng khóa database, etcd, ZooKeeper → Kèm số thẻ tăng dần để chặn máy cũ`;
HINH.lock=`
a Mua ghế 12A; b -; s CPU 20%; db CPU 15% | a>s Mua ghế 12A; s>db Còn mấy ghế? | An bấm mua ghế cuối → App đọc: còn 1 ghế → Trừ đi 1 rồi tạo vé
b Mua ghế 12A | a>s Mua ghế 12A; b>s Mua ghế 12A; s>db Cả hai cùng đọc ra 1 | An đọc thấy còn 1 → Bình cũng đọc thấy còn 1 → Một ghế bán cho hai người
| a>s Mua ghế 12A; b>s Mua ghế 12A; s>db Hai transaction riêng | Transaction lo cùng thành công hoặc cùng hủy → Không cấm người khác đọc cùng lúc → Vẫn bán trùng được
| a>s Mua: được; b>s Mua: hết ghế; s>db Trừ 1 nếu còn > 0 | Kiểm tra và trừ trong cùng một câu lệnh → An trừ trước, còn 0 → Lệnh của Bình trừ được 0 dòng
| a>s Đang chọn ghế; b>s Đứng chờ An; s>db SELECT ... FOR UPDATE | An khóa dòng ghế 12A → Bình phải chờ An xong → Bình đọc lại thì thấy hết ghế
| a>s Lưu: được; b>s Lưu: bị từ chối; s>db Vẫn còn version 5? | Cả hai đọc ghế ở version 5 → An lưu trước, thành version 6 → Bình đưa version 5 nên phải làm lại
b Xem ghế 12A; a Đang sửa ghế 12A | a>s Đang sửa; b>s Đang đọc; s>db Đọc theo mức cô lập | An đang sửa dở → Bình đọc thì thấy gì? → Mức càng cao thấy càng ít, càng chậm
a Mua ghế 12A; b Mua ghế 12A | a>s Lưu: được; b>s PostgreSQL: báo lỗi; s>db Cùng mức, khác hành vi | Cùng đặt Repeatable Read → PostgreSQL báo lỗi cho Bình → MySQL có thể lặng lẽ ghi đè
a Bác sĩ đang trực; b Bác sĩ đang trực | a>s Xin nghỉ; b>s Xin nghỉ; s>db Còn 2 người trực, cho nghỉ | An xem: còn Bình trực → Bình xem: còn An trực → Cả hai cùng nghỉ, không còn ai
a Đang giữ ghế 1; b Đang giữ ghế 2 | a>s Xin thêm ghế 2; b>s Xin thêm ghế 1; s>db Chờ nhau thành vòng | An giữ 1, chờ 2 → Bình giữ 2, chờ 1 → Database hủy một bên để gỡ
a Mua ghế 12A; b Mua ghế 12A | a>s Mua: được; b>s Mua: trùng, từ chối; s>db Thêm vé (suất 8, ghế 12A) | Code quên khóa → Hai vé cùng ghế được gửi xuống → Ràng buộc UNIQUE chặn vé thứ hai
a Có 10 phút; b Mua ghế 12A | a>s Đang trả tiền; b>s Ghế đang có người giữ; s>db ĐANG GIỮ tới 10:15 | An chọn ghế, ghi ĐANG GIỮ → Trả khóa database ngay → 10:15 chưa trả tiền thì ghế mở lại
a Mua ghế 12A; b - | a>s Mua ghế 12A; s>db Lỗi mà vẫn lưu nửa chừng | Hàm gọi hàm trong cùng class → Spring không mở transaction → Lỗi giữa chừng mà không hoàn lại
b Mua ghế 12A | a>s Mua: được; b>s Mua: hết ghế; s>db Trừ 1 nếu còn > 0 | Một câu UPDATE có điều kiện → Hoặc khóa dòng rồi mới tính → Luôn có UNIQUE làm chốt cuối`;
HINH.files=`
u 100 người tải ảnh; s CPU 50%; db Ổ đĩa 95%, RAM 98% | u>s Gửi ảnh 5 MB; s>db Nhét cả ảnh vào bảng | 100.000 ảnh × 5 MB = 500 GB → Ảnh chiếm hết RAM của database → Query đơn hàng chậm theo
db Ổ đĩa 10%; o 500 GB ảnh | u>s Gửi ảnh 5 MB; s>o Cất ảnh; s>db Lưu đường dẫn | Ảnh cất ở kho file, rẻ → Database chỉ giữ một dòng chữ → Database nhẹ hẳn
u 100 người gửi file 50 MB; s CPU 40%, 200/200 thread | u>s Mạng chậm, gửi 3 phút; s>o Chuyển tiếp | 100 người gửi file lớn → Mỗi người giữ một thread vài phút → Hết thread, khách khác phải chờ
s CPU 5% | u>s Xin link tải lên; u>o Gửi thẳng vào kho | Server chỉ ký một đường link 5 phút → Khách gửi file thẳng vào kho → Server gần như không tốn gì
u 1 khách gửi video 2 GB | u>s Xin link từng phần; u>o Gửi 200 phần 10 MB | Chia video thành 200 phần → Rớt mạng ở phần 190 → Chỉ gửi lại phần đó
u 100 người tải ảnh; q CPU 60% | u>o Tải ảnh lên; o>q Có ảnh mới | Ảnh tới kho → Tự báo cho máy xử lý → Thu nhỏ, quét virus rồi mới cho xem
u 1 kẻ gian | u>o meo.jpg thật ra là virus; o>q Mở ra kiểm tra | Đuôi .jpg nhưng ruột là file chạy → Để ở trạng thái chờ duyệt → Quét xong mới cho người khác tải
u 2.000 người/giây; e Đỡ 95% lượt tải; s CPU 10% | u>e Xem ảnh sản phẩm; u>s Tải hóa đơn của tôi | Ảnh ai cũng xem được: để CDN → Hóa đơn riêng tư: kiểm tra quyền → Đúng chủ mới ký link 5 phút
u 100 người, 30 người bỏ dở; s CPU 10%; o 30 file thừa | u>o Tải vào thư mục tạm; u>s Bấm Lưu; s>db Ghi nhận file | 30 người tải ảnh rồi bỏ đi → File nằm ở thư mục tạm → Sau 1 ngày kho tự xóa
u 100 người tải ảnh; o 500 GB ảnh; q CPU 40% | u>o Tải thẳng lên kho; o>q Thu nhỏ, quét virus; u>e Xem ảnh | Server ký link → Khách tải thẳng lên kho → Xử lý nền, phát qua CDN`;
HINH.api=`
u 1 khách; g CPU 20% | u>g Xem đơn số 5 | Mỗi thứ có một địa chỉ → GET để xem, POST để tạo → Nhìn đường dẫn là hiểu
| u>g Xem, tạo, sửa, xóa | GET: chỉ xem, gọi mấy lần cũng được → PUT, DELETE: gọi lại vẫn như cũ → POST: gọi lại là thêm một đơn
| u>g Hủy đơn đã giao | Khách hủy đơn đã giao → Trả 409 kèm lý do rõ ràng → App biết phải báo gì cho khách
u 1 khách, 5 triệu đơn; g CPU 20% | u>g Xem danh sách đơn | Trả hết 5 triệu đơn là sập → Mỗi lần chỉ 20 đơn → Kèm con trỏ để xem tiếp
u 1 khách dùng 4G; g CPU 35% | u>g Tên, đơn, gợi ý, thông báo | Trang chủ cần 4 loại dữ liệu → Gọi 4 lần qua 4G → Màn hình hiện rất chậm
g CPU 35%; o CPU 20%; p CPU 20% | u>g Cho tôi đúng từng này; g>o 3 đơn gần nhất; g>p Tên sản phẩm | Client viết ra thứ mình cần → Gọi đúng một lần → Server tự đi gom
| u>g Mở đơn hàng; g>o layDon(5); g>p laySanPham(88) | Khai báo hàm trong file .proto → Máy tự sinh code hai bên → Gọi máy khác như gọi hàm
u Nửa số khách dùng app cũ | u>g App cũ gọi /v1, app mới /v2; g>o Lấy đơn | Đổi tên price thành amount → App cũ vẫn tìm price nên hỏng → Giữ /v1 thêm vài tháng
u 1 khách | u>g REST, dễ dùng; g>o gRPC, nhanh gọn; g>p gRPC, nhanh gọn | Bên ngoài gọi vào: REST → Bên trong gọi nhau dồn dập: gRPC → Mỗi chỗ một kiểu
| u>g REST; g>o Lấy đơn; g>p Lấy sản phẩm | REST: ai cũng hiểu, cache được → gRPC: nội bộ gọi nhiều → GraphQL: màn hình cần nhiều nguồn`;
HINH.queue=`
u 50 người/giây; s CPU 15%, 200/200 thread; m CPU 95% | u>s Đặt hàng; s>m Gửi email, chờ xong | Gửi email mất 3 giây → Order đứng chờ từng cái → Khách nhìn vòng xoay 3 giây
s CPU 15%, 20/200 thread; q 10 việc; m CPU 40% | u>s Đặt hàng; s>q Nhờ gửi email; q>m Lấy việc ra làm | Order bỏ việc vào hàng đợi → Trả lời khách sau 50 ms → Email gửi sau
u -; q 10 việc | s>q Nhờ gửi email; q>m Giao việc số 7 | Giao việc số 7, chưa xóa → Email gửi xong mới báo → Lúc đó mới xóa khỏi hàng
| s>q Nhờ gửi email; q>m Giao lại việc số 7 | Email đã gửi → Chết trước khi báo xong → Hàng đợi giao lại, khách nhận 2 email
u 10.000 đơn/phút; s CPU 60%; m CPU 80% | u>s Giờ vàng, đặt dồn dập; s>q 167 việc/giây; q>m 100 việc/giây | 10.000 đơn tới trong một phút → Email chỉ kịp 100 cái/giây → Phần dư nằm chờ, không mất
u -; q 4.000 việc; m CPU 70%, 100/giây; w CPU 70%, 100/giây | s>q 100 việc/giây; q>m 100/giây; q>w 100/giây | Thêm một worker → Làm được 200/giây, vào có 100 → Hàng đợi vơi dần
s 100 việc/giây; m CPU 95%, 40/giây; w CPU 95%, 40/giây | s>q Vào 100/giây; q>m Ra 40/giây; q>w Ra 40/giây | Vào 100, ra có 80 mỗi giây → Mỗi giờ dồn thêm 72.000 việc → Phải thêm worker hoặc bớt đầu vào
s CPU 20%; q 10 việc; m CPU 40%; d 1 việc hỏng | s>q Nhờ gửi email; q>m Làm bình thường; q>d Lỗi 5 lần | Một việc sai địa chỉ email → Thử 5 lần vẫn lỗi → Để riêng ra, việc sau chạy tiếp
q 10 việc; m CPU 40%; w CPU 40% | s>q Gửi việc; q>m Lấy việc; q>w Lấy việc | Giao việc linh hoạt: RabbitMQ → Khỏi quản máy: SQS → Lượng lớn, đọc lại được: Kafka
| s>q Việc làm sau được; q>m Làm dần; q>w Làm dần | Khách không cần chờ việc này → Bỏ vào hàng đợi → Nhớ chống trùng và theo dõi hàng dài`;
HINH.realtime=`
u 10.000 người; s CPU 70%, 2.000 request/giây | u>s 5 giây hỏi một lần | 10.000 người, 5 giây hỏi một lần → 2.000 request mỗi giây → Hầu hết nhận về “chưa có gì”
s CPU 20%, Giữ 10.000 kết nối | u>s Có tin thì trả lời nhé | Trình duyệt hỏi một lần → Server giữ máy, chưa đáp → Có tin mới trả lời ngay
| u>s Tin 40, 41, 42 | Mở một kết nối rồi giữ nguyên → Server có tin là đẩy xuống → Khách chỉ nghe, không cần hỏi
u 1 khách vừa mất mạng | u>s Tôi nhận tới tin 40 | Mất mạng 20 giây → Nối lại, báo số cuối là 40 → Server gửi bù 41 và 42
u 10.000 người; s CPU 25%, Giữ 10.000 kết nối | u>s Gửi và nhận tin nhắn | Bắt tay một lần → Hai bên nói lúc nào cũng được → Hợp với chat, game
s CPU 20%, 9.200 còn sống | u>s Còn đó không? Còn | Khách vào thang máy, mất mạng → Server vẫn tưởng còn nối → 30 giây hỏi một lần để dọn
u Bạn; v Bạn của bạn; s CPU 25%; b CPU 25% | u>s Chào nhé; s>r Ai giữ máy người kia?; r>b Chuyển tin; b>v Chào nhé | Bạn nối vào Server 1 → Bạn kia nối vào Server 2 → Tin đi qua kênh chung
s -; b CPU 97%; v 50.000 người | u>s Bị ngắt; v>b Cùng nối lại một lúc | Tắt Server 1 để cập nhật → 50.000 người cùng nối lại → Server 2 suýt sập, phải nối lại lệch giờ
u 1 khách; s CPU 25% | u>s Cho tôi nghe đơn số 88 | Xin nghe một kênh → Kiểm tra: có phải đơn của bạn? → Đúng chủ mới đẩy tin
u 10.000 người; s CPU 25%; v Người nhận; b CPU 25% | u>s Gửi tin; s>r Đưa lên kênh chung; r>b Chuyển sang; b>v Đẩy xuống | Chỉ server đẩy xuống: SSE → Hai chiều: WebSocket → Nhiều server thì cần kênh chung`;
HINH.failover=`
l 1.000/giây; a CPU 45%; b CPU 45%; p CPU 60% | l>a Một nửa; l>b Một nửa; a>p Đọc, ghi; b>p Đọc, ghi | Có hai server nhưng một database → Database hỏng → Hai server cũng bó tay
| l>a Hỏng tối đa 43 phút/tháng; l>b Hỏng tối đa 43 phút/tháng; a>p Cần cả hai cùng sống; b>p Cần cả hai cùng sống | 99,9% là được hỏng 43 phút/tháng → Hai phần nối tiếp nhau đều 99,9% → Cả chuỗi chỉ còn 99,8%
| l>a 500/giây; l>b 500/giây; a>p Đọc, ghi; b>p Đọc, ghi | Hai máy cùng phục vụ → Mỗi máy 45% → Một máy chết, máy kia lên 90%
a -; b CPU 100%, Cần tới 140% | l>b Dồn hết sang đây; b>p Quá chậm | Bình thường mỗi máy đã 70% → Server 1 chết → Server 2 phải gánh 140% nên chết theo
a CPU 45%; b CPU 45%; r CPU 10% | l>a Mua hàng; a>p Lưu đơn; p>r Chép từng đơn | Database chính nhận ghi → Chép sang máy dự phòng → Máy chính chết là có máy thay
p -; r CPU 55% | l>a Vẫn mua hàng; l>b Vẫn mua hàng; a>r Chuyển sang đây; b>r Chuyển sang đây | Hỏi 3 lần không thấy trả lời → Cắt hẳn máy cũ → Đưa máy dự phòng lên
l -; a -; b -; p CPU 0% | l>a Không ai trả lời; l>b Không ai trả lời | Hai máy cắm chung một ổ điện → Mất điện là chết cả hai → Phải khác nguồn, khác nơi đặt
l 1.000/giây; a CPU 45%; b CPU 45%; p CPU 55%; r CPU 10% | l>b Mua hàng; b>p Lưu đơn; p>r Chép, trễ vài giây | Máy chính cháy lúc 10:00:00 → Bản sao có tới 9:59:57: mất 3 giây → 10:01:00 mới chạy lại: ngừng 1 phút
| l>a Mua hàng; a>p Lưu đơn; p>r Chép sang nơi khác | Chỉ có backup: rẻ, cả ngày mới dậy → Giữ sẵn dữ liệu: vài chục phút → Chạy sẵn hai nơi: đắt, vài giây
a -; b CPU 85% | l>b Dồn hết sang đây; b>p Đọc, ghi; p>r Chép sang | 2 giờ sáng, cố tình tắt Server 1 → Xem Server 2 có gánh nổi không → Thử rồi mới tin
a CPU 45%; b CPU 45%; p -; r CPU 55% | l>a Vẫn mua hàng; l>b Vẫn mua hàng; a>r Chuyển sang đây; b>r Chuyển sang đây | Database chính chết → Chặn máy cũ ghi tiếp → Bản sao lên thay, vài giây cuối có thể mất`;
HINH.ratelimit=`
u 200 người/giây; b 5.000 lần/phút; g CPU 40%; s CPU 97% | b>g Thử từng mật khẩu; g>s Kiểm tra mật khẩu; u>g Đăng nhập | Bot thử 5.000 mật khẩu mỗi phút → Server bận kiểm tra → Khách thật không vào được
g CPU 45%; s CPU 30% | b>g Vượt 10 lần/phút; u>g Đăng nhập; g>s Chỉ người bình thường | Cho mỗi người 10 lần/phút → Bot vượt mức, bị trả 429 → Server còn 30% CPU
u 1 khách khôn; b - | u>g Giây 59: 100, giây 61: 100; g>s Lọt cả 200 | Đếm lại từ 0 mỗi phút → Gọi dồn ở cuối và đầu phút → 200 lần trong 2 giây vẫn lọt
u 1 khách | u>g Mỗi lần gọi lấy 1 token; g>s Còn token thì qua | Xô chứa 20 token, mỗi giây thêm 10 → Gọi dồn 20 cái vẫn được → Hết token thì chờ
r CPU 8% | u>g Gọi API; g>r Còn token không?; g>s Đủ thì cho qua | Lưu số token trong Redis → Script vừa tính vừa trừ một lần → Không ai chen vào giữa được
u 1 khách; g CPU 30%; g2 CPU 30% | u>g Gọi API; g>r Trừ token; g2>r Trừ token; g>s Cho qua; g2>s Cho qua | Hai cửa đếm riêng thì được gấp đôi → Đếm chung ở Redis → Vào cửa nào cũng đúng 10 lần
r - | u>g Gọi API; g>s Cho qua, mức thấp hơn; g2>s Cho qua, mức thấp hơn | Redis chết → Mỗi cửa tự đếm tạm trong RAM → Không chặn hết, cũng không thả hết
u 1.000 nhân viên chung IP; b 10.000 IP khác nhau; g2 - | b>g Mỗi IP thử vài lần; u>g Làm việc bình thường; g>s Đúng người | Chặn theo IP: oan cả công ty → Bot thì đổi IP liên tục → Đếm cả tài khoản, IP và toàn hệ thống
u 1 khách; r CPU 8%; g2 CPU 30% | u>g Gọi API; g>r Trừ token; g2>r Trừ token; g>s Cho qua; g2>s Cho qua | Đặt ở cửa vào → Đếm theo tài khoản, token bucket → Quá mức trả 429 kèm giờ thử lại`;
HINH.retry=`
u 100 người/giây; s CPU 5%, 200/200 thread | u>s Thanh toán; s>p Gọi, chờ mãi | Đối tác im lặng → Từng thread đứng chờ → 2 giây là hết 200 thread, app đứng hình
s CPU 15%, 60/200 thread | u>s Thanh toán; s>p Chờ tối đa 3 giây | Đặt giờ chờ 3 giây → Quá giờ thì bỏ, trả thread → App vẫn phục vụ việc khác
u 1 khách | u>s Thanh toán 200.000; s>p Trừ 200.000 | Chờ 3 giây rồi bỏ → Giây thứ 4 đối tác trừ tiền xong → Phải hỏi lại kết quả, đừng coi là lỗi
s CPU 15%; p CPU 60% | u>s Thanh toán; s>p Lần 1: 503, lần 2: được | Lỗi 503 là tạm thời, thử lại → Lỗi 400 là sai dữ liệu, đừng thử → Trừ tiền thì phải kèm mã chống trùng
u 100 người/giây; s CPU 50%; p CPU 100% | u>s Thanh toán; s>p 300 lần/giây | Đối tác vừa gượng dậy → Ai cũng thử lại 3 lần cùng lúc → 100 thành 300 lần, sập tiếp
u 1 khách bấm 1 lần; p CPU 100% | u>s Thanh toán; s>p 3 × 3 × 3 lần | Ba tầng gọi nhau, tầng nào cũng thử 3 lần → 1 cú bấm thành 27 lần gọi → Chỉ một tầng được thử lại
u 100 người/giây; s CPU 25%; p CPU 60% | u>s Thanh toán; s>p Chờ 1, 2, 4 giây | Chờ lâu dần sau mỗi lần lỗi → Cộng thêm vài phần giây ngẫu nhiên → Không ai gọi trùng lúc
s CPU 25%; p CPU 80% | u>s Thanh toán; s>p Hết token thì thôi | Mỗi lần thử lại tốn 1 token → Gọi được thì cộng lại chút ít → Đối tác hỏng nặng thì tự ngừng thử
u 1 khách đợi 5 giây; s CPU 25%; p CPU 50% | u>s Còn 5 giây; s>p Còn 1,2 giây | Khách chỉ đợi 5 giây → Truyền số giây còn lại đi theo → Hết giờ thì mọi nơi cùng dừng
u 100 người/giây | u>s Thanh toán; s>p Lỗi thì chờ rồi thử lại | Luôn đặt giờ chờ → Chỉ thử lại lỗi tạm thời, chờ lâu dần → Kèm mã chống trừ tiền hai lần`;
HINH.observe=`
u 1 khách kêu chậm; a CPU 30%; b CPU 30%; db CPU 70% | u>a Đặt hàng mất 2 giây; a>b Trừ tiền; b>db Ghi giao dịch | Khách báo đặt hàng rất chậm → Request đi qua 3 nơi → Không biết nơi nào gây ra
u 300 người/giây; m 300 request/giây | u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; a>m Gửi con số | Mỗi nơi tự đếm và gửi số → Biểu đồ p95 vọt lên 2,1 giây → Biết là có chuyện, từ lúc nào
| u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; a>m Trễ, lượng, lỗi, độ đầy | Độ trễ, số request, tỉ lệ lỗi, mức đầy → Pool database đầy 90% → Nhìn 4 số là biết nơi nghẽn
u 1 request; m -; t trace 7f3a, Tổng 2,1 giây | u>a trace 7f3a; a>b Kèm mã 7f3a; b>db Mất 1,9 giây; b>t Báo thời gian; a>t Báo thời gian | Mỗi request mang một mã → Mỗi nơi báo mất bao lâu → 1,9 trên 2,1 giây nằm ở database
| u>a trace 7f3a; a>b Kèm mã 7f3a; b>db Đọc cả bảng; b>l Ghi log; a>l Ghi log | Lọc log theo mã 7f3a → Thấy đúng câu query chậm → Thiếu index
u 300 người/giây; db CPU 30% | u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; b>l Lỗi thẻ, đơn 1024; a>l Tạo đơn 1024 | “Lỗi rồi!!!” thì không tìm được gì → Ghi rõ trace, mã đơn, mấy ms → Gõ mã đơn là ra
t 15 trace/giây | u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; b>t Gửi trace; a>t Gửi trace | 300 trace mỗi giây, giữ hết quá tốn → Chờ request xong mới quyết → Giữ hết cái lỗi, 5% cái bình thường
u 1 triệu request/tháng | u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; a>m Đã lỗi 360 cái | Hứa 99,9% thành công → 1 triệu request được lỗi 1.000 → Còn 640 thì vẫn được mạo hiểm
u 300 người/giây; a CPU 30%; b CPU 90% | u>a Đặt hàng; a>b 5% bị lỗi; b>m Khách đang bị ảnh hưởng | CPU cao mà khách không sao: đừng gọi → Khách lỗi 5%: gọi ngay → Ít cảnh báo thì mới có người đọc
b CPU 30%; db CPU 30%; m 300 request/giây; t trace 7f3a; l JSON có trace | u>a Đặt hàng; a>b Trừ tiền; b>db Ghi giao dịch; b>t Chậm ở đâu?; a>m Có chuyện gì?; b>l Vì sao? | Metric: chậm từ lúc nào → Trace: chậm ở đoạn nào → Log: chậm vì sao`;
HINH.micro=`
u 200 người/giây; m CPU 35%, 1 đội 5 người; db CPU 30% | u>m Mua hàng; m>db Một transaction | Mọi thứ trong một ứng dụng → Dễ viết, dễ sửa → Đội nhỏ thì đây là lựa chọn tốt
| u>m Mua hàng; m>db Mỗi module bảng riêng | Vẫn một ứng dụng → Chia module có vách ngăn → Sau này cần tách thì dễ
u 2.000 người/giây; m CPU 95%, 6 đội 40 người; db CPU 85% | u>m Mua hàng, tải ảnh | 40 người cùng sửa một khối → Xử lý ảnh ngốn hết CPU → Đặt hàng chậm lây
g CPU 20%; a CPU 35%; b CPU 25%; c CPU 40% | u>g Mua hàng; g>a Đặt đơn; g>b Trả tiền; g>c Xem hàng | Cắt theo việc kinh doanh → Thêm tính năng chỉ sửa một nơi → Mỗi đội lo trọn một việc
d1 CPU 25%; d2 CPU 30% | u>g Mua hàng; g>a Đặt đơn; g>c Xem hàng; g>b Trả tiền; a>d1 Bảng đơn; c>d2 Bảng sản phẩm | Mỗi service giữ dữ liệu của mình → Muốn dữ liệu bên khác thì hỏi → Deploy lúc nào cũng được
u 1 khách xem 20 món | u>g Xem đơn hàng; g>a Lấy đơn; a>d1 Đọc 20 món; a>c Tên món này là gì? × 20 | Đơn có 20 món, tên nằm bên Product → Hỏi 20 lần qua mạng → Chép sẵn tên vào đơn là xong
u 2.000 người/giây; g CPU 30% | u>g Vào một cửa; g>a /orders; g>b /payments; g>c /products | Khách chỉ biết một địa chỉ → Cổng kiểm tra đăng nhập, giới hạn → Rồi chuyển tới đúng service
a CPU 10%, 200/200 thread; b CPU 98% | u>g Mua hàng; g>a Đặt đơn; a>b Trả tiền, chờ mãi; g>c Xem hàng | Payment chậm → Order đứng chờ, hết thread → Xem hàng vẫn chạy vì tách riêng
g CPU 20%; n CPU 60%; c CPU 35% | u>g Mua hàng; g>c /products; g>n Còn lại | Đặt cổng trước khối cũ → Tách Product ra trước → Mỗi lần một phần, khối cũ nhỏ dần
a CPU 35%; b CPU 25%; c CPU 40% | u>g Mua hàng; g>a Đặt đơn; g>b Trả tiền; g>c Xem hàng | Bắt đầu một khối, chia module → Các đội vướng nhau thì mới tách → Đổi lại phải lo mạng lỗi`;
HINH.discovery=`
o CPU 20%; a IP 10.0.0.5; b IP 10.0.0.9 | o>a Gọi 10.0.0.5 | Ghi cứng địa chỉ 10.0.0.5 → Deploy lại, Payment có địa chỉ mới → Order gọi vào chỗ trống
| a>r Tôi là payment, 10.0.0.5; b>r Tôi là payment, 10.0.0.9 | Máy nào bật lên cũng tự khai tên → 10 giây báo một lần là còn sống → Danh bạ luôn có danh sách mới
a - | o>r payment ở đâu?; o>a Gọi, không ai đáp; o>b Gọi lại máy khác | Payment 1 chết đột ngột → Danh bạ 30 giây sau mới biết → Bên gọi phải tự thử máy khác
a CPU 40%; b CPU 40% | o>a Theo danh sách cũ; o>b Theo danh sách cũ | Danh bạ sập → Order vẫn nhớ danh sách gần nhất → Khách không hay biết gì
r 2 địa chỉ | o>r payment ở đâu?; o>a Request 1, 3, 5; o>b Request 2, 4, 6 | Order hỏi danh sách → Tự chia đều cho hai máy → Bớt một chặng mạng
l 200/giây; r - | o>l Gọi payment; l>a Một nửa; l>b Một nửa | Order chỉ biết một địa chỉ → Load balancer chọn máy → Ngôn ngữ nào cũng dùng được
| o>l http://payment; l>a Pod 1; l>b Pod 2 | Gọi theo tên http://payment → Kubernetes tự tìm pod sẵn sàng → Khỏi cài danh bạ riêng
a CPU 90%; b CPU 60% | o>l http://payment; l>b Nhận hết khách; l>a Bạn sẵn sàng chưa? | Pod 1 đang khởi động → Chưa sẵn sàng thì chưa gửi khách → Treo hẳn thì mới khởi động lại
a CPU 97%; b CPU 1% | o>l Một kết nối giữ mãi; l>a Mọi request theo đường cũ | gRPC mở một kết nối rồi giữ → Mọi request đi theo đường đó → Pod mới thêm vào ngồi chơi
a CPU 40%; b CPU 40% | o>l http://payment; l>a Một nửa; l>b Một nửa | Gọi theo tên, không theo IP → Chỉ gửi tới pod sẵn sàng → gRPC thì chia theo từng request`;
HINH.saga=`
o Đơn 1024; p Trừ 200.000; i Còn 0 | o>p Trừ tiền: xong; o>i Giữ hàng: hết rồi | Khách đặt đơn 1024 → Payment trừ tiền xong → Kho báo hết, tiền không tự quay về
| o>p Sẵn sàng chưa?; o>i Sẵn sàng chưa? | Hỏi hai bên sẵn sàng chưa → Cả hai khóa dữ liệu để chờ → Người hỏi chết là kẹt cả hai
| i>k Hết hàng; k>p Hoàn 200.000; k>o Hủy đơn 1024 | Kho báo hết hàng → Payment nghe được, hoàn tiền → Order hủy đơn
i - | k>p Hoàn 200.000 | Hoàn tiền bị lỗi → Thử lại tới khi được → Gọi mấy lần cũng chỉ hoàn một lần
o Đơn 1024; p CPU 25%; i CPU 25%, Còn 12 | o>k Có đơn 1024; k>p Trừ tiền; k>i Giữ hàng | Đơn vừa tạo, tiền chưa trừ → Đừng báo “thành công” vội → Hiện ĐANG XỬ LÝ cho khách
| o>k ① Có đơn; k>p ② Trừ tiền; k>i ③ Giữ hàng | Mỗi bên nghe tin rồi tự làm tiếp → Ít bước thì gọn → Nhiều bước nên có người chỉ huy
od Có đơn 1024; p -; i - | o>od Lưu đơn: xong; o>k Báo tin: chưa kịp | Lưu đơn vào database xong → App chết trước khi báo Kafka → Không ai trừ tiền, đơn treo mãi
o Đơn 1024; p CPU 25%; i CPU 25% | o>x Lưu đơn và tin cùng lúc; x>k Gửi sau; k>p Trừ tiền; k>i Giữ hàng | Ghi đơn và tin vào cùng database → Cùng có hoặc cùng không → Tiến trình khác gửi tin đi
| o>x Thêm dòng tin; x>k Quét, hoặc đọc nhật ký; k>p Trừ tiền; k>i Giữ hàng | Nửa giây quét bảng một lần: dễ làm → Đọc nhật ký database: gần như tức thì → Gửi trùng thì bên nhận tự lọc
| o>k ① Có đơn; k>p ② Trừ tiền; k>i ③ Giữ hàng | Mỗi service tự lưu phần mình → Lỗi thì chạy bước hoàn lại → Outbox để không mất tin`;
HINH.stream=`
s 1 triệu đơn/ngày; p CPU 90%; d CPU 20% | s>p Đọc đơn cả ngày; p>d Ghi báo cáo | 1 giờ sáng mới bắt đầu tính → Đọc hết 1 triệu đơn trong ngày → Sáng ra có báo cáo hôm qua
s 1 triệu dòng; p Mẻ 1.000 dòng | s>p Đọc tiếp từ 700.001; p>d Ghi từng mẻ | Chạy tới dòng 700.000 thì chết → Mỗi mẻ 1.000 dòng có đánh dấu → Chạy tiếp từ mẻ 701
s 12 đơn/giây; p CPU 25% | s>p Đơn vừa tới; p>d Cộng vào doanh thu | Có đơn là cộng ngay → Doanh thu nhảy từng giây → Hợp với cảnh báo, chống gian lận
p Đang gom 10:00-10:05 | s>p Đơn tới liên tục; p>d Đủ 5 phút thì chốt | Dòng đơn không bao giờ hết → Cắt thành khúc 5 phút → Mỗi khúc ra một con số
p CPU 30% | s>p Đơn tới liên tục; p>d Chốt theo cửa sổ | Cố định: 10:00-10:05 → Trượt: mỗi phút tính lại 5 phút qua → Phiên: khách nghỉ 30 phút là hết
s Đơn lúc 10:04 | s>p Tới lúc 10:07; p>d Chốt khúc 10:00-10:05 | Khách mất mạng, đơn 10:04 tới lúc 10:07 → Tính theo giờ đặt, không theo giờ tới → Chờ thêm 2 phút mới chốt
s Đơn lúc 10:04 | s>p Tới lúc 10:25; p>d Sửa số đã công bố | Đã chốt sổ, 20 phút sau đơn mới tới → Bỏ đi, sửa lại, hoặc để riêng → Tùy số đó để làm gì
s 12 đơn/giây | s>p Đọc lại 62 đơn; p>d Đếm tiếp | Đang đếm 4.812 thì máy chết → Mở bản lưu gần nhất: 4.750 → Đọc lại 62 đơn là đủ
p CPU 30% | s>p Đơn; p>d Báo cáo | Báo cáo ngày: chạy theo lô → Cần biết trong vài giây: chạy luồng → Luồng khó vận hành hơn nhiều
| s>p Đơn vừa tới; p>d Cập nhật bảng số | Hỏi “thời gian thực” là mấy giây → 5 phút: lô nhỏ là đủ → Vài giây: mới dùng luồng`;
HINH.jwt=`
u 1 khách; s CPU 20% | u>s Tên và mật khẩu; s>db Lưu nguyên văn; h>db Tải được bản backup | Lưu nguyên mật khẩu → Bản backup bị lộ → Kẻ gian đọc được hết, thử sang cả email
h - | u>s Tên và mật khẩu; s>db So với bản băm | Lưu kết quả băm, không lưu mật khẩu → Lộ ra cũng không đọc ngược được → Băm chậm để khó dò
db -; r 40.000 phiên | u>s Kèm mã 7f3a; s>r 7f3a là ai? | Đăng nhập xong, server phát mã 7f3a → Lưu “7f3a là An” vào Redis → Xóa dòng đó là An bị đăng xuất
r - | u>a Đăng nhập; u>s Kèm token đã ký | Token ghi sẵn “tôi là An, tới 10:15” → Có chữ ký nên không sửa được → API chỉ soi chữ ký, khỏi tra
a - | h>s Token tự chế; u>s Token thật | Kẻ gian sửa thuật toán thành none → Server tin theo là hỏng → Chỉ nhận đúng RS256, còn lại từ chối
h -; r 40.000 phiên | u>s Bấm xem đơn; s>r Tra phiên; u>a Lấy token | Một web, một backend: dùng session → Nhiều service cùng kiểm tra: dùng JWT → Session thu hồi dễ hơn
r - | u>s Thẻ ngắn, 15 phút; u>a Hết hạn thì đổi | Thẻ ngắn dùng cho mọi request → Hết 15 phút thì đưa thẻ dài để đổi → Muốn chặn ai thì hủy thẻ dài
a - | u>s Trình duyệt tự gửi cookie; h>u Script lạ đọc trộm | Để trong localStorage thì script nào cũng đọc → Để trong cookie HttpOnly thì không → Nhớ thêm Secure và SameSite
h - | u>s Quên mật khẩu; s>db Lưu bản băm của mã | Gửi link có mã ngẫu nhiên qua email → Dùng một lần, 15-30 phút là hết → Đổi xong thì đăng xuất mọi nơi
s CPU 70%; db - | h>s Thử 1 triệu cặp; u>s Đăng nhập | Trang khác lộ email và mật khẩu → Kẻ gian đem thử vào trang bạn → Giới hạn số lần, chặn mật khẩu đã lộ
s CPU 20% | u>s Mật khẩu + mã 6 số; h>s Chỉ có mật khẩu | Kẻ gian có mật khẩu → Nhưng không cầm điện thoại của bạn → Thiếu mã 6 số nên không vào được
| u>s Khóa chỉ dùng cho shop.vn; h>u Mời vào sh0p.vn | Trang giả lừa lấy cả mã 6 số → Passkey gắn với đúng tên miền → Vào sh0p.vn thì khóa không chạy
h - | u>i Đăng nhập ở trang Google; u>s Quay về kèm một mã; s>i Đổi mã lấy thông tin | Khách gõ mật khẩu ở trang Google → Google trả về một mã dùng một lần → API đổi mã, biết đó là An
i -; r Token đã hủy | u>s Thẻ 15 phút; u>a Đổi thẻ mới | Mật khẩu băm BCrypt → Thẻ ngắn 15 phút, thẻ dài hủy được → Cất trong cookie HttpOnly`;
HINH.authz=`
u 1 nhân viên; s CPU 20%; db CPU 20% | u>s Gõ thẳng /admin/users; s>db Lấy hết người dùng | Nhân viên đăng nhập hợp lệ → Gõ thẳng địa chỉ trang quản trị → Server chỉ xem token nên cho vào
db -; p 12 vai trò | u>s Gọi API mới chưa khai báo; s>p Có dòng nào cho phép? | Dev thêm API, quên ghi quyền → Mặc định là cấm → Lỗi thì khách báo, không lộ dữ liệu
u 1 quản lý | u>s Duyệt đơn; s>p Vai này được DUYỆT? | An là quản lý → Quản lý được duyệt đơn → Người mới vào chỉ cần gán vai
u 1 khách; p - | u>s Xem /orders/6; s>db Đơn 6 của ai? | Đơn của bạn là số 5 → Sửa thành số 6 trên địa chỉ → Phải kiểm tra chủ đơn, không phải thì 404
u 1 trưởng phòng | u>s Xuất Excel; s>db WHERE phòng = 3 | Từng đơn thì có kiểm tra → Nút Xuất Excel lại trả hết → Lọc ngay trong câu query
p Phòng 3, dưới 50 triệu; db Đơn phòng 3, 40 triệu | u>s Duyệt đơn 40 triệu; s>p Được tới đâu?; s>db Đơn này bao nhiêu? | Trưởng phòng 3 duyệt đơn → Đơn của phòng 3: đúng → 40 dưới 50 triệu: cho duyệt
u Nhân viên công ty A; p -; db Hóa đơn của A và B | u>s Xem hóa đơn; s>db Chỉ lấy của A | Hai công ty dùng chung một hệ thống → Code quên lọc thì A thấy hóa đơn của B → Để database tự lọc thêm một lớp
u Vừa bị thu quyền; db - | u>s Vẫn bấm duyệt; s>p Còn quyền không? | Sếp thu quyền lúc 10:00 → Token cũ ghi quyền tới 10:15 → Hỏi lại bảng quyền thì chặn được ngay
u Nhân viên thử duyệt | u>s Phải bị chặn; s>p Vai này được không? | Ai cũng test “được phép” → Lỗi lại nằm ở “bị cấm” → Thử mọi vai với mọi API
u 1 nhân viên; db CPU 20% | u>s Duyệt đơn; s>p Có quyền không?; s>db Đúng đơn không? | Mặc định cấm → Kiểm tra quyền theo vai → Kiểm tra thêm đơn có thuộc người đó`;
HINH.crypto=`
u 1 khách ở quán cà phê; s CPU 20%; db CPU 20% | u>s matkhau123, ai cũng đọc được | Khách dùng wifi quán → Mật khẩu đi dưới dạng chữ thường → Người ngồi cạnh đọc được
u 1 khách | u>s Mã hóa đường truyền; s>db Băm mật khẩu; s>k Lấy khóa | Mã hóa: giấu, mở lại được → Băm: so sánh, không mở lại được → Ký: chứng minh ai gửi, không bị sửa
k - | u>s Người ngoài chỉ thấy chữ loạn | Server đưa chứng chỉ, chứng minh là shop.vn → Hai bên thống nhất khóa chung → Từ đó mọi thứ đều được khóa
| u>s Đăng nhập; s>db So bản băm | Mật khẩu chỉ cần so, không cần đọc lại → Băm một chiều kèm chuỗi ngẫu nhiên → Hai người trùng mật khẩu vẫn ra khác nhau
s CPU 45% | u>s Đăng nhập; s>db So bản băm, ~0,3 giây | Argon2id tốn cả RAM nên khó dò → BCrypt vẫn ổn, có sẵn trong Spring → Chỉnh cho mỗi lần băm khoảng 0,3 giây
u -; s CPU 20% | s>k Xin khóa; s>db Ghi số giấy tờ đã khóa | Mất ổ đĩa: mã hóa cả ổ là đủ → Người có quyền đọc database: chưa đủ → Cột nhạy cảm thì mã hóa ngay trong app
| s>k Xin khóa; s>db Ghi IV kèm dữ liệu | Mỗi lần mã hóa dùng một số mới → Dùng lại số cũ là bị dò ra → AES-GCM còn báo nếu ai sửa trộm
db 100 triệu dòng | s>k Mở khóa con giùm; s>db Dữ liệu khóa bằng khóa con | Khóa con khóa dữ liệu → Khóa chủ khóa các khóa con → Đổi khóa chủ, khỏi đụng 100 triệu dòng
db CPU 20% | s>k Cho tôi mật khẩu database | Ghi mật khẩu trong code là lên Git → Để ở Vault, chạy mới xin → Máy nào được xin thì khai báo rõ
| s>k Lấy mật khẩu mới; s>db Nối lại bằng mật khẩu mới | Đổi mật khẩu trước, ngay lập tức → Xem log có ai lạ đã vào chưa → Rồi mới dọn lịch sử Git
u 1 khách | u>s HTTPS; s>k Xin khóa; s>db Ghi bản đã khóa | Trên đường: HTTPS → Mật khẩu: băm chậm → Giấy tờ: mã hóa, khóa để ở chỗ khác`;
HINH.testing=`
d 1 người | d>u Sửa giảm giá, đẩy lên luôn | Sửa phần giảm giá → Không có test nào báo → Khách phát hiện hoàn tiền bị sai
u 500 test, 3 giây | d>u Giỏ 500k thì giảm 50k? | Thử từng mẩu tính toán → Không cần database, không cần mạng → 500 test chạy trong 3 giây
| d>u Vào 500k, ra 450k | Test kết quả: sửa bên trong vẫn chạy → Test từng lời gọi hàm: sửa là vỡ → Chỉ hỏi vào gì, ra gì
i 60 test, 40 giây; db PostgreSQL thật | d>u Chạy trước, nhanh; u>i Qua rồi mới tới; i>db Query thật | Câu query đúng hay sai → Chỉ database thật mới biết → Docker bật lên, test xong thì bỏ
| d>u Chạy trước; u>i Giả đối tác trả 500; i>db Đơn ở trạng thái nào? | Không nhờ ngân hàng trả lỗi được → Dựng server giả, bảo gì trả nấy → Thử lỗi, thử chậm, thử trả rác
| d>u Chạy trước; u>i 50 người cùng mua 1 ghế; i>db Tranh ghế 12A | 50 luồng cùng mua ghế 12A → Đếm số vé tạo ra → Đúng 1 vé là đạt
db -; e 5 test, 6 phút | d>u Chạy liên tục; u>i Mỗi lần push; u>e Trước khi phát hành | Bấm thật trên trình duyệt → Giống khách nhất, nhưng chậm nhất → Chỉ giữ vài luồng quan trọng
| d>u Chạy liên tục; u>i Mỗi lần push; u>e Chạy 10 lần, đỏ 2 | Lúc đỏ lúc xanh → Cả nhóm quen bấm chạy lại → Lỗi thật cũng bị bỏ qua
i 1.000 khách giả; e - | d>u Kịch bản mua hàng; u>i Tăng dần khách giả; i>db Query thật | Tăng dần tới 1.000 khách giả → Xem lúc nào độ trễ vọt lên → Biết trước giới hạn
i 60 test, 40 giây; e 5 test, 6 phút; db - | d>u Rất nhiều; u>i Vừa phải; u>e Vài cái | Tính toán: unit test nhiều → Chạm database: test với database thật → Vài luồng chính: test trên trình duyệt`;
HINH.cicd=`
d 1 người, 7 giờ tối; a CPU 0%; b CPU 60% | d>a Copy tay file jar | Tối thứ Sáu, copy file bằng tay → Nhầm file cấu hình của bản test → Server 1 không chạy được
d 1 người; a CPU 40%; b CPU 40%; c 340 test | d>c Push code | Push là máy tự biên dịch → Chạy test, quét lỗi bảo mật → Đỏ thì không cho đi tiếp
| d>c Push code | 40 phút thì ai cũng gom nhiều việc vào một lần → Cho chạy song song, nhớ thư viện đã tải → Còn 8 phút
| d>c Push code; c>g Cất bản a1b2c3 | Đóng gói một lần → Test chạy bản a1b2c3 → Production cũng đúng bản a1b2c3
g - | d>c Bấm deploy; c>a Thay bản mới; c>b Chờ tới lượt | Rút Server 1 ra, thay bản mới → Khỏe rồi mới cho nhận khách → Xong mới tới Server 2
d - | c>a Đã nhận khách; c>b Tắt nhẹ nhàng | Báo Server 2 ngừng nhận khách mới → Chờ nó làm nốt 3 request → Rồi mới tắt
g -; a CPU 40%, Lỗi 0,1%; b CPU 40%, Lỗi 0,1% | c>a 95% khách; c>b 5% khách | Cho 5% khách vào bản mới → So tỉ lệ lỗi hai bên → Ổn thì tăng dần, lỗi thì rút
a CPU 40%; b CPU 40% | c>a Đã có code, còn tắt; c>b Đã có code, còn tắt | Đưa code lên nhưng để tắt → Bật cho 5% khách → Lỗi thì tắt, khỏi deploy lại
| c>a Ghi cả hai cột; c>b Còn đọc cột cũ | Bản mới và cũ chạy cùng lúc → Đổi tên cột ngay là bản cũ chết → Thêm cột, chép, chuyển đọc, rồi mới xóa
| c>a Quay về bản trước; c>b Quay về bản trước | Bản mới lỗi → Quay về bản cũ trong vài phút → Tìm nguyên nhân sau
| d>c Push code; c>g Cất bản a1b2c3 | Push, test, đóng gói một lần → Thay từng máy, kiểm tra sẵn sàng → Lỗi thì quay về bản trước`;
HINH.hldlld=`
u 1.000 người/giây; g CPU 20%; o CPU 35%; p CPU 25% | u>g Mua hàng; g>o Đặt đơn; g>p Trả tiền | HLD: gồm những ô nào, nối ra sao → LLD: bên trong một ô làm thế nào → Vẽ khung trước, đào sâu sau
| u>g 5 phút hỏi, 5 phút tính; g>o 10 phút vẽ, 20 phút đào sâu | 45 phút cho cả bài → Hỏi và ước lượng 10 phút → Để dành 20 phút cho chỗ khó
u Bao nhiêu người?; g -; o - | u>g Khách làm được gì? | Đừng vẽ vội → Hỏi làm gì, bao nhiêu người, đọc hay ghi nhiều → Chốt phạm vi rồi mới vẽ
u 1.000 người/giây; g CPU 20%; o CPU 35% | u>g Trả lời dưới 300 ms; g>o Không được mất đơn | Nhanh cỡ nào → Được ngừng bao lâu → Mất dữ liệu có sao không
d CPU 30% | u>g Bấm mua; g>o Tạo đơn; o>d Lưu đơn | Vẽ ít ô nhất để chạy được → Kể một lần bấm mua đi qua đâu → Thiếu gì mới thêm ô
| u>g POST /orders; g>o Tạo đơn; o>d orders, items, payments | Viết ra client gọi gì → Viết ra ba bảng chính → Ô vẽ ra phải khớp với hai thứ đó
u - | o>d Khóa bằng version | Chọn một ô khó → Nói rõ bảng, API, trạng thái → Nói cả lúc hai người cùng sửa
| o>d MỚI → ĐÃ TRẢ → GIAO | Vẽ các trạng thái của đơn → Chỉ cho đi theo mũi tên → Đơn đã giao thì không hủy được
u 10.000 người/giây; g CPU 60%; o CPU 85%; p CPU 90%; d CPU 95% | u>g Đông gấp 10; g>o Tạo đơn dồn dập; o>d Nghẽn trước ở đây; g>p Đối tác chậm thì sao? | Đông gấp 10, nơi nào nghẽn trước → Ô nào chết thì sập hết → Tự nói ra trước khi bị hỏi
u 1.000 người/giây; g CPU 20%; o CPU 35%; p CPU 25%; d CPU 30% | u>g Mua hàng; g>o Đặt đơn; o>d Lưu đơn | Vừa vẽ vừa nói vì sao → Đưa hai cách, nêu cái giá → Chọn một và nói lý do`;
HINH.shorturl=`
u 4.000 người/giây; s CPU 35%; db CPU 60% | u>s Bấm link ngắn; s>db aB3xK9z là link nào? | Đề cho:: 100 triệu link mới mỗi tháng, mở gấp 100 lần tạo → Yêu cầu:: Bấm link là chuyển ngay → Cần tìm:: Mã dài mấy ký tự, cần gì để mở nhanh?
u 100 triệu link/tháng; db CPU 30%, 6 tỷ link | u>s Tạo link; s>db Lưu mã 7 ký tự | Công thức:: Link mỗi tháng × số tháng → Thay số:: 100 triệu × 60 = 6 tỷ link, 6 ký tự có 57 tỷ mã → Kết quả:: Dùng 7 ký tự, 3.500 tỷ mã cho khó dò
u 40 người/giây; id Phát từng 1.000 số | u>s Rút gọn link này; s>id Xin số mới; s>db Lưu mã và link gốc | Xin số 125 → Đổi sang hệ 62 ký tự ra 21 → Số không trùng nên mã không trùng
| u>s Rút gọn link này; s>id Băm hoặc xin số; s>db Trùng thì báo lỗi | Băm rồi cắt 7 ký tự: có thể trùng → Lấy từ số: không trùng nhưng đoán được → Xáo số trước khi đổi là xong
u 4.000 người/giây; id -; s CPU 30%; c CPU 15%; db CPU 4% | u>s Bấm link ngắn; s>c Mã này là link nào?; s>db 5% chưa có | 100 lần bấm → 95 lần Redis trả lời → Khách được chuyển đi sau 5 ms
u 200.000 người/giây; s CPU 70%; c CPU 100% | u>s Cùng bấm link của ca sĩ; s>c 5 giây hỏi một lần | Một link, 200.000 người bấm mỗi giây → Một máy Redis không chịu nổi → Giữ sẵn trong RAM server 5 giây
u 4.000 người/giây; s CPU 30%; c CPU 15% | u>s Bấm link ngắn; s>c Mã này là link nào? | 301: trình duyệt nhớ, lần sau không hỏi mình → 302: lần nào cũng hỏi, đếm được → Cần thống kê thì dùng 302
k 4.000 tin/giây; db CPU 10% | u>s Bấm link ngắn; s>c Tra mã; s>k Vừa có 1 lượt bấm; k>db Gộp lại, 10 giây ghi 1 lần | Chuyển khách đi ngay → Báo “có một lượt bấm” vào Kafka → Gộp lại rồi mới ghi database
u 1 kẻ lừa đảo; k - | u>s Rút gọn trang giả ngân hàng; s>db Đánh dấu khóa | Link ngắn che mất địa chỉ thật → Kiểm tra với danh sách trang lừa đảo → Khóa và xóa khỏi cache
u Bấm link đã hết hạn | u>s Bấm link năm ngoái; s>c Còn hạn không? | Mở link thì xem hạn trước → Quá hạn trả 410 → Đêm mới xóa thật, từng mẻ nhỏ
u 4.000 người/giây; k 4.000 tin/giây; db CPU 4% | u>s Bấm link ngắn; s>c Tra mã; s>k Có lượt bấm; k>db Gộp rồi ghi | Đọc gấp 100 lần ghi nên cache trước → Mã 7 ký tự sinh từ số → Đếm lượt bấm ở phía sau`;
HINH.feed=`
u 5.000 người/giây; s CPU 35%; db CPU 45% | u>s Mở app xem bài mới; s>db Bài của 200 người | Đề cho:: Mỗi người theo dõi 200 người → Yêu cầu:: Mở app là thấy bài mới ngay → Để ý:: Đọc gấp nhiều lần đăng
u 10 triệu người/ngày | u>s Mở app 40 lần/ngày; s>db 1 triệu bài/ngày | Công thức:: Số lần mỗi ngày ÷ 86.400 giây → Thay số:: 1 triệu bài và 400 triệu lượt mở → Kết quả:: Đăng 12/giây, mở app 5.000/giây
u 5.000 người/giây; s CPU 60%; db CPU 98% | u>s Mở app; s>db Gom bài của 200 người | Mở app mới đi gom bài → Đọc 200 người, trộn, sắp xếp → Mất 800 ms, database kiệt sức
s CPU 30%; db CPU 15%; c CPU 25%; a 1 người, 300 người theo dõi; q CPU 40% | a>q Đăng 1 bài; u>s Mở app; s>c Lấy danh sách có sẵn | Đăng bài xong là chép vào 300 hòm thư → Mở app chỉ lấy hòm thư của mình → Còn 20 ms
c RAM 60% | a>q Đăng bài 8842; q>c Thêm 8842 vào từng danh sách; u>s Mở app; s>c Lấy 20 bài đầu | Mỗi người một danh sách xếp theo giờ → Chỉ cất mã bài, không cất nội dung → Giữ 500 bài gần nhất
a -; q -; db CPU 35% | u>s Mở app; s>c Bài bạn bè; s>db Bài của ca sĩ | Ca sĩ có 10 triệu người theo dõi → Chép 10 triệu lần thì quá lâu → Người nổi tiếng: lúc đọc mới lấy
a 1 người, 300 người theo dõi; c RAM 30%; q CPU 20%; db CPU 15% | a>q Đăng 1 bài; q>c Chép cho 150 người; u>s Mở app; s>c Lấy danh sách | Nửa số tài khoản cả tháng không vào → Không chép cho họ → RAM giảm một nửa, họ quay lại thì dựng lại
u 1 người đang kéo xuống | u>s Cho 20 bài tiếp theo; s>c Các bài cũ hơn 8841 | Bài mới chen vào đầu danh sách → “Trang 2” bị lệch, thấy bài trùng → Nhớ bài cuối đã xem thì không lệch
| u>s Mở app; s>c Lấy mã bài; s>db Bài nào còn? | Xóa khỏi 300 danh sách thì tốn → Cứ để mã bài ở đó → Lúc hiện ra mới bỏ bài đã xóa
s CPU 55% | u>s Mở app; s>c Lấy 300 bài | Lấy 300 bài ứng viên → Chấm điểm: mới, thân, hay bấm thích → Đưa 20 bài điểm cao nhất
u 5.000 người/giây; s CPU 30%; db CPU 15% | u>s Mở app; s>c Danh sách có sẵn; s>db Bài người nổi tiếng | Đăng là chép sẵn mã bài → Người nổi tiếng thì lúc đọc mới lấy → Kéo tiếp bằng con trỏ`;
HINH.chat=`
s CPU 30%; t CPU 30% | a>s Tối nay ăn gì?; t>b Tối nay ăn gì? | Đề cho:: An nhắn cho Bình, 1 triệu người cùng dùng → Yêu cầu:: Tới trong chưa đầy 1 giây → Không được:: Mất tin, kể cả khi rớt mạng
s 50.000 kết nối; t 50.000 kết nối | a>s Mở app, giữ kết nối; b>t Mở app, giữ kết nối; s>r An ở Server 1; t>r Bình ở Server 2 | Mở app là nối vào một server → Server ghi lại ai đang ở đâu → Cần tìm Bình thì tra kho chung
s RAM 70%; t RAM 70% | a>s 1 kết nối, vài chục KB; b>t 1 kết nối, vài chục KB; s>r Báo ai đang nối; t>r Báo ai đang nối | 1 triệu người cùng mở app → Mỗi máy giữ khoảng 80.000 người → Cần chừng 13-15 máy
s CPU 30%; t CPU 30% | a>s Tối nay ăn gì?; s>r Gửi cho Bình; r>t Bình ở bên bạn; t>b Tối nay ăn gì? | An nối Server 1, Bình nối Server 2 → Server 1 đưa tin lên kênh chung → Server 2 đẩy xuống cho Bình
d CPU 35% | a>s Tối nay ăn gì?; s>d Lưu tin 128; s>r Rồi mới chuyển; r>t Chuyển tiếp; t>b Đẩy xuống | Lưu tin trước, đánh số 128 → Báo An một dấu tick → Server chết thì tin vẫn còn
r -; t -; b - | a>s Xem lại cuộc trò chuyện; s>d 50 tin mới nhất | Lần nào cũng hỏi “50 tin gần nhất” → Xếp tin theo từng cuộc, theo số → Đọc một chỗ là đủ
r CPU 10%; p Gửi qua Apple, Google | a>s Tối nay ăn gì?; s>d Lưu tin 128; s>r Bình có ở đâu không?; r>p Không thấy, báo đẩy | Bình tắt máy, không ở server nào → Gửi thông báo đẩy → Mở app thì xin các tin sau số cuối
p - | b>t Tôi đọc tới 128; t>r Báo máy khác của Bình; r>d Lưu mốc 128 | Bình đọc trên điện thoại → Ghi mốc “đã đọc 128” → Máy tính của Bình cũng hết báo đỏ
a 500 bạn bè | a>s Tôi còn đây; s>r Gia hạn 30 giây; b>t An có online không?; t>r Tra An | Báo cho 500 bạn mỗi lần vào ra thì tốn → Chỉ ghi “An còn đây”, hạn 30 giây → Ai mở khung chat mới hỏi
d - | a>s Gói đã khóa; s>r Gói đã khóa; r>t Gói đã khóa; t>b Mở bằng khóa của Bình | Khóa trên máy An → Server chỉ thấy gói kín → Mất tìm kiếm trên server, đổi máy khó hơn
d CPU 50%; b 1 trong 50.000 người | a>s Thông báo cả nhóm; s>d Lưu 1 lần; s>r Nhóm có tin mới; r>t Chỉ báo có tin; t>b Đang mở thì lấy về | Nhóm 5 người: gửi từng người → Nhóm 50.000: chỉ báo “có tin” → Ai đang mở mới tự lấy về
d CPU 35%; b - | a>s Tối nay ăn gì?; s>d Lưu, đánh số; s>r Chuyển sang; r>t Chuyển tiếp; t>b Đẩy xuống | Mỗi người giữ một kết nối → Lưu trước, đánh số, rồi mới chuyển → Vắng mặt thì báo đẩy`;
HINH.idem=`
u Bấm trả tiền 2 lần; s CPU 20%; db -400.000 | u>s Trả 200.000; s>db Trừ 200.000 | Lần 1 trừ xong nhưng rớt mạng → Khách tưởng lỗi, bấm lại → Trừ hai lần, mất 400.000
db - | u>s Trả 200.000, mã abc; s>k Có abc chưa? | App tạo mã abc cho lần trả này → Bấm lại vẫn gửi mã abc → Server biết đó là cùng một lần
u Bấm lần 1; db -200.000 | u>s Trả 200.000, mã abc; s>k Ghi abc: đang làm; s>db Trừ 200.000 | Chưa có abc → Ghi abc rồi trừ tiền → Lưu kết quả kèm mã
u Bấm lần 2 | u>s Trả 200.000, mã abc; s>k Có abc chưa? | Mã abc đã xong → Đưa lại kết quả cũ → Không trừ thêm đồng nào
u Bấm đúp, cách 5 ms | u>s Hai lần cùng mã abc; s>k Lần 2: đang làm rồi; s>db Chỉ lần 1 trừ tiền | Lần 1 chưa xong, lần 2 đã tới → Thấy abc đang làm → Trả 409, bảo khách chờ chút
u Bấm lại mãi | u>s Mã abc; s>k abc vẫn đang làm | Ghi “đang làm” rồi server chết → Bấm lại lần nào cũng 409 → Đặt hạn cho mã, rồi hỏi lại ngân hàng
u Đơn khác, mã cũ; s CPU 20% | u>s Trả 500.000, mã abc; s>k abc là 200.000 mà? | App lỗi, dùng lại mã cũ → Trả kết quả cũ thì khách tưởng xong → So nội dung, khác thì báo lỗi
u Bấm 10 lần; db CPU 20% | u>s Đánh dấu ĐÃ GIAO; s>db Đặt = GIAO | “Đặt là ĐÃ GIAO” 10 lần vẫn thế → “Cộng thêm 1” thì sai → Viết được kiểu “đặt là” thì khỏi cần mã
u Kafka gửi lại tin | u>s Tin 1024, lần 2; s>k Tin 1024 làm chưa?; s>db Trừ kho, cùng transaction | Kafka có thể gửi lại tin 1024 → Tra xem đã làm chưa → Làm rồi thì bỏ qua
u Bấm trả tiền 2 lần | u>s Trả 200.000, mã abc; s>k Có abc chưa? | Mỗi lần trả tiền một mã riêng → Mã đầu thì làm, mã sau nhận kết quả cũ → UNIQUE để không lọt cả hai`;
HINH.breaker=`
u 100 người/giây; s CPU 5%, 200/200 thread; p CPU 100% | u>s Thanh toán; s>p Chờ 20 giây | Payment chậm 20 giây → Thread đứng chờ hết 200 → Cả trang xem đơn cũng chết
s CPU 25%, 30/200 thread; p CPU 40%; c Lỗi 5% | u>s Thanh toán; s>c Qua cầu dao; c>p Cho đi tiếp | Bình thường thì cho qua → Đếm 20 lần gần nhất → Lỗi ít nên giữ mạch đóng
c Lỗi 60%; p CPU 100% | u>s Thanh toán; s>c Bị chặn ngay; c>f Trả lời dự phòng | Lỗi quá 50% thì ngắt → Khách nhận câu trả lời ngay → Payment được nghỉ để hồi phục
c 3 lần thử; p CPU 50% | u>s Thanh toán; s>c Phần lớn vẫn chặn; c>f Trả lời dự phòng; c>p Thả 3 request dò | Nghỉ 10 giây → Thả 3 request đi dò → Ổn thì nối mạch, lỗi thì ngắt tiếp
c -; p CPU 40% | u>s Thanh toán; s>c Qua cầu dao; c>p Cho đi tiếp | Nhìn 20 lần gần nhất → Lỗi từ 50% mới ngắt → Ngưỡng thấp quá thì ngắt oan
c Lỗi 0%; p CPU 100% | u>s Thanh toán; s>c Bị chặn ngay; c>f Trả lời dự phòng; c>p Cái nào cũng 20 giây | Không lỗi cái nào → Nhưng cái nào cũng mất 20 giây → Đếm cả lần chậm, quá nhiều thì ngắt
u Khách gõ nhầm số thẻ; c -; p CPU 40% | u>s Thẻ 4111 sai số; s>c Qua cầu dao; c>p Thẻ này sai | Khách gõ sai thẻ → Payment trả 400, vẫn khỏe → Không tính là lỗi của Payment
u 100 người/giây; p CPU 100% | u>s Xem tỉ giá; s>c Bị chặn ngay; c>f Tỉ giá lúc 9:30 | Tỉ giá hỏng: hiện số cũ, ghi rõ giờ → Gợi ý hỏng: hiện hàng bán chạy → Trừ tiền hỏng: nói thật, đừng giả vờ xong
s CPU 25%; c 20/20 chỗ | u>s Xem đơn, xem hàng; s>c Tối đa 20 chỗ; c>p Treo | Payment chỉ được giữ 20 thread → Payment treo thì mất đúng 20 → 170 thread còn lại vẫn phục vụ
s CPU 25%, 30/200 thread; c Lỗi 1%; p CPU 40%; f Sẵn sàng | u>s Thanh toán; s>c Qua cầu dao; c>p Cho đi tiếp | Chờ có giới hạn → Lỗi nhiều hoặc chậm nhiều thì ngắt → Có câu trả lời dự phòng thật thà`;
HINH.flashsale=`
u 50.000 người; g CPU 70%; s CPU 95%; db CPU 100%, 200/200 kết nối | u>g Cùng bấm mua lúc 10 giờ; g>s 10.000/giây; s>db Tranh nhau 1 dòng kho | Đề cho:: 100 món, 50.000 người bấm cùng lúc → Vấn đề:: Tất cả tranh nhau 1 dòng kho → Yêu cầu:: Không sập, không bán lố
s CPU 60%; db CPU 20% | u>g 10.000 lượt/giây; g>s Lọc dần; s>db Chỉ 100 đơn | Công thức:: Người không mua được ÷ tổng số người → Thay số:: (50.000 − 100) ÷ 50.000 → Kết quả:: 99,8% bị loại, loại càng sớm càng rẻ
g CPU 60%; s CPU 25% | u>g Cả người lẫn bot; g>s 1.000/giây | Trang tĩnh để CDN lo → Mỗi người chỉ được bấm vài lần → Bot bị loại, còn 10% đi tiếp
u 50.000 người trong phòng chờ | u>g Số thứ tự của tôi?; g>s 500 người/giây | Mọi người vào phòng chờ trước giờ → 10 giờ xáo ngẫu nhiên → Cho vào 500 người mỗi giây
u 500 người/giây; r CPU 20% | u>g Mua ngay; g>s Mua ngay; s>r Còn thì trừ 1 | Kho để trong Redis: 100 → Kiểm tra và trừ một lần → Về 0 thì báo hết ngay
| u>g Mua ngay; g>s Mua ngay; s>r An mua chưa? Còn không? | An mua rồi thì từ chối → Còn hàng thì trừ 1 → Ghi tên An, tất cả trong một lần chạy
k 100 việc; w CPU 30%; db CPU 25% | u>g Mua ngay; g>s Mua ngay; s>r Trừ 1; s>k Đơn của An; k>w Lấy từng đơn; w>db Ghi đơn | Trừ được thì bỏ đơn vào Kafka → Báo khách “đang xử lý” → Worker ghi database từ từ
s -; k -; w -; db - | u>g Mua ngay; g>s Mua ngay; s>r Đã trừ 1 | Trừ kho trong Redis xong → Server chết trước khi gửi đơn → Mất một món mà không có đơn
u -; g -; s CPU 25%; k 100 việc; w CPU 30%; db CPU 25% | s>k Đơn của An; k>w Lấy từng đơn; w>db Trừ nếu còn > 0; w>r Quá 10 phút: trả lại 1 | Redis có thể sai → Database kiểm tra lại lần cuối → 10 phút không trả tiền thì trả hàng về kho
s -; k - | w>r Còn 12, giữ 8; w>db Đã bán 80 | 12 còn + 8 đang giữ + 80 đã bán = 100 → Khớp là đúng → Lệch thì sửa Redis theo database
s CPU 25%; k 100 việc; r - | s>k Đơn mới; k>w Lấy từng đơn; w>db Hết hàng thì từ chối | Redis chết, bản sao thiếu 3 lệnh trừ → Bán lố 3 đơn → Database từ chối 3 đơn đó
u 1 khách đang chờ; g CPU 30%; r - | w>s An mua được rồi; s>g Chuyển tiếp; g>u Bạn mua được rồi; k>w Lấy đơn của An; w>db Ghi đơn | Worker ghi đơn xong → Đẩy kết quả về màn hình khách → Mất mạng thì vào lại đọc từ database
u 50.000 người; g CPU 60%; r CPU 20% | u>g Mua ngay; g>s 500/giây; s>r Trừ 1; s>k Bỏ đơn vào hàng; k>w Lấy từng đơn; w>db Ghi đơn | Chặn bớt từ cửa → Trừ kho trong Redis, ghi đơn từ từ → Database là chốt cuối`;
HINH['git-khu']=`
w Không biết bản nào chạy | w>i Chưa dùng Git | Chép cả thư mục ra để giữ → Một tháng có 12 bản → Không biết bản nào chạy được
w 3 file đang sửa; i 1 file; r 24 commit | w>i git add; i>r git commit | Sửa ở thư mục làm việc → Chọn vào staging → Cất vào repo
i -; w - | w>i git add 2 file | Sửa 5 file cho hai việc → Chỉ 2 file thuộc việc này → add đúng 2 file đó
r 25 commit | i>r git commit -m "Sửa giảm giá" | 2 file đang chọn → Chụp lại thành một commit → Có mã a1b2c3d, có tên, có giờ
w 3 file đỏ; i 2 file xanh | w>i git status | Không nhớ đang làm tới đâu → Gõ git status → Đỏ là chưa chọn, xanh là đã chọn
r 25 commit; h 22 commit; w -; i - | r>h git push | Commit mới chỉ nằm trên máy bạn → git push gửi lên GitHub → Hỏng ổ cứng vẫn còn
h 25 commit | h>r git clone; r>i Có sẵn bản mới nhất; i>w Mở ra làm việc | Dự án mới: git init → Dự án có sẵn: git clone → Lấy cả code lẫn lịch sử
w 3 file đang sửa; i 1 file | w>i git add; i>r git commit; r>h git push | Git: công cụ trên máy bạn → GitHub: trang web cất bản chung → Không có mạng vẫn commit được`;
HINH['git-commit']=`
w 1 file đang sửa; i 1 file | w>i git add .; i>r "update" | Hôm qua ai sửa gì? → 14 commit cùng tên “update” → Phải mở từng cái ra xem
| w>i Chưa chọn; i>r Sắp lưu | git diff: phần chưa chọn → git diff --staged: phần sắp lưu → Nhìn lại rồi mới commit
w 1 file, 2 việc; i - | w>i git add -p: lấy khúc này; i>r Chỉ phần sửa lỗi | Một file vừa sửa lỗi vừa đổi tên → Hỏi từng khúc: lấy không? → Hai việc thành hai commit
w -; r Sửa giảm giá âm khi giỏ rỗng | i>r Vì sao phải sửa | Code đã cho thấy sửa thế nào → Lời nhắn nói vì sao sửa → Nửa năm sau đọc vẫn hiểu
r - | w>i git add file sót; i>r git commit --amend | Commit rồi mới nhớ sót file → add file đó, chạy --amend → Commit cũ được thay bằng commit mới
| w>i .gitignore chặn lại; i>r Commit sạch | .env có mật khẩu, target/ thì nặng → Ghi tên vào .gitignore → Git coi như không thấy
w 1 việc; r Chạy được, đọc là hiểu | w>i git add đúng file; i>r git commit | Mỗi commit một việc → Lấy ra là chạy được → Lời nhắn nói rõ vì sao`;
HINH['git-nhanh']=`
a Bản đầu; b Đang chạy tốt; c Thanh toán làm dở | a>b Nối tiếp; b>c Viết thẳng lên main | Làm dở ngay trên main → Khách báo lỗi gấp → Không đưa bản sửa lên được
| a>b git branch tinh-nang | Nhánh chỉ là cái nhãn → Dán vào commit B → Không chép code nên tạo tức thì
b -; d Việc của bạn; e Việc của bạn | a>b Nối tiếp; b>d git switch -c tinh-nang; d>e Commit tiếp | Một lệnh vừa tạo vừa chuyển sang → Commit D, E chỉ nằm ở nhánh này → main vẫn đứng ở B
c Đồng nghiệp gộp vào | a>b Nối tiếp; b>c main đi tiếp; b>d Bạn rẽ ra; d>e Bạn viết tiếp | Bạn viết D, E → Đồng nghiệp đưa C vào main → Hai đường tách nhau từ B
| b>d Nhánh của bạn; d>e Chưa gộp vào main | -d: chỉ xóa khi đã gộp, an toàn → -D: xóa luôn → Chưa gộp thì D, E mất nhãn, khó tìm
b -; c -; a - | a>b git switch về lại; b>c main ở đây | Chuyển thẳng tới commit A để xem → Không đứng trên nhánh nào → Commit ở đây dễ lạc, tạo nhánh trước đã
| a>b Sửa lỗi gấp ở main; b>d git stash push | Đang dở mà phải sửa gấp → git stash cất tạm vào ngăn → Sửa xong, git stash pop lấy ra
b Điểm tách; d Việc đang dở; e Việc đang dở | a>b Nối tiếp; b>c Sửa lỗi gấp; b>d Việc của bạn; d>e Quay lại làm tiếp | Cất việc đang dở → Tạo nhánh sửa lỗi từ main → Gộp xong, quay lại nhánh cũ`;
HINH['git-remote']=`
m -; r 24 commit; h 26 commit | r>h Không tự đồng bộ | Đồng nghiệp vừa đẩy lên 2 commit → Máy bạn không hề biết → Phải tự gõ lệnh để lấy
o 26 commit | h>o git fetch | git fetch tải tin mới về → Chỉ đổi nhãn origin/main → File bạn đang mở không đổi
r 26 commit | h>o git fetch; o>r rồi git merge | git pull là hai việc liền nhau → Tải về → Rồi gộp vào nhánh đang đứng
m Bạn; r 28 commit; h 28 commit | m>r git commit; r>h git push -u origin | Commit nằm trên máy → git push đưa lên → Lần đầu thêm -u để nối hai nhánh
r 28 commit; h 29 commit; b Đẩy lên trước 5 phút | b>h git push: được; r>h git push: bị từ chối | Đồng nghiệp đẩy lên trước → GitHub có commit bạn chưa có → Kéo về, gộp, rồi đẩy lại
b Commit của họ còn trên đó | r>h push --force-with-lease | --force: ghi đè, mất commit người khác → --force-with-lease: có commit lạ thì dừng → Luôn dùng cách sau
b -; h - | m>r git push; r>h Ký bằng khóa, khỏi mật khẩu | Tạo một cặp khóa → Nửa công khai đưa lên GitHub → Nửa bí mật ở lại máy, đừng gửi ai
o Bớt 12 nhánh đã xóa | h>o git fetch --prune | Nhánh đã xóa trên GitHub → Máy bạn vẫn hiện tên → Thêm --prune để dọn
o 29 commit; h 29 commit; r 29 commit | h>o git fetch: tới đây; o>r git pull: tới tận đây | fetch: chỉ tải về xem → pull: tải về và gộp luôn → Muốn xem trước thì fetch`;
HINH['git-merge']=`
b main đang ở đây | a>b Nối tiếp; b>d Nhánh của bạn; d>e git merge tinh-nang | main chưa có gì mới từ B → Chỉ cần dời nhãn main tới E → Không tạo commit nào
b Điểm tách | a>b Nối tiếp; b>c main đi tiếp; b>d Bạn rẽ ra; d>e Bạn viết tiếp; c>m git merge; e>m Ghép vào | main có C, nhánh có D, E → Git ghép hai bên → Thành commit M có hai cha
b - | c>m Tôi đổi thành 90; e>m Tôi đổi thành 80 | Hai người sửa cùng một dòng giá → Git không đoán ai đúng → Dừng lại, đánh dấu trong file
| c>m Bỏ gia = 90; e>m Giữ gia = 80 | Mở file, chọn dòng đúng → Xóa ba dòng đánh dấu → Test, git add, git commit
| b>c Như chưa có gì; b>d Nhánh của bạn; d>e Còn nguyên | Gộp dở mà rối quá → git merge --abort → Về đúng lúc trước khi gộp
b Điểm tách cũ | a>b Nối tiếp; b>c main đi tiếp; c>m git rebase main | Lấy D, E đặt lại sau C → Lịch sử thành một đường thẳng → Nhưng là commit mới, mã khác
b - | b>d Đồng nghiệp đã kéo về; d>e Vẫn đang dùng; c>m Bạn ghi đè bản mới | Đồng nghiệp đang dùng D, E → Bạn rebase rồi ghi đè → Lịch sử rối, commit bị lặp
| a>b Nối tiếp; b>c main; c>m git rebase -i | Có 5 commit vụn: sửa, sửa nữa → Gộp thành 1 trước khi nhờ xem → Người xem đỡ mệt
d Việc của bạn; e Việc của bạn | a>b Nối tiếp; b>c main; c>m merge; b>d Bạn rẽ ra; d>e Viết tiếp; e>m merge | Merge: giữ nguyên lịch sử, an toàn → Rebase: thẳng, dễ đọc → Chỉ rebase nhánh chưa ai dùng`;
HINH['git-pr']=`
u Bạn, 6 giờ chiều; m Cả nhóm 6 người bị chặn | u>h Bỏ qua; h>m Push thẳng lên main | Push thẳng lên main → Code không biên dịch được → Cả nhóm 6 người không làm tiếp được
u Bạn; m - | u>h git push, gh pr create; h>m Chưa gộp | Tạo nhánh, commit, push → Mở pull request → Nhờ người xem rồi mới gộp
h Vì sao, đổi gì, thử sao | u>h Mô tả rõ; v>h Đọc là hiểu | 180 dòng: đọc 10 phút → 2.000 dòng: chẳng ai đọc kỹ → Chia nhỏ, viết rõ vì sao
h - | v>h Chỗ này thiếu kiểm tra null; u>h Đã sửa, thêm commit | Góp ý vào code, không vào người → Nói rõ cái nào bắt buộc → Sửa xong thì đẩy thêm commit
v - | h>m Squash and merge | Merge: giữ cả 5 commit → Squash: gộp thành 1 → Rebase: 5 commit xếp thẳng hàng
u Bạn; c 340 test | u>h Mở PR; h>c Chạy test; v>h Duyệt; h>m Đủ điều kiện mới gộp | Cấm push thẳng lên main → Phải có người duyệt → Phải xanh hết test
v -; c 338/340 test | u>h Đẩy thêm commit; h>c Chạy test; c>h Hỏng 2 cái | Mở PR là test tự chạy → Đỏ: xem log, sửa, đẩy lại → Xanh mới được gộp
c 340/340 test; v 1 người duyệt | u>h Mở PR; v>h Duyệt; h>c Chạy test; h>m Squash vào main | Mỗi việc một nhánh ngắn → Test xanh, một người duyệt → Gộp vào main, xóa nhánh`;
HINH['git-undo']=`
| w>i git add; i>r git commit; r>h git push | Muốn bỏ một thay đổi → Xem nó đang nằm ở đâu → Mỗi chỗ một lệnh khác
h - | i>w git restore file | Sửa hỏng, chưa add → git restore trả file về như cũ → Cẩn thận: phần vừa sửa mất hẳn
| i>w git restore --staged file | Lỡ add nhầm file → Lấy ra khỏi staging → Nội dung vẫn còn nguyên
| r>i git reset --soft HEAD~1 | Commit nhầm, chưa push → Gỡ commit cuối → Mọi thay đổi vẫn chọn sẵn
| r>i --mixed: gỡ cả staging; i>w --hard: xóa cả file | soft: chỉ lùi commit → mixed: bỏ thêm staging → hard: xóa luôn file đang sửa
| r>h git revert, git push | Commit lỗi đã push → Đừng xóa, người khác đang dùng → Thêm commit làm ngược lại
| w>i Chưa add; i>r Đã add; r>h Đã commit, đã push | Chưa push: restore, reset → Đã push: revert → Nhìn chỗ đang nằm mà chọn
| r>i reset: lùi lại; r>h revert: ghi thêm | reset: viết lại lịch sử → revert: ghi thêm một commit → Đã push thì dùng revert`;
HINH['git-cuu']=`
a 01/12; b 03/12; c 08/12; d 05/12; e 06/12 | a>b Nối tiếp; b>c main; b>d Nhánh; d>e Nhánh | git log --oneline --graph --all → Mỗi commit một dòng, có vẽ nhánh → Nhìn là biết ai tách từ đâu
| b>c git blame, git show | Dòng 42 lạ quá → git blame: commit C sửa → git show: xem vì sao sửa
| a>b Thêm hàm; b>c git log -S "tinhThue" | Hàm tinhThue biến mất → Tìm commit làm đổi số lần có chữ đó → Ra commit C đã xóa
| l>b git reflog; b>d reset --hard làm mất; d>e git branch cuu e4f5 | Lỡ reset --hard, mất D và E → git reflog vẫn nhớ mã của E → Tạo nhánh tại E là lấy lại được
| b>d Vẫn còn đó; d>e git branch tinh-nang e4f5 | Xóa nhầm nhánh → Chỉ mất cái nhãn, commit vẫn còn → Lấy mã từ reflog, gắn lại nhãn
| a>b Thử: tốt; b>c Thử: hỏng; c>m Đang hỏng | 100 commit, một cái gây lỗi → git bisect nhảy vào giữa để thử → Khoảng 7 lần là ra thủ phạm
| a>b Lỡ commit .env; b>c Xóa file: vô ích | Mật khẩu đã lên GitHub → Xóa file thì lịch sử vẫn còn → Đổi mật khẩu trước, dọn sau
| l>b git reflog; b>d Commit tưởng mất; d>e git branch cuu e4f5 | Commit rồi thì khó mất → reflog nhớ khoảng 90 ngày → Tìm mã, tạo nhánh tại đó`;
HINH['git-release']=`
| a>b Nối tiếp; b>c Thêm 30 commit | Khách báo lỗi trên production → main đã đi thêm 30 commit → Không biết bản nào đang chạy
| a>b git tag -a v1.4.0; b>c main đi tiếp | Nhánh thì trôi theo commit mới → Tag thì đứng yên → Nhìn tag là biết bản nào
| a>b Sửa lỗi; b>c Thêm tính năng; c>m Đổi cách dùng | Số cuối: sửa lỗi → Số giữa: thêm tính năng → Số đầu: bản cũ không dùng được nữa
b Có ghi chú, có file tải | a>b gh release create v1.4.0 | Tag chỉ là cái tên → Release thêm danh sách thay đổi → Và file để tải về
| a>b Đang chạy; b>c main, nhiều thứ dở; b>d git cherry-pick; d>e Gắn tag, deploy | Production ở v1.4.0 có lỗi → Tạo nhánh từ đúng tag đó → Chép riêng commit sửa, ra v1.4.1
b - | a>b Nối tiếp; b>c git push --tags; c>m GitHub Actions chạy | Đẩy tag v1.5.0 lên → Máy tự build, test → Tự phát hành, mật khẩu cất trong Secrets
| a>b Đang chạy; b>c main; b>d Sửa trên nhánh riêng; d>e Tag mới, deploy | Tạo nhánh từ tag đang chạy → Sửa, test, gắn v1.4.1 → Nhớ đưa bản sửa về main`;
