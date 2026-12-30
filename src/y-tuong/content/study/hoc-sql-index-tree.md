## Mục tiêu
Học kỹ **SQL**, **Index** và **cấu trúc các loại Tree** để hiểu vì sao query nhanh hay chậm, chứ không chỉ "thêm index cho nhanh". Học xong phải tự đọc được `EXPLAIN` và giải thích được index nào được dùng, vì sao.

```sosanh
= Tìm một khách trong 1 triệu đơn
Không có index | Có index
Lật từng trang từ đầu tới cuối | Mở mục lục, tới đúng trang
Đọc 1.000.000 dòng | Đọc vài khối của cây rồi tới dòng cần
`Seq Scan` | `Index Scan`
```

## Lộ trình

### 1. SQL nâng cao
- JOIN (inner / left / semi / anti), subquery và CTE (`WITH`)
- Window function: `ROW_NUMBER`, `RANK`, `SUM() OVER (PARTITION BY …)`
- `GROUP BY` / `HAVING`, thứ tự thực thi logic: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`
- Transaction, isolation level (Read Committed, Repeatable Read, Serializable), lock, deadlock
- Phân trang: `OFFSET` chậm dần, so với keyset pagination (`WHERE id > ? LIMIT n`)

### 2. Cấu trúc các loại Tree (và họ hàng)
| Cấu trúc | Ý tưởng chính | Dùng ở đâu |
|---|---|---|
| Binary Search Tree | Trái nhỏ hơn, phải lớn hơn; có thể bị lệch thành danh sách | Nền tảng để hiểu các cây khác |
| AVL / Red-Black Tree | BST tự cân bằng, chiều cao O(log n) | `TreeMap` trong Java, bộ nhớ trong |
| B-Tree | Mỗi node nhiều key, cây thấp và rộng, hợp đọc theo trang đĩa | Nền tảng của index trong DB |
| B+Tree | Dữ liệu chỉ nằm ở lá, các lá nối thành danh sách → quét khoảng nhanh | Index mặc định của MySQL InnoDB, PostgreSQL |
| LSM Tree | Ghi vào bộ nhớ rồi xả xuống đĩa theo lớp, gộp (compaction) định kỳ | Cassandra, RocksDB, ghi nhiều |
| Hash index | Băm key → tìm `=` rất nhanh, không tìm khoảng được | Hash index của PostgreSQL, Redis |
| R-Tree / GiST | Index dữ liệu không gian, hình học | PostGIS, tìm điểm gần nhất |
| Trie | Cây theo từng ký tự | Autocomplete, tìm theo tiền tố |

Câu hỏi cần tự trả lời được: *Vì sao DB dùng B+Tree chứ không dùng Red-Black Tree?* (Gợi ý: số lần đọc đĩa phụ thuộc chiều cao cây; B+Tree mỗi node chứa hàng trăm key nên cây chỉ cao 3–4 tầng cho hàng triệu dòng.)

```luong
= Đi trong cây B+Tree để tìm 4242
🌳 | Gốc | 1–50.000 rẽ trái
🌿 | Nhánh | 4.001–4.500
🍃 | Lá | Có 4242
📄 | Bảng | Nhảy tới đúng dòng
```

```manhinh
= Vì sao không dùng cây nhị phân: số tầng cho 1 triệu dòng
~ Cây nhị phân cân bằng | 100 | khoảng 20 tầng
~ B+Tree, mỗi node vài trăm key | 15 | 3 tầng
! Mỗi tầng có thể là một lần đọc đĩa, nên cây càng thấp càng nhanh
```

### 3. Index
- Clustered và non-clustered (InnoDB: bảng chính là cây B+Tree theo khoá chính; index phụ trỏ về khoá chính)
- Composite index và quy tắc **leftmost prefix**
- Covering index (index chứa đủ cột cần → không phải đọc bảng, *Index Only Scan*)
- Selectivity: cột ít giá trị khác nhau (giới tính, trạng thái) thì index ít tác dụng
- Những thứ làm index **không được dùng**: bọc cột trong hàm, `LIKE '%abc'`, ép kiểu ngầm, `OR` giữa các cột khác nhau
- Cái giá của index: ghi (INSERT/UPDATE) chậm hơn, tốn dung lượng

```the
= Leftmost prefix với index (customer_id, created_at)
✅ | Có `customer_id` | Dùng được
✅ | Có cả hai | Dùng tốt nhất
❌ | Chỉ `created_at` | Như tra danh bạ khi chỉ biết tên đệm
```

## Lab Index (PostgreSQL trên Docker)

### Chuẩn bị
```bash
docker run -d --name pg-lab -e POSTGRES_PASSWORD=lab -p 5432:5432 postgres:16
docker exec -it pg-lab psql -U postgres
```

Tạo bảng 1 triệu dòng:
```sql
CREATE TABLE orders (
  id          bigserial PRIMARY KEY,
  customer_id int,
  status      text,
  email       text,
  amount      numeric(10,2),
  created_at  timestamp
);

INSERT INTO orders (customer_id, status, email, amount, created_at)
SELECT (random()*100000)::int,
       (ARRAY['NEW','PAID','SHIPPED','CANCELLED'])[1 + (random()*3)::int],
       'user' || g || '@mail.com',
       (random()*1000)::numeric(10,2),
       now() - (random()*365 || ' days')::interval
FROM generate_series(1, 1000000) g;

ANALYZE orders;
\timing on
```

### Lab 1 – Có và không có index
```sql
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 4242;
-- Quan sát: Seq Scan, đọc cả 1 triệu dòng

CREATE INDEX idx_orders_customer ON orders(customer_id);
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 4242;
-- Quan sát: Index Scan / Bitmap Index Scan, thời gian giảm từ hàng chục ms xuống dưới 1 ms
```
Ghi lại: thời gian trước/sau, số dòng đọc, dung lượng index (`\di+ idx_orders_customer`).

### Lab 2 – Composite index và leftmost prefix
```sql
CREATE INDEX idx_orders_cust_created ON orders(customer_id, created_at);

EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 4242 AND created_at > now() - interval '30 days'; -- dùng index
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 4242;                                           -- vẫn dùng được (cột trái nhất)
EXPLAIN ANALYZE SELECT * FROM orders WHERE created_at > now() - interval '1 day';                        -- không dùng hiệu quả: thiếu cột trái nhất
```
Câu hỏi: đảo thứ tự cột thành `(created_at, customer_id)` thì 3 query trên thay đổi thế nào?

### Lab 3 – Covering index (Index Only Scan)
```sql
EXPLAIN ANALYZE SELECT customer_id, amount FROM orders WHERE customer_id = 4242;
-- Index Scan: vẫn phải nhảy về bảng lấy amount

CREATE INDEX idx_orders_cust_cover ON orders(customer_id) INCLUDE (amount);
VACUUM orders;
EXPLAIN ANALYZE SELECT customer_id, amount FROM orders WHERE customer_id = 4242;
-- Index Only Scan: không đọc bảng
```

### Lab 4 – Những cách làm "chết" index
```sql
CREATE INDEX idx_orders_email ON orders(email);

EXPLAIN ANALYZE SELECT * FROM orders WHERE email = 'user500@mail.com';         -- dùng index
EXPLAIN ANALYZE SELECT * FROM orders WHERE lower(email) = 'user500@mail.com';  -- Seq Scan: bọc cột trong hàm
EXPLAIN ANALYZE SELECT * FROM orders WHERE email LIKE '%500@mail.com';         -- Seq Scan: wildcard ở đầu

-- Cách sửa: index theo biểu thức
CREATE INDEX idx_orders_email_lower ON orders(lower(email));
EXPLAIN ANALYZE SELECT * FROM orders WHERE lower(email) = 'user500@mail.com';  -- dùng index lại
```

### Lab 5 – Selectivity thấp
```sql
CREATE INDEX idx_orders_status ON orders(status);
EXPLAIN ANALYZE SELECT * FROM orders WHERE status = 'PAID';
-- Chỉ 4 giá trị, mỗi giá trị khoảng 25% bảng → planner thường bỏ qua index, chọn Seq Scan
```
Thử thêm: partial index `CREATE INDEX ON orders(created_at) WHERE status = 'NEW';` và query có `status = 'NEW'`.

### Lab 6 – Cái giá khi ghi
```sql
-- Đo thời gian INSERT 100k dòng khi có 6 index, rồi DROP bớt index và đo lại
```
Kết luận cần rút ra: index không miễn phí, bảng ghi nhiều thì chỉ giữ index thật sự cần.

### Lab 7 – Hash và B-Tree
```sql
CREATE INDEX idx_orders_email_hash ON orders USING hash(email);
-- So sánh: tìm '=' thì cả hai đều nhanh; tìm khoảng / ORDER BY thì chỉ B-Tree dùng được
```

```manhinh
= Phiếu ghi kết quả lab
# Lab | Trước → sau
- 1. Thêm index | … ms → … ms
- 3. Covering index | … ms → … ms
- 4. Bọc cột trong hàm | dùng index? có / không
- 6. Ghi 100.000 dòng | 6 index: … s, 1 index: … s
[ ] Giải thích được từng con số bằng lời
```

## Làm tương tự với MySQL (tuỳ chọn)
`docker run -d --name mysql-lab -e MYSQL_ROOT_PASSWORD=lab -p 3306:3306 mysql:8`, dùng `EXPLAIN ANALYZE` / `EXPLAIN FORMAT=TREE`. Chú ý điểm khác: InnoDB là clustered index theo khoá chính, nên chọn khoá chính (tự tăng hay UUID) ảnh hưởng tốc độ ghi.

## Áp dụng
Dùng lại cho dự án bán vé tàu Tết: bảng vé / đơn đặt chỗ cần index nào cho query "tìm chuyến theo ga đi – ga đến – ngày", và đo bằng `EXPLAIN ANALYZE` trước khi load test.

---

**Tài liệu tham khảo:** [PostgreSQL: B-Tree](https://www.postgresql.org/docs/current/btree.html) · [Index nhiều cột](https://www.postgresql.org/docs/current/indexes-multicolumn.html) · [Index Only Scan](https://www.postgresql.org/docs/current/indexes-index-only-scans.html)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
