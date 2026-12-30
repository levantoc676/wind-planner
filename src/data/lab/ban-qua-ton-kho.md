---
ten: Bán quá số lượng tồn kho
nhom: Backend Java
thuTu: 2
mo: Còn 100 món, 1.000 người cùng bấm mua. Vì sao bán ra nhiều hơn 100, và bốn cách chặn khác nhau ở đâu.
---

## Chuẩn bị

Dùng lại project và database của bài [Job chạy trên nhiều instance](#/lab/job-nhieu-instance), phần Chuẩn bị. Bài này chỉ cần chạy một cửa sổ, chương trình tự tạo 1.000 lượt mua cùng lúc.

Mở SQL bằng `docker compose exec db psql -U lab lab` rồi tạo bảng:

```sql
CREATE TABLE ton_kho (sp BIGINT PRIMARY KEY, con INT NOT NULL, ver INT NOT NULL DEFAULT 0);
CREATE TABLE don_mua (id BIGSERIAL PRIMARY KEY, sp BIGINT NOT NULL, khach INT NOT NULL);
```

Mỗi trường hợp là một cách viết hàm `mua`. `BanThu` gọi hàm đó 1.000 lần bằng 50 luồng rồi in kết quả:

```java
// CachMua.java
interface CachMua {
    boolean mua(long sp, int khach);
}
```

```java
// BanThu.java
@Component
@Profile("kho")
class BanThu implements CommandLineRunner {
    private final JdbcTemplate db;
    private final CachMua cach;
    BanThu(JdbcTemplate db, CachMua cach) { this.db = db; this.cach = cach; }

    @Override
    public void run(String... args) throws Exception {
        db.update("DELETE FROM don_mua");
        db.update("DELETE FROM ton_kho");
        db.update("INSERT INTO ton_kho(sp, con) VALUES (1, 100)");
        AtomicInteger duoc = new AtomicInteger(), loi = new AtomicInteger();
        long t = System.currentTimeMillis();
        ExecutorService ex = Executors.newFixedThreadPool(50);
        for (int i = 1; i <= 1000; i++) {
            int khach = i;
            ex.submit(() -> {
                try {
                    if (cach.mua(1, khach)) duoc.incrementAndGet();
                } catch (Exception e) {
                    loi.incrementAndGet();
                }
            });
        }
        ex.shutdown();
        ex.awaitTermination(5, TimeUnit.MINUTES);
        System.out.printf("Báo mua được: %d | Đơn trong DB: %d | Còn trong kho: %d | Lỗi: %d | %d ms%n",
            duoc.get(),
            db.queryForObject("SELECT count(*) FROM don_mua", Integer.class),
            db.queryForObject("SELECT con FROM ton_kho WHERE sp = 1", Integer.class),
            loi.get(), System.currentTimeMillis() - t);
    }
}
```

Build lại, rồi chạy với hai profile: `kho` và profile của trường hợp:

```powershell
java -jar target/lab.jar "--spring.profiles.active=kho,kho1"
```

Các con số trong phần kết quả là số đo thử, máy bạn sẽ khác một chút.

# Nhóm 1: Chặn bằng database

## TH1. Đọc rồi mới ghi

```huong
Đọc số tồn, còn hàng thì trừ 1 rồi lưu, bọc trong một transaction.
---
Nhiều người cùng đọc một con số cũ rồi ghi đè lên nhau, bán quá số lượng.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Sản phẩm còn 100 món. 1.000 người bấm mua cùng lúc. Code hiện tại: đọc số tồn, nếu còn thì trừ 1 rồi lưu lại, tất cả trong một transaction.

Yêu cầu:
1. Viết hàm mua đúng như mô tả trên.
2. Viết chương trình gọi hàm đó 1.000 lần bằng 50 luồng.
3. In ra: số đơn tạo được, số tồn còn lại, thời gian chạy.

Đạt khi:
- Số đơn lớn hơn 100.
- Giải thích được vì sao có transaction mà vẫn sai.
```

```java
// Kho1.java
@Component
@Profile("kho1")
class Kho1 implements CachMua {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    Kho1(JdbcTemplate db, PlatformTransactionManager tm) { this.db = db; this.tx = new TransactionTemplate(tm); }

    @Override
    public boolean mua(long sp, int khach) {
        return tx.execute(t -> {
            int con = db.queryForObject("SELECT con FROM ton_kho WHERE sp = ?", Integer.class, sp);
            if (con <= 0) return false;
            NhatKy.ngu(5);   // giả lập xử lý
            db.update("UPDATE ton_kho SET con = ? WHERE sp = ?", con - 1, sp);
            db.update("INSERT INTO don_mua(sp, khach) VALUES (?, ?)", sp, khach);
            return true;
        });
    }
}
```

Trước khi chạy, tự hỏi: có `@Transactional` rồi thì có đủ an toàn không?

### Kết quả

Bán ra 995 đơn trong khi kho chỉ có 100. Nhiều luồng cùng đọc thấy "còn 50", cùng ghi "còn 49": nhiều đơn mà kho chỉ giảm 1. Lỗi này tên là **lost update**.

Transaction ở mức mặc định `READ COMMITTED` không chặn được, vì mỗi luồng đều đọc dữ liệu đã commit hợp lệ, chỉ là đã cũ khi ghi.

## TH2. UPDATE có điều kiện

```huong
Gộp kiểm tra và trừ kho vào một câu UPDATE có điều kiện.
---
Chỉ dùng được khi điều kiện viết gọn trong một câu SQL. Phải đọc ra tính toán (giá theo bậc, giới hạn mỗi khách) thì không đủ.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Sửa lỗi bán quá ở TH1 theo cách đơn giản nhất.

Yêu cầu:
1. Chỉ dùng một câu UPDATE để vừa kiểm tra vừa trừ kho, không SELECT trước.
2. Phân biệt được mua thành công và hết hàng.
3. Chạy lại với chương trình 1.000 lượt mua của TH1.

Đạt khi:
- Đúng 100 đơn, tồn kho bằng 0, không lỗi.
- Trả lời được: UPDATE không trúng dòng nào thì database có báo lỗi không?
```

Gộp kiểm tra và trừ kho vào một câu lệnh.

```java
// Kho2.java
@Component
@Profile("kho2")
class Kho2 implements CachMua {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    Kho2(JdbcTemplate db, PlatformTransactionManager tm) { this.db = db; this.tx = new TransactionTemplate(tm); }

    @Override
    public boolean mua(long sp, int khach) {
        return tx.execute(t -> {
            int sua = db.update("UPDATE ton_kho SET con = con - 1 WHERE sp = ? AND con > 0", sp);
            if (sua == 0) return false;   // hết hàng
            db.update("INSERT INTO don_mua(sp, khach) VALUES (?, ?)", sp, khach);
            return true;
        });
    }
}
```

### Kết quả

Đúng 100 đơn, kho về 0. Câu `UPDATE` tự khoá dòng; luồng đến sau chờ rồi kiểm tra lại `con > 0` trên số mới nhất.

Đây nên là lựa chọn đầu tiên khi chỉ cần trừ số. Nhớ kiểm tra số dòng bị sửa, vì `UPDATE` không trúng dòng nào thì không báo lỗi.

## TH3. Optimistic lock

```huong
Đọc ra tính toán thoải mái, lúc lưu mới kiểm tra version xem có ai sửa trước không (optimistic lock).
---
Đông người giành một món thì phần lớn bị lỗi hoặc phải thử lại nhiều lần, dù kho vẫn còn.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Làm lại bài toán bán 100 món bằng optimistic lock.

Yêu cầu:
1. Thêm cột version, chỉ cho lưu khi version chưa đổi từ lúc đọc.
2. Khi bị người khác sửa trước thì thử lại, số lần thử là tham số.
3. So sánh số khách bị lỗi khi cho thử 1 lần và 5 lần.

Đạt khi:
- Không bao giờ bán quá 100.
- Có số liệu của cả hai lần chạy.
- Nêu được khi nào nên và không nên dùng optimistic lock.
```

Không khoá, chỉ kiểm tra xem dòng có bị ai sửa từ lúc mình đọc không. `@Version` của JPA làm đúng việc này.

```java
// Kho3.java
@Component
@Profile("kho3")
class Kho3 implements CachMua {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final int thu;
    Kho3(JdbcTemplate db, PlatformTransactionManager tm, @Value("${lab.thu:1}") int thu) {
        this.db = db;
        this.tx = new TransactionTemplate(tm);
        this.thu = thu;
    }

    @Override
    public boolean mua(long sp, int khach) {
        for (int lan = 1; lan <= thu; lan++) {
            Boolean kq = tx.execute(t -> {
                Map<String, Object> d = db.queryForMap("SELECT con, ver FROM ton_kho WHERE sp = ?", sp);
                int con = (Integer) d.get("con"), ver = (Integer) d.get("ver");
                if (con <= 0) return false;
                NhatKy.ngu(5);
                int sua = db.update(
                    "UPDATE ton_kho SET con = ?, ver = ver + 1 WHERE sp = ? AND ver = ?", con - 1, sp, ver);
                if (sua == 0) return null;   // có người sửa trước, thử lại
                db.update("INSERT INTO don_mua(sp, khach) VALUES (?, ?)", sp, khach);
                return true;
            });
            if (kq != null) return kq;
        }
        throw new IllegalStateException("Quá số lần thử");
    }
}
```

Chạy với `--lab.thu=1`, rồi `--lab.thu=5`. So sánh cột **Lỗi**.

### Kết quả

Không bao giờ bán quá 100, nhưng rất nhiều khách bị lỗi dù kho còn hàng: 895 lỗi khi thử 1 lần, 151 lỗi khi thử 5 lần.

Optimistic lock hợp khi **ít tranh chấp**, ví dụ hai nhân viên cùng sửa một hồ sơ. Bán hàng giờ cao điểm, mọi người giành đúng một dòng thì không hợp.

## TH4. Pessimistic lock

```huong
Khoá dòng ngay khi đọc để người sau xếp hàng chờ (pessimistic lock).
---
Hết lỗi nhưng chậm. Khi một đơn mua nhiều món, hai khách khoá ngược thứ tự nhau sẽ bị deadlock.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Làm lại bài toán bán 100 món bằng pessimistic lock.

Yêu cầu:
1. Khoá dòng tồn kho ngay khi đọc.
2. Đo thời gian chạy và so với cách ở TH2.

Đạt khi:
- Đúng 100 đơn, không khách nào bị lỗi.
- Giải thích được vì sao chậm hơn TH2.
- Trả lời được: chuyện gì xảy ra nếu gọi API ngoài trong lúc giữ khoá?
```

```java
// Kho4.java
@Component
@Profile("kho4")
class Kho4 implements CachMua {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    Kho4(JdbcTemplate db, PlatformTransactionManager tm) { this.db = db; this.tx = new TransactionTemplate(tm); }

    @Override
    public boolean mua(long sp, int khach) {
        return tx.execute(t -> {
            int con = db.queryForObject("SELECT con FROM ton_kho WHERE sp = ? FOR UPDATE", Integer.class, sp);
            if (con <= 0) return false;
            NhatKy.ngu(5);
            db.update("UPDATE ton_kho SET con = ? WHERE sp = ?", con - 1, sp);
            db.update("INSERT INTO don_mua(sp, khach) VALUES (?, ?)", sp, khach);
            return true;
        });
    }
}
```

So với TH1 chỉ khác hai chữ `FOR UPDATE`. So sánh thời gian chạy với TH2.

### Kết quả

Đúng 100 đơn, không lỗi, nhưng mất 866 ms so với 154 ms của TH2, vì mọi người xếp hàng chờ cả phần xử lý bên trong.

Dùng khi phải đọc ra, tính toán phức tạp rồi mới ghi. Tuyệt đối không gọi API ngoài trong lúc giữ khoá: một API chậm sẽ kéo cả hệ thống chờ theo.

## TH5. Deadlock khi mua nhiều món

```huong
Mọi đơn đều khoá các món theo cùng một thứ tự, id nhỏ trước.
---
Đã đúng, nhưng mọi lượt bấm mua vẫn đổ vào database. Flash sale hàng chục nghìn người thì database quá tải.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Giỏ hàng có nhiều món. Khách 1 mua món 1 rồi món 2, khách 2 mua món 2 rồi món 1, cùng lúc.

Yêu cầu:
1. Viết hàm trừ kho nhiều món trong một transaction, nghỉ 0,5 giây giữa hai món.
2. Chạy hai khách song song để tạo ra deadlock.
3. Sửa để cả hai đều mua được.

Đạt khi:
- Trước khi sửa: một khách nhận lỗi deadlock detected.
- Sau khi sửa: chạy 5 lần đều không lỗi.
- Vẽ hoặc kể lại được ai giữ gì và chờ gì.
```

Khách 1 mua món 1 rồi món 2. Khách 2 mua món 2 rồi món 1.

```java
// Kho5.java
@Component
@Profile("kho5")
class Kho5 implements CommandLineRunner {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final boolean sapXep;
    Kho5(JdbcTemplate db, PlatformTransactionManager tm, @Value("${lab.sap-xep:false}") boolean sapXep) {
        this.db = db;
        this.tx = new TransactionTemplate(tm);
        this.sapXep = sapXep;
    }

    void muaNhieu(String khach, List<Long> gio) {
        List<Long> ds = sapXep ? gio.stream().sorted().toList() : gio;
        try {
            tx.executeWithoutResult(t -> {
                for (Long sp : ds) {
                    db.update("UPDATE ton_kho SET con = con - 1 WHERE sp = ? AND con > 0", sp);
                    NhatKy.ngu(500);
                }
            });
            System.out.println(khach + ": mua xong");
        } catch (Exception e) {
            System.out.println(khach + ": LỖI " + e.getMessage());
        }
    }

    @Override
    public void run(String... args) throws Exception {
        db.update("DELETE FROM ton_kho");
        db.update("INSERT INTO ton_kho(sp, con) VALUES (1, 100), (2, 100)");
        Thread a = new Thread(() -> muaNhieu("Khách 1", List.of(1L, 2L)));
        Thread b = new Thread(() -> muaNhieu("Khách 2", List.of(2L, 1L)));
        a.start(); b.start(); a.join(); b.join();
    }
}
```

Chạy với một profile `--spring.profiles.active=kho5`, rồi thêm `--lab.sap-xep=true`.

### Kết quả

Không sắp xếp: một khách bị lỗi `deadlock detected`. Mỗi người giữ một món và chờ món của người kia, PostgreSQL phát hiện sau khoảng 1 giây rồi huỷ một bên.

Có sắp xếp: cả hai mua xong. Khoá luôn theo cùng thứ tự (theo id tăng dần) thì không tạo được vòng chờ. Vẫn nên có thử lại khi gặp deadlock, vì hệ thống lớn khó kiểm soát mọi thứ tự.

# Nhóm 2: Chặn trước database

## TH6. Trừ kho bằng Redis

```huong
Trừ kho trong Redis trước để chặn người đến sau, chỉ người mua được mới chạm vào database.
---
Redis và database có thể lệch nhau khi app chết giữa chừng. Hướng tiếp: job đối chiếu định kỳ, và giữ câu UPDATE của TH2 làm chốt cuối trong database.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: Flash sale quá đông, muốn chặn bớt người đến sau trước khi chạm vào database.

Yêu cầu:
1. Đặt số tồn trong Redis, trừ ở Redis trước rồi mới ghi đơn vào database.
2. Giả lập cứ 10 khách thì 1 khách bị lỗi khi ghi database.
3. Đếm số món bị mất: Redis đã trừ nhưng không có đơn.
4. Sửa để trả lại món khi ghi database lỗi.

Đạt khi:
- Không bao giờ có quá 100 đơn.
- Sau khi sửa: số đơn cộng số còn trong Redis bằng 100.
- Nêu được trường hợp mà cách sửa vẫn làm mất món.
```

Khi lượng mua quá lớn, dùng Redis chặn bớt người đến sau, không cho họ chạm vào DB.

Thêm dependency **Spring Data Redis** (lấy trên start.spring.io), và chạy Redis:

```powershell
docker run -d --name lab-redis -p 6379:6379 redis:7
```

```java
// Kho6.java
@Component
@Profile("kho6")
class Kho6 implements CachMua {
    private final JdbcTemplate db;
    private final StringRedisTemplate redis;
    private final boolean hoanLai;
    Kho6(JdbcTemplate db, StringRedisTemplate redis, @Value("${lab.hoan-lai:false}") boolean hoanLai) {
        this.db = db;
        this.redis = redis;
        this.hoanLai = hoanLai;
        redis.opsForValue().set("kho:1", "100");
    }

    @Override
    public boolean mua(long sp, int khach) {
        long con = redis.opsForValue().decrement("kho:" + sp);
        if (con < 0) {
            redis.opsForValue().increment("kho:" + sp);
            return false;
        }
        try {
            if (khach % 10 == 0) throw new IllegalStateException("Giả lập DB lỗi");
            db.update("INSERT INTO don_mua(sp, khach) VALUES (?, ?)", sp, khach);
            return true;
        } catch (RuntimeException e) {
            if (hoanLai) redis.opsForValue().increment("kho:" + sp);
            throw e;
        }
    }
}
```

Chạy hai lần: không thêm gì, rồi thêm `--lab.hoan-lai=true`. Cột "Còn trong kho" lấy từ DB nên luôn là 100 ở bài này; xem số thật bằng `docker exec lab-redis redis-cli get kho:1`.

### Kết quả

Không hoàn lại: Redis báo hết hàng nhưng DB chỉ có 91 đơn, số còn lại mất vì DB lỗi sau khi đã trừ. Có hoàn lại: 99 đơn và Redis còn 1. Món cuối được hoàn về sau khi những người khác đã bị báo hết hàng, nên không ai mua nó; người đến sau vẫn mua được.

Hoàn lại vẫn chưa kín: app chết đúng giữa lúc trừ Redis và ghi DB thì không ai hoàn. Vì vậy cần một job đối chiếu Redis với DB, và DB vẫn phải là nơi quyết định cuối cùng bằng câu lệnh của TH2.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Em ưu tiên `UPDATE ... WHERE con > 0` và kiểm tra số dòng bị sửa, vì đúng và nhanh. Cần đọc ra tính toán thì em dùng `FOR UPDATE`, ít tranh chấp thì dùng optimistic lock có thử lại. Mua nhiều món thì khoá theo id tăng dần để tránh deadlock. Flash sale thì đặt Redis phía trước để chặn bớt, nhưng DB vẫn là chốt cuối."

**Nguồn:** [PostgreSQL: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [PostgreSQL: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html). Các trường hợp và code là bài tự soạn.
