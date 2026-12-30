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
