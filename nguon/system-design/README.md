# Wind System Design

Trang học System Design bằng tiếng Việt: sơ đồ động, bấm từng bước, cuối bài có câu hỏi phỏng vấn.

Mở `index.html` bằng trình duyệt là chạy. Trên Vercel là một project riêng, Root Directory là `system-design`.

## Thêm bài mới

1. Mở `js/course.js`, thêm id bài mới vào chương muốn đặt, ví dụ `'bai-moi'`. Chưa viết nội dung thì ghi `'bai-moi|Tên bài'`, menu hiện mờ.
2. Trong `js/lessons2.js`, thêm vào cuối, trước dấu `);`, một bài có đúng id (id chỉ dùng chữ thường không dấu, số và gạch nối):

```js
{id:'bai-moi',name:'Tên bài',desc:'Một câu giới thiệu.',vi:'Ví dụ đời thường.',
nodes:'u user -1 0 Khách; c t:CDN 0 1 CDN; s srv 1 2 Server',
steps:[
['Tên ngắn','Vấn đề','Tiêu đề bước','Đoạn giải thích.','Ý chính.','s:bad:Quá tải','u>c>s:req:2','Độ trễ=200 ms'],
],q:['backend-13']},
```

Menu tự mở bài, tự đếm tiến độ, tự thêm vào mục Tóm tắt.

## Sửa nội dung

- Bài học: `js/lessons.js` (bài đầu) và `js/lessons2.js` (bài bổ sung). `nodes` là `id loại cột hàng Tên`, thêm `*` trước id thì chỉ hiện khi bước đó nhắc tới.
- Mỗi bước: tên ngắn, nhãn, tiêu đề, giải thích, ý chính, trạng thái node, luồng chấm, số liệu, rồi phần thêm `{them:[đoạn], ma:'code', doi:[thay đổi]}`.
- `nguon:[['Tên','link']]` là tài liệu chính thức của bài, hiện ở cuối cột chữ.
- Đầu bài: `phut`, `muc`, `hoc` là `[điều học được, từ bước nào thì tick]`.
- Trạng thái: `db:bad:CPU 92%` (`ok`, `warn`, `bad`, `dim`), `-db` là ẩn.
- Luồng: `u>s>db|s>u:req:2` là đường đi, sau `|` là đường về, rồi tới kiểu (`req`, `ok`, `amb`, `bad`, `jam`, `slow`) và số chấm mỗi giây.
- Mọi bài đang mở. Muốn ẩn bài nào thì lọc `MO` ở đầu `js/app.js`. Bài chưa có `phut` hiện nhãn “Bản ngắn”.
- Câu hỏi phỏng vấn: dùng chung `../js/bank.js` và `../js/deep.js`. `q` của bài là mã câu, ví dụ `mq-0`. Tự chấm lưu trong trình duyệt, khóa `wsd-cham`.
- Bản thiết kế: `js/blueprints.js`, mỗi bản là một hệ thống, `phan` là phần giải thích từng khối.

## Nguồn

Cách học theo từng bước và thứ tự các chủ đề dựa theo khóa [System Design](https://designed-to-scale.vercel.app) của Dilum Sanjaya ([@DilumSanjaya](https://x.com/DilumSanjaya)). Hình vẽ, code và lời giải thích ở đây làm riêng. Trang dùng để tự học.

## Khóa Git
Nằm trong `js/git.js`: 9 bài (`LESSONS.push`), bộ câu hỏi `git-0`, `git-1`… và bảng `LENH` cho tab Lệnh Git.
Thêm câu hỏi thì viết vào cuối danh sách, chèn vào giữa sẽ làm lệch mã. Thứ tự thư mục ở `js/course.js`.

## Chạy và dựng trang
`node build.mjs` rồi mở bằng một máy chủ tĩnh, ví dụ `npx serve dist`. Mở thẳng file `index.html` thì không chạy.
- Lúc dựng, mỗi bài thành một file nhỏ trong `dist/d/`, mở bài nào tải bài đó. CSS và JS nằm luôn trong trang chính.
- Vị trí các khối do `xep.mjs` tự tính, lưu ở `bo-cuc.json`. Cột và hàng trong `nodes` chỉ là gợi ý ban đầu. Sửa bài xong chạy `node build.mjs` rồi commit cả `bo-cuc.json` để Vercel khỏi tính lại.
- Tài liệu trong `nguon` tự gom nhóm theo chữ đứng trước dấu hai chấm, ví dụ `PostgreSQL: Explicit Locking`.
- Chữ và số trên hình nằm ở `js/hinh.js`, mỗi dòng một bước: `số liệu từng khối | việc trên từng đường | nguyên nhân → kết quả`. Thêm bước thì thêm dòng, lúc dựng trang sẽ báo nếu thiếu.
- Hình luôn đi từ góc dưới trái lên góc trên phải, bắt đầu từ khối người dùng.
- Phụ đề chạy từng câu lấy từ lời giải thích của bước (phần tử thứ 4) và câu chốt (phần tử thứ 5). `build.mjs` tự cắt câu và dò xem câu nói tới khối nào để làm sáng khối đó.
- Dòng nguyên nhân viết kiểu `Công thức:: … → Thay số:: … → Kết quả:: …` thì hiện nhãn thay cho số thứ tự, hợp với bài tính toán.
- Các bước Đề bài, Tính thử, Đáp án nằm ở `js/baitoan.js`, được chèn vào bài lúc dựng trang. Số bước ghi trong đó là số bước gốc trong `lessons.js`, chưa tính bước chèn thêm.

## Bảng con trong hình

`js/bangcon.js`: mỗi dòng là một bảng nhỏ hiện trong hình ở đúng một bước.
`bài / Tên bước | Tiêu đề | trái :: phải ; + dòng tốt :: xanh ; - dòng xấu :: đỏ | kết luận`.
Kết luận bắt đầu bằng `!` thì nền đỏ. Viết sai tên bước thì `node build.mjs` báo ngay.

## Hỏi xoáy thêm

`xoay/*.txt`: mỗi dòng là phần giải thích và ví dụ cho một câu hỏi xoáy, câu trả lời nhanh vẫn nằm ở `../js/deep.js`.
`mã câu.số thứ tự giải thích ~~ ví dụ`, ví dụ `lb-0.2 Vì … ~~ Có 3 server …`.

## Bấm thử

`js/thu.js`: mô phỏng nhỏ nằm trong đáp án phỏng vấn, bấm nút là chạy.
- `CAU` nối mã câu với mô phỏng, ví dụ `'design-6':['rate']`. Một mô phỏng dùng được cho nhiều câu.
- `MP` là từng mô phỏng: `mo` câu mời, `o` ô chọn (`chon` hoặc `bat`), `nut` các nút, `s` trạng thái đầu, `lam` chạy khi bấm nút, `doi` chạy khi đổi ô, `ve` trả về các khung.
- Mỗi khung: `t` tiêu đề, `m` màu (`l` xanh dương, `x` xanh lá), `c` bên gửi, `g` khối giữa, `r` các ô bên phải, `n` lời giải thích, `x` là đang có lỗi.
- Lọc nhanh ở mục Phỏng vấn, ô Mức độ, chọn “Có phần bấm thử”.

Nút Copy trong đáp án chép câu hỏi, đáp án và phần hỏi xoáy dạng chữ thường (`chuCau` trong `js/app.js`).
