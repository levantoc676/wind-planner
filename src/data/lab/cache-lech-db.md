---
ten: Cache và DB lệch nhau, cache làm sập DB
nhom: Backend Java
thuTu: 4
mo: Đổi giá rồi mà khách vẫn thấy giá cũ, hoặc cache hết hạn một cái là DB quá tải. Năm lỗi hay gặp với Redis.
---

## Chuẩn bị

Dùng lại project và database của bài [Job chạy trên nhiều instance](#/lab/job-nhieu-instance), phần Chuẩn bị. Thêm dependency **Spring Data Redis** (lấy trên start.spring.io), chạy Redis và tạo bảng:

```powershell
docker run -d --name lab-redis -p 6379:6379 redis:7
```

```sql
CREATE TABLE san_pham (id BIGINT PRIMARY KEY, gia INT NOT NULL);
INSERT INTO san_pham SELECT g, 100 FROM generate_series(1, 200) g;
```

Lớp dùng chung, đếm số lần phải đọc DB:

```java
// KhoGia.java
@Component
@Profile("cache")
class KhoGia {
    final JdbcTemplate db;
    final StringRedisTemplate redis;
    final AtomicInteger docDb = new AtomicInteger();
    KhoGia(JdbcTemplate db, StringRedisTemplate redis) { this.db = db; this.redis = redis; }

    /** Đọc DB, giả lập câu truy vấn mất ms mili giây. Không có thì trả null. */
    Integer docDb(long id, long ms) {
        docDb.incrementAndGet();
        List<Integer> kq = db.queryForList("SELECT gia FROM san_pham WHERE id = ?", Integer.class, id);
        NhatKy.ngu(ms);
        return kq.isEmpty() ? null : kq.get(0);
    }

    /** Cách dùng cache phổ biến: có thì trả, không có thì đọc DB rồi cất lại. */
    String gia(long id, long ms, Duration ttl) {
        String c = redis.opsForValue().get("gia:" + id);
        if (c != null) return c;
        Integer g = docDb(id, ms);
        if (g == null) return null;
        redis.opsForValue().set("gia:" + id, g.toString(), ttl);
        return g.toString();
    }

    void lamMoi() {
        for (long id = 1; id <= 200; id++) redis.delete("gia:" + id);
        db.update("UPDATE san_pham SET gia = 100");
        docDb.set(0);
    }

    static void songSong(int soLuong, IntConsumer viec) throws InterruptedException {
        ExecutorService ex = Executors.newFixedThreadPool(soLuong);
        for (int i = 0; i < soLuong; i++) { int n = i; ex.submit(() -> viec.accept(n)); }
        ex.shutdown();
        ex.awaitTermination(1, TimeUnit.MINUTES);
    }
}
```

Mỗi trường hợp có cờ `--lab.sua`. Chạy không có cờ để thấy lỗi, thêm `--lab.sua=true` để thấy cách sửa:

```powershell
java -jar target/lab.jar "--spring.profiles.active=cache,cache1"
java -jar target/lab.jar "--spring.profiles.active=cache,cache1" --lab.sua=true
```

Các con số trong phần kết quả là số đo thử, máy bạn sẽ khác một chút.

# Nhóm 1: Dữ liệu cũ

## TH1. Cập nhật DB mà quên xoá cache

```huong
Cất giá vào Redis có thời hạn, khi đổi giá thì xoá cache.
---
Xoá cache lúc nào? Xoá trước khi ghi database thì người đọc xen giữa sẽ nạp lại giá cũ.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: Giá sản phẩm được cache trong Redis. Nhân viên đổi giá từ 100 xuống 80 nhưng khách vẫn thấy 100.

Yêu cầu:
1. Viết hàm lấy giá: có trong cache thì trả, không có thì đọc database rồi cất vào cache 5 giây.
2. Đổi giá trong database rồi đọc lại ngay để thấy lỗi.
3. Sửa để khách thấy giá mới ngay.

Đạt khi:
- Trước khi sửa: thấy giá cũ cho đến khi cache hết hạn.
- Sau khi sửa: thấy giá mới ở lần đọc kế tiếp.
- Trả lời được vì sao cache luôn cần có thời hạn.
```

```java
// Cache1.java
@Component
@Profile("cache1")
class Cache1 implements CommandLineRunner {
    private final KhoGia k;
    private final boolean sua;
    Cache1(KhoGia k, @Value("${lab.sua:false}") boolean sua) { this.k = k; this.sua = sua; }

    @Override
    public void run(String... args) {
        k.lamMoi();
        Duration ttl = Duration.ofSeconds(5);
        System.out.println("Khách xem: " + k.gia(1, 0, ttl));
        k.db.update("UPDATE san_pham SET gia = 80 WHERE id = 1");
        if (sua) k.redis.delete("gia:1");
        System.out.println("Vừa đổi giá thành 80, khách xem: " + k.gia(1, 0, ttl));
        NhatKy.ngu(6000);
        System.out.println("6 giây sau, khách xem: " + k.gia(1, 0, ttl));
    }
}
```

### Kết quả

Không xoá: khách vẫn thấy 100, đến khi cache hết hạn mới thấy 80. Có xoá: thấy 80 ngay.

Thực tế hay quên khi có người sửa thẳng trong DB, hoặc một service khác cũng ghi bảng đó. Vì vậy cache **luôn phải có thời hạn**, để sai thì cũng tự đúng lại.

## TH2. Xoá cache sai thứ tự

```huong
Ghi database, commit xong rồi mới xoá cache.
---
Mỗi lần xoá hoặc hết hạn, mọi người đang xem cùng dồn vào database để nạp lại.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: Code đổi giá xoá cache trước rồi mới ghi database. Thỉnh thoảng khách thấy giá cũ suốt 10 phút.

Yêu cầu:
1. Tạo lại lỗi bằng hai luồng: một luồng đổi giá, một luồng đọc giá xen vào giữa.
2. Sửa lại thứ tự cho đúng.

Đạt khi:
- Trước khi sửa: database là 80 nhưng cache là 100.
- Sau khi sửa: cả hai là 80.
- Trả lời được: xoá cache bên trong hàm @Transactional thì có đúng không?
```

Xoá cache rồi, vậy xoá **trước** hay **sau** khi ghi DB?

```java
// Cache2.java
@Component
@Profile("cache2")
class Cache2 implements CommandLineRunner {
    private final KhoGia k;
    private final boolean sua;
    Cache2(KhoGia k, @Value("${lab.sua:false}") boolean sua) { this.k = k; this.sua = sua; }

    @Override
    public void run(String... args) throws Exception {
        k.lamMoi();
        Duration ttl = Duration.ofMinutes(10);
        k.gia(1, 0, ttl);
        Thread ghi = new Thread(() -> {
            if (!sua) k.redis.delete("gia:1");       // sai: xoá trước
            NhatKy.ngu(200);
            k.db.update("UPDATE san_pham SET gia = 80 WHERE id = 1");
            if (sua) k.redis.delete("gia:1");        // đúng: xoá sau khi DB đã ghi xong
        });
        Thread doc = new Thread(() -> { NhatKy.ngu(100); k.gia(1, 0, ttl); });   // khách xem đúng lúc đang đổi
        ghi.start(); doc.start(); ghi.join(); doc.join();
        System.out.println("DB: " + k.docDb(1, 0) + " | Khách thấy: " + k.gia(1, 0, ttl));
    }
}
```

### Kết quả

Xoá trước: DB là 80 nhưng khách thấy 100 suốt 10 phút. Có người đọc xen vào giữa, nạp lại giá cũ vào cache. Xoá sau: cả hai là 80.

Với Spring, cùng lỗi này xảy ra khi xoá cache **bên trong** hàm `@Transactional`, vì lúc đó DB chưa commit. Hãy xoá sau commit bằng `@TransactionalEventListener` (mặc định chạy sau commit).

Xoá sau vẫn còn một khe rất hẹp: người đọc lấy giá cũ từ DB, bị chậm, rồi mới ghi vào cache sau khi mình đã xoá. Thời hạn cache là lưới đỡ cuối cho trường hợp này.

# Nhóm 2: Cache làm sập DB

## TH3. Nhiều người cùng hỏi lúc cache vừa hết hạn

```huong
Dùng khoá trong Redis: một người nạp, những người khác chờ rồi lấy từ cache.
---
Chỉ có ích khi có dữ liệu để cất. Mã không tồn tại thì lần nào cũng xuống database.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: Trang chủ có 100 người xem đúng lúc cache hết hạn. Mỗi lần đọc database mất 200 mili giây.

Yêu cầu:
1. Gọi hàm lấy giá bằng 100 luồng khi cache đang trống, đếm số lần đọc database.
2. Sửa để chỉ một người đọc database, những người khác chờ rồi lấy từ cache.
3. Khoá phải có thời hạn, phòng khi người giữ khoá chết.

Đạt khi:
- Trước khi sửa: khoảng 100 lần đọc.
- Sau khi sửa: 1 lần đọc, cả 100 người đều có kết quả.
```

Tên gọi: **cache stampede**. Trang chủ có 100 người xem đúng lúc key hết hạn, câu truy vấn mất 200 ms.

```java
// Cache3.java
@Component
@Profile("cache3")
class Cache3 implements CommandLineRunner {
    private final KhoGia k;
    private final boolean sua;
    Cache3(KhoGia k, @Value("${lab.sua:false}") boolean sua) { this.k = k; this.sua = sua; }

    String giaCoKhoa(long id) {
        for (int lan = 0; lan < 50; lan++) {
            String c = k.redis.opsForValue().get("gia:" + id);
            if (c != null) return c;
            Boolean giu = k.redis.opsForValue().setIfAbsent("khoa:gia:" + id, "1", Duration.ofSeconds(5));
            if (Boolean.TRUE.equals(giu)) {
                try {
                    return k.gia(id, 200, Duration.ofMinutes(1));
                } finally {
                    k.redis.delete("khoa:gia:" + id);
                }
            }
            NhatKy.ngu(50);   // người khác đang nạp, chờ rồi xem lại cache
        }
        return k.gia(id, 200, Duration.ofMinutes(1));
    }

    @Override
    public void run(String... args) throws Exception {
        k.lamMoi();
        k.redis.delete("khoa:gia:1");
        KhoGia.songSong(100, n -> { if (sua) giaCoKhoa(1); else k.gia(1, 200, Duration.ofMinutes(1)); });
        System.out.println("100 người xem, số lần đọc DB: " + k.docDb.get());
    }
}
```

### Kết quả

Không khoá: 100 lần đọc DB cho cùng một câu hỏi. Có khoá: 1 lần, người khác chờ một chút rồi lấy từ cache.

Trong `giaCoKhoa`, người giữ khoá gọi `k.gia`, tức là **xem lại cache lần nữa** trước khi đọc DB, vì có thể người trước vừa nạp xong. Nếu chỉ có một instance, `@Cacheable(sync = true)` của Spring là đủ.

## TH4. Hỏi liên tục thứ không tồn tại

```huong
Cất cả kết quả "không có" vào cache với thời hạn ngắn.
---
Khoá và kết quả rỗng xử lý từng key một. Hàng trăm key hết hạn cùng lúc thì database vẫn bị dồn.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: Có người gọi liên tục sản phẩm mã 999999, mã này không tồn tại.

Yêu cầu:
1. Gọi 1.000 lần, đếm số lần đọc database.
2. Sửa để không phải đọc database mỗi lần.

Đạt khi:
- Trước khi sửa: 1.000 lần đọc. Sau khi sửa: 1 lần.
- Trả lời được: nếu sau đó tạo sản phẩm 999999 thì cần làm gì?
- Trả lời được: nếu họ đổi mã liên tục thì cách này còn đủ không?
```

Tên gọi: **cache penetration**. Có người dò `id = 999999` liên tục.

```java
// Cache4.java
@Component
@Profile("cache4")
class Cache4 implements CommandLineRunner {
    private final KhoGia k;
    private final boolean sua;
    Cache4(KhoGia k, @Value("${lab.sua:false}") boolean sua) { this.k = k; this.sua = sua; }

    String giaNhoRong(long id) {
        String c = k.redis.opsForValue().get("gia:" + id);
        if ("RONG".equals(c)) return null;
        if (c != null) return c;
        String g = k.gia(id, 0, Duration.ofMinutes(1));
        if (g == null) k.redis.opsForValue().set("gia:" + id, "RONG", Duration.ofSeconds(30));
        return g;
    }

    @Override
    public void run(String... args) {
        k.lamMoi();
        k.redis.delete("gia:999999");
        for (int i = 0; i < 1000; i++) { if (sua) giaNhoRong(999999); else k.gia(999999, 0, Duration.ofMinutes(1)); }
        System.out.println("1.000 lần hỏi, số lần đọc DB: " + k.docDb.get());
    }
}
```

### Kết quả

Không sửa: 1.000 lần đọc DB, cache vô dụng vì không có gì để cất. Nhớ cả kết quả rỗng: 1 lần.

Thời hạn của giá trị rỗng phải ngắn, và khi tạo mới sản phẩm phải xoá key đó. Nếu kẻ xấu đổi id liên tục thì cách này không đủ, còn làm đầy Redis: cần kiểm tra id hợp lệ, giới hạn số request, hoặc Bloom filter.

## TH5. Nhiều key hết hạn cùng lúc

```huong
Cộng thêm một đoạn ngẫu nhiên vào thời hạn để các key hết hạn rải rác.
---
Redis khởi động lại thì mất hết key cùng lúc. Hướng tiếp: giới hạn số truy vấn database đồng thời, hoặc nạp sẵn cache trước khi mở cho khách.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Redis.

Bối cảnh: 8 giờ sáng hệ thống nạp 200 sản phẩm vào cache, tất cả cùng thời hạn 5 giây.

Yêu cầu:
1. Sau khi nạp, cứ 0,5 giây đọc lại cả 200 sản phẩm, in số lần phải đọc database ở mỗi nhịp.
2. Sửa để các lần đọc database không dồn vào một nhịp.

Đạt khi:
- Trước khi sửa: một nhịp có khoảng 200 lần đọc.
- Sau khi sửa: rải ra nhiều nhịp, không nhịp nào quá 50.
```

Tên gọi: **cache avalanche**. Lúc 8 giờ sáng hệ thống nạp sẵn 200 sản phẩm vào cache, cùng thời hạn 5 giây.

```java
// Cache5.java
@Component
@Profile("cache5")
class Cache5 implements CommandLineRunner {
    private final KhoGia k;
    private final boolean sua;
    Cache5(KhoGia k, @Value("${lab.sua:false}") boolean sua) { this.k = k; this.sua = sua; }

    private Duration han() {
        long them = sua ? ThreadLocalRandom.current().nextLong(5000) : 0;
        return Duration.ofMillis(5000 + them);   // cộng thêm một đoạn ngẫu nhiên
    }

    @Override
    public void run(String... args) {
        k.lamMoi();
        for (long id = 1; id <= 200; id++) k.gia(id, 0, han());
        for (int lan = 1; lan <= 22; lan++) {
            int truoc = k.docDb.get();
            for (long id = 1; id <= 200; id++) k.gia(id, 0, Duration.ofMinutes(1));
            int so = k.docDb.get() - truoc;
            System.out.printf("%4.1f giây: %3d lần đọc DB %s%n", lan * 0.5, so, "#".repeat(so / 4));
            NhatKy.ngu(500);
        }
    }
}
```

### Kết quả

Cùng thời hạn: im lặng 5 giây, rồi khoảng 200 lần đọc dồn vào một nhịp. Thêm ngẫu nhiên: cùng số lần đọc đó nhưng rải đều trong 5 giây, mỗi nhịp cao nhất chỉ khoảng 30.

Redis bị khởi động lại cũng gây ra đúng hiện tượng này vì mất hết key cùng lúc. Trường hợp đó cần giới hạn số truy vấn DB đồng thời hoặc nạp sẵn cache trước khi mở cho khách.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Em ghi DB xong, commit rồi mới xoá cache, và luôn đặt thời hạn để lỡ lệch thì tự đúng lại. Key nóng thì cho một người nạp, người khác chờ, để tránh stampede. Dữ liệu không tồn tại thì nhớ kết quả rỗng trong thời gian ngắn. Thời hạn cộng thêm một đoạn ngẫu nhiên để các key không hết hạn cùng lúc."

**Nguồn:** [Redis: lệnh SET với NX và thời hạn](https://redis.io/docs/latest/commands/set/), [Spring: Cache](https://docs.spring.io/spring-framework/reference/integration/cache.html), [Spring: sự kiện theo transaction](https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html). Các trường hợp và code là bài tự soạn.
