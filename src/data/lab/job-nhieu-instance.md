---
ten: Job chạy trên nhiều instance
nhom: Backend Java
thuTu: 1
mo: Một job hẹn giờ, ba instance cùng chạy. Gây lỗi, nhìn thấy lỗi, rồi sửa bằng lock, idempotent và chia việc.
---

## Chuẩn bị

Cần Java 17 trở lên và Docker Desktop. Chỉ làm phần này một lần, dùng cho cả 8 trường hợp.

**1. Tạo project.** Vào [start.spring.io](https://start.spring.io), chọn Maven, Java 17, package `com.wind.lab`, thêm ba dependency: Spring Web, JDBC API, PostgreSQL Driver. Thêm ShedLock vào `pom.xml`, và dòng `finalName` ngay trong thẻ `<build>`:

```xml
<dependency>
  <groupId>net.javacrumbs.shedlock</groupId>
  <artifactId>shedlock-spring</artifactId>
  <version>7.12.0</version>
</dependency>
<dependency>
  <groupId>net.javacrumbs.shedlock</groupId>
  <artifactId>shedlock-provider-jdbc-template</artifactId>
  <version>7.12.0</version>
</dependency>

<build>
  <finalName>lab</finalName>
  <!-- giữ nguyên phần plugins có sẵn -->
</build>
```

**2. Database.** Tạo `docker-compose.yml` và `schema.sql` ở thư mục gốc, rồi chạy `docker compose up -d`. Nếu máy đã có PostgreSQL ở cổng 5432 thì đổi số bên trái, ví dụ `5433:5432`, và sửa cả `application.properties`. File `schema.sql` chỉ chạy ở lần tạo database đầu tiên; sửa nó thì chạy `docker compose down -v` rồi `up -d` lại.

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: lab
    ports: ["5432:5432"]
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql
```

```sql
-- schema.sql
CREATE TABLE job_log (
  id BIGSERIAL PRIMARY KEY,
  job_name TEXT NOT NULL, instance TEXT NOT NULL, run_key TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL, finished_at TIMESTAMPTZ);

CREATE TABLE shedlock (
  name VARCHAR(64) PRIMARY KEY,
  lock_until TIMESTAMP NOT NULL, locked_at TIMESTAMP NOT NULL,
  locked_by VARCHAR(255) NOT NULL);

CREATE TABLE bao_cao (
  job_name TEXT NOT NULL, run_key TEXT NOT NULL, instance TEXT NOT NULL,
  UNIQUE (job_name, run_key));

CREATE TABLE don_hang (id BIGINT PRIMARY KEY, status TEXT NOT NULL);

CREATE TABLE tru_tien (
  id BIGSERIAL PRIMARY KEY, don_id BIGINT NOT NULL,
  khoa TEXT UNIQUE, luc TIMESTAMPTZ NOT NULL DEFAULT now());

CREATE TABLE xu_ly (
  don_id BIGINT NOT NULL, instance TEXT NOT NULL,
  luc TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp());
```

**3. Cấu hình và lớp dùng chung.** Trong `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/lab
spring.datasource.username=lab
spring.datasource.password=lab
app.id=A
```

```java
// CauHinh.java
@Configuration
@EnableScheduling
@EnableSchedulerLock(defaultLockAtMostFor = "1m")
class CauHinh {
    @Bean
    LockProvider lockProvider(DataSource ds) {
        return new JdbcTemplateLockProvider(
            JdbcTemplateLockProvider.Configuration.builder()
                .withJdbcTemplate(new JdbcTemplate(ds))
                .usingDbTime()   // dùng giờ của DB, không phụ thuộc đồng hồ từng máy
                .build());
    }
}
```

```java
// NhatKy.java
@Component
class NhatKy {
    private final JdbcTemplate db;
    final String may;

    NhatKy(JdbcTemplate db, @Value("${app.id}") String may) {
        this.db = db;
        this.may = may;
    }

    long batDau(String job) {
        return db.queryForObject("""
            INSERT INTO job_log(job_name, instance, run_key, started_at)
            VALUES (?, ?, ?, clock_timestamp()) RETURNING id""",
            Long.class, job, may, phut());
    }

    void xong(long id) {
        db.update("UPDATE job_log SET finished_at = clock_timestamp() WHERE id = ?", id);
    }

    static String phut() {
        return LocalDateTime.now().truncatedTo(ChronoUnit.MINUTES).toString();
    }

    static void ngu(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
```

**4. Cách chạy.** Mỗi trường hợp là một class có `@Profile` riêng, nên mỗi lần chỉ một job chạy. Build bằng `.\mvnw package -DskipTests`, rồi mở 3 cửa sổ PowerShell, đổi `th1` theo bài đang làm:

```powershell
java -jar target/lab.jar --server.port=8081 --app.id=A --spring.profiles.active=th1
java -jar target/lab.jar --server.port=8082 --app.id=B --spring.profiles.active=th1
java -jar target/lab.jar --server.port=8083 --app.id=C --spring.profiles.active=th1
```

Nếu chữ Việt trong PowerShell hiện thành dấu `?` thì kết quả vẫn đúng; chạy trong IntelliJ sẽ thấy đủ dấu.

Mở SQL bằng `docker compose exec db psql -U lab lab`. Trước mỗi bài, xoá dữ liệu cũ:

```sql
TRUNCATE job_log, shedlock, bao_cao, don_hang, tru_tien, xu_ly;
```

# Nhóm 1: Lock

## TH1. Không có lock

```huong
Dùng @Scheduled của Spring, deploy bao nhiêu instance cũng được.
---
Mỗi instance tự chạy một lần. Có 3 instance thì khách nhận 3 email.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Một app có job hẹn giờ gửi báo cáo, được deploy 3 instance dùng chung một database.

Yêu cầu:
1. Viết job chạy mỗi 15 giây, mỗi lần ghi vào bảng job_log: tên job, tên instance, giờ bắt đầu, giờ kết thúc.
2. Chạy 3 instance cùng lúc trên 3 cổng khác nhau, tên A, B, C.
3. Viết câu SQL đếm mỗi mốc 15 giây có bao nhiêu lần chạy.

Đạt khi:
- Câu SQL cho thấy một mốc bị chạy 3 lần.
- Giải thích được vì sao @Scheduled không tự tránh trùng.
```

Nhìn thấy lỗi gốc: `@Scheduled` chạy riêng trong từng JVM, không instance nào biết instance khác.

```java
// Th1.java
@Component
@Profile("th1")
class Th1 {
    private final NhatKy nk;
    Th1(NhatKy nk) { this.nk = nk; }

    @Scheduled(cron = "*/15 * * * * *")
    void chay() {
        long id = nk.batDau("th1");
        NhatKy.ngu(1000);
        nk.xong(id);
    }
}
```

Chạy 3 instance khoảng 1 phút, rồi đếm:

```sql
SELECT date_trunc('second', started_at) AS moc,
       count(*) AS so_lan, string_agg(instance, ',') AS may
FROM job_log WHERE job_name = 'th1' GROUP BY 1 ORDER BY 1;
```

### Kết quả

Mỗi mốc 15 giây có 3 lần chạy, của cả A, B và C. Nếu job này gửi email thì khách nhận 3 email. Đôi khi một mốc tách thành hai dòng vì các máy lệch nhau vài mili giây qua ranh giới giây.

## TH2. Thêm ShedLock

```huong
Dùng distributed lock (ShedLock): instance nào lấy được lock mới được chạy.
---
Instance đang giữ lock mà chết thì không ai nhả lock, các instance khác có thể đứng chờ.
```

```de
Công nghệ: Spring Boot, PostgreSQL, ShedLock.

Bối cảnh: Job ở TH1 đang chạy 3 lần mỗi mốc.

Yêu cầu:
1. Dùng ShedLock với bảng lock trong PostgreSQL để mỗi mốc chỉ một instance chạy.
2. Lấy giờ theo database, không theo đồng hồ từng máy.
3. Viết câu SQL xem instance nào đang giữ lock và còn bao lâu.

Đạt khi:
- Chạy 3 instance trong 2 phút, mỗi mốc đúng 1 dòng log.
- Trả lời được: instance không lấy được lock thì chờ hay bỏ qua?
```

Mỗi mốc chỉ một instance được chạy.

```java
// Th2.java
@Component
@Profile("th2")
class Th2 {
    private final NhatKy nk;
    Th2(NhatKy nk) { this.nk = nk; }

    @Scheduled(cron = "*/15 * * * * *")
    @SchedulerLock(name = "th2", lockAtMostFor = "1m", lockAtLeastFor = "5s")
    public void chay() {
        long id = nk.batDau("th2");
        NhatKy.ngu(5000);
        nk.xong(id);
    }
}
```

Chạy lại câu đếm của TH1 với `job_name = 'th2'`, và xem ai đang giữ lock:

```sql
SELECT name, locked_by, lock_until - timezone('utc', now()) AS con_lai
FROM shedlock;
```

### Kết quả

Mỗi mốc còn đúng 1 dòng, instance chạy có thể đổi qua từng mốc. `con_lai` âm nghĩa là lock đã nhả. ShedLock không xếp hàng: instance không lấy được lock thì **bỏ qua** lần đó, không chờ.

## TH3. Instance chết giữa chừng

```huong
Đặt thời hạn tối đa cho lock (2 phút), hết hạn thì instance khác lấy được.
---
Sau sự cố phải chờ hết 2 phút mới có instance chạy tiếp. Muốn chờ ít hơn thì phải rút ngắn thời hạn.
```

```de
Công nghệ: Spring Boot, PostgreSQL, ShedLock.

Bối cảnh: Job chạy 60 giây. Instance đang giữ lock bị mất điện giữa chừng.

Yêu cầu:
1. Cho job sleep 60 giây, đặt thời hạn lock tối đa là 2 phút.
2. Khi job đang chạy, kill hẳn instance đó, không cho nó tắt êm.
3. Theo dõi xem bao lâu sau instance khác mới chạy được.

Đạt khi:
- Ghi lại được thời gian hệ thống đứng.
- Trả lời được: lần chạy dở có được chạy lại không, và nên đặt thời hạn lock dài hay ngắn?
```

Instance đang giữ lock bị kill thì ai nhả lock?

```java
// Th3.java
@Component
@Profile("th3")
class Th3 {
    private final NhatKy nk;
    Th3(NhatKy nk) { this.nk = nk; }

    @Scheduled(cron = "*/15 * * * * *")
    @SchedulerLock(name = "th3", lockAtMostFor = "2m")
    public void chay() {
        long id = nk.batDau("th3");
        NhatKy.ngu(60_000);
        nk.xong(id);
    }
}
```

1. Chạy 3 instance, đợi `job_log` có dòng đầu tiên, xem cột `instance` là máy nào.
2. Kill đúng máy đó. Dùng `/F` để nó không kịp dọn dẹp. Ví dụ với A ở cổng 8081:

```powershell
$p = (Get-NetTCPConnection -LocalPort 8081 -State Listen).OwningProcess
taskkill /F /PID $p
```

3. Theo dõi `con_lai` trong `shedlock` và chờ dòng tiếp theo của `job_log`.

### Kết quả

Hai instance còn lại bỏ qua mọi mốc cho đến khi hết 2 phút tính từ lúc lấy lock, rồi một máy chạy tiếp. Dòng của máy bị kill có `finished_at` rỗng, và ShedLock **không tự chạy lại** lần đó.

Suy ra: `lockAtMostFor` quá dài thì hệ thống đứng lâu sau sự cố, quá ngắn thì gặp TH4.

## TH4. Lock hết hạn khi job còn chạy

```huong
Rút ngắn thời hạn lock xuống 10 giây để hồi phục nhanh, rồi chỉnh lại theo thời gian chạy thật của job.
---
Thời hạn ngắn hơn thời gian chạy thì hai instance chạy chồng nhau. Thời hạn đủ dài thì lại gặp chuyện khác: job quá nhanh nhả lock sớm, instance lệch đồng hồ vẫn chạy thêm lần nữa.
```

```de
Công nghệ: Spring Boot, PostgreSQL, ShedLock.

Bối cảnh: Job bình thường chạy vài giây, hôm nay dữ liệu nhiều nên mất 25 giây, trong khi lock chỉ giữ 10 giây.

Yêu cầu:
1. Tạo lại tình huống đó với 3 instance, job chạy mỗi 15 giây.
2. Viết câu SQL tìm các cặp lần chạy bị chồng thời gian.
3. Sửa để không còn chồng nhau.

Đạt khi:
- Trước khi sửa: câu SQL trả về ít nhất một cặp.
- Sau khi sửa: chạy 2 phút không còn cặp nào.
- Nêu được một tình huống mà cách sửa vẫn chưa an toàn.
```

```java
// Th4.java
@Component
@Profile("th4")
class Th4 {
    private final NhatKy nk;
    Th4(NhatKy nk) { this.nk = nk; }

    @Scheduled(cron = "*/15 * * * * *")
    @SchedulerLock(name = "th4", lockAtMostFor = "${lab.giu:10s}")
    public void chay() {
        long id = nk.batDau("th4");
        NhatKy.ngu(25_000);   // lâu hơn thời hạn lock
        nk.xong(id);
    }
}
```

Chạy 3 instance khoảng 2 phút, rồi tìm các lần chạy chồng nhau:

```sql
SELECT a.instance AS may_1, b.instance AS may_2, a.started_at, b.started_at AS may_2_bat_dau
FROM job_log a JOIN job_log b
  ON a.job_name = b.job_name AND a.id < b.id
 AND b.started_at < coalesce(a.finished_at, now())
WHERE a.job_name = 'th4';
```

Sau đó `TRUNCATE`, chạy lại cả 3 instance với `--lab.giu=1m`.

### Kết quả

Với `10s`: có các cặp chạy chồng, lock không bảo vệ được gì. Với `1m`: câu truy vấn không còn dòng nào.

Tăng thời hạn chỉ giảm khả năng xảy ra. GC pause dài hoặc DB chậm bất thường vẫn có thể làm job vượt hạn, nên cần thêm TH6.

## TH5. Job quá nhanh và lệch đồng hồ

```huong
Đặt thêm thời gian giữ lock tối thiểu, job xong sớm cũng chưa nhả ngay.
---
Lock vẫn không đảm bảo tuyệt đối: GC pause hay DB chậm bất thường vẫn làm job chạy hai lần.
```

```de
Công nghệ: Spring Boot, PostgreSQL, ShedLock.

Bối cảnh: Job chỉ mất 0,1 giây. Đồng hồ máy B chậm hơn máy A 3 giây.

Yêu cầu:
1. Chạy 2 instance, giả lập lệch giờ bằng hai cron khác nhau: A ở giây 0, B ở giây 3 của mỗi phút.
2. Cho thấy job vẫn chạy 2 lần mỗi phút dù đã có ShedLock.
3. Sửa bằng cấu hình của ShedLock, không đổi cron.

Đạt khi:
- Sau khi sửa, mỗi phút chỉ còn 1 lần chạy.
- Giải thích được cần đặt giá trị đó lớn hơn và nhỏ hơn cái gì.
```

Giả lập B chậm hơn A 3 giây bằng cách cho hai máy hai cron khác nhau.

```java
// Th5.java
@Component
@Profile("th5")
class Th5 {
    private final NhatKy nk;
    Th5(NhatKy nk) { this.nk = nk; }

    @Scheduled(cron = "${lab.cron:0 * * * * *}")
    @SchedulerLock(name = "th5", lockAtMostFor = "1m", lockAtLeastFor = "${lab.it-nhat:0s}")
    public void chay() {
        long id = nk.batDau("th5");
        NhatKy.ngu(100);
        nk.xong(id);
    }
}
```

Chỉ chạy A và B, chờ 3 phút:

```powershell
java -jar target/lab.jar --server.port=8081 --app.id=A --spring.profiles.active=th5 "--lab.cron=0 * * * * *"
java -jar target/lab.jar --server.port=8082 --app.id=B --spring.profiles.active=th5 "--lab.cron=3 * * * * *"
```

```sql
SELECT run_key, count(*) AS so_lan, string_agg(instance, ',') AS may
FROM job_log WHERE job_name = 'th5' GROUP BY 1 ORDER BY 1;
```

Sau đó chạy lại, thêm `--lab.it-nhat=10s` cho **cả hai** máy.

### Kết quả

Với `0s`: mỗi phút chạy 2 lần. A xong sau 100 ms và nhả lock, 3 giây sau B thấy lock trống nên chạy tiếp. Với `10s`: chỉ còn A chạy.

`lockAtLeastFor` cần lớn hơn độ lệch đồng hồ và nhỏ hơn khoảng cách giữa hai lần chạy.

# Nhóm 2: Idempotent

## TH6. Chặn trùng bằng unique key

```huong
Chấp nhận job có thể chạy hai lần, nhưng làm cho kết quả vẫn đúng: unique key theo kỳ dữ liệu (idempotent).
---
Unique key chỉ bảo vệ database của mình. Job gọi API trừ tiền bên ngoài rồi chết thì chạy lại vẫn trừ lần hai.
```

```de
Công nghệ: Spring Boot, PostgreSQL, ShedLock.

Bối cảnh: Không thể tin hoàn toàn vào lock. Job tạo báo cáo phải đúng kể cả khi bị chạy hai lần.

Yêu cầu:
1. Giữ nguyên lỗi chạy 2 lần của TH5.
2. Thiết kế bảng bao_cao và cách ghi sao cho mỗi kỳ chỉ có một báo cáo.
3. In ra log khi phát hiện báo cáo đã có.

Đạt khi:
- Job chạy 2 lần mỗi phút nhưng bảng chỉ có 1 báo cáo mỗi phút.
- Không dùng cách SELECT kiểm tra trước rồi mới INSERT.
```

Cố tình giữ lỗi của TH5, nhưng kết quả cuối vẫn đúng.

```java
// Th6.java
@Component
@Profile("th6")
class Th6 {
    private final NhatKy nk;
    private final JdbcTemplate db;
    Th6(NhatKy nk, JdbcTemplate db) { this.nk = nk; this.db = db; }

    @Scheduled(cron = "${lab.cron:0 * * * * *}")
    @SchedulerLock(name = "th6", lockAtMostFor = "1m", lockAtLeastFor = "0s")
    public void chay() {
        long id = nk.batDau("th6");
        int them = db.update("""
            INSERT INTO bao_cao(job_name, run_key, instance) VALUES ('th6', ?, ?)
            ON CONFLICT (job_name, run_key) DO NOTHING""",
            NhatKy.phut(), nk.may);
        System.out.println(them == 1 ? "Tạo báo cáo" : "Đã có, bỏ qua");
        nk.xong(id);
    }
}
```

Chạy A và B với hai cron như TH5, chờ 3 phút:

```sql
SELECT (SELECT count(*) FROM job_log WHERE job_name = 'th6') AS so_lan_chay,
       (SELECT count(*) FROM bao_cao WHERE job_name = 'th6') AS so_bao_cao;
```

### Kết quả

Số lần chạy gấp đôi số báo cáo: job chạy 2 lần mỗi phút nhưng mỗi phút chỉ có 1 báo cáo.

`run_key` phải là **kỳ dữ liệu** (ngày, phút, tháng của báo cáo), không phải giờ hiện tại chính xác hay UUID mới. Nếu job còn ghi bảng khác, đặt cả hai lệnh ghi trong cùng một transaction.

## TH7. Chết sau khi gọi API, trước khi commit

```huong
Gửi kèm khoá cố định theo đơn (Idempotency-Key) để bên nhận tự nhận ra yêu cầu trùng.
---
Job đã đúng nhưng mỗi lúc chỉ một instance làm việc. 1.000 đơn thì quá chậm, các instance khác ngồi không.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Job gọi API trừ tiền rồi đổi đơn sang PAID. App chết sau khi API đã trừ tiền nhưng trước khi lưu PAID.

Yêu cầu:
1. Viết một API trừ tiền giả, mỗi lần gọi ghi một dòng vào bảng tru_tien.
2. Viết job lấy đơn PENDING, gọi API, chờ 20 giây rồi mới đổi sang PAID.
3. Kill app trong 20 giây đó, chạy lại, đếm số lần trừ tiền.
4. Sửa cả hai phía, job và API, để không trừ hai lần.

Đạt khi:
- Trước khi sửa: một đơn có 2 dòng trừ tiền.
- Sau khi sửa: làm lại đúng các bước, chỉ có 1 dòng và đơn vẫn thành PAID.
```

Trường hợp nguy hiểm nhất: tiền đã trừ ở hệ thống khác nhưng DB của mình chưa ghi lại.

```java
// ApiGia.java: giả làm cổng thanh toán
@RestController
@Profile("api-gia")
class ApiGia {
    private final JdbcTemplate db;
    ApiGia(JdbcTemplate db) { this.db = db; }

    @PostMapping("/tru-tien/{don}")
    String truTien(@PathVariable("don") long don,
                   @RequestHeader(name = "Idempotency-Key", required = false) String khoa) {
        int them = db.update("""
            INSERT INTO tru_tien(don_id, khoa) VALUES (?, ?)
            ON CONFLICT (khoa) DO NOTHING""", don, khoa);
        return them == 1 ? "da tru tien" : "da tru truoc do";
    }
}
```

```java
// Th7.java
@Component
@Profile("th7")
class Th7 {
    private final JdbcTemplate db;
    private final boolean dungKhoa;
    private final RestClient api = RestClient.create("http://localhost:9090");

    Th7(JdbcTemplate db, @Value("${lab.khoa:false}") boolean dungKhoa) {
        this.db = db;
        this.dungKhoa = dungKhoa;
    }

    @Scheduled(fixedDelay = 5000)
    void chay() {
        for (Long don : db.queryForList("SELECT id FROM don_hang WHERE status = 'PENDING'", Long.class)) {
            var goi = api.post().uri("/tru-tien/{don}", don);
            if (dungKhoa) goi = goi.header("Idempotency-Key", "don-" + don);
            System.out.println(goi.retrieve().body(String.class));
            NhatKy.ngu(20_000);   // kill trong lúc này
            db.update("UPDATE don_hang SET status = 'PAID' WHERE id = ?", don);
            System.out.println("Đã ghi PAID");
        }
    }
}
```

1. Chạy API giả, rồi chạy job ở cửa sổ khác:

```powershell
java -jar target/lab.jar --server.port=9090 --spring.profiles.active=api-gia
java -jar target/lab.jar --server.port=8081 --spring.profiles.active=th7
```

2. Tạo đơn: `INSERT INTO don_hang VALUES (1, 'PENDING');`
3. Thấy dòng `da tru tien` thì kill job trong vòng 20 giây (lệnh ở TH3), rồi chạy lại job và chờ `Đã ghi PAID`.
4. Đếm: `SELECT don_id, count(*) FROM tru_tien GROUP BY 1;`
5. `TRUNCATE`, làm lại từ bước 2, cả hai lần chạy job đều thêm `--lab.khoa=true`.

### Kết quả

Không có khoá: đơn 1 bị trừ tiền **2 lần**. Có khoá: lần gọi thứ hai trả về `da tru truoc do`, chỉ có 1 lần trừ.

ShedLock không cứu được lỗi này vì hai lần gọi không chạy cùng lúc. Khoá phải cố định theo đơn; sinh UUID mới ở mỗi lần gọi thì vô tác dụng.

# Nhóm 3: Chia việc

## TH8. Ba instance chia nhau 1.000 đơn

```huong
Bỏ lock cả job, chuyển sang khoá từng dòng để các instance chia nhau làm: FOR UPDATE SKIP LOCKED.
---
Transaction mở suốt lúc xử lý. Mỗi đơn mất nhiều giây hoặc phải gọi API thì giữ kết nối quá lâu. Hướng tiếp: đánh dấu PROCESSING rồi commit ngay, hoặc đẩy việc sang Kafka.
```

```de
Công nghệ: Spring Boot, PostgreSQL.

Bối cảnh: Có 1.000 đơn PENDING. Một máy xử lý quá chậm nên muốn 3 instance cùng làm.

Yêu cầu:
1. Mỗi instance lấy từng lô 100 đơn, giả lập xử lý mỗi lô 1 giây, rồi đổi sang DONE.
2. Ghi lại đơn nào do instance nào làm.
3. Thử ba cách lấy đơn: SELECT thường, FOR UPDATE, FOR UPDATE SKIP LOCKED.
4. Kill một instance khi đang xử lý, xem đơn của nó đi đâu.

Đạt khi:
- Có bảng so sánh ba cách: số lượt xử lý, số đơn, thời gian.
- Cách cuối cùng: đúng 1.000 lượt, không trùng, nhanh hơn một máy rõ rệt.
- Không đơn nào bị kẹt sau khi kill.
```

Lần này muốn cả 3 cùng làm, nhưng không ai làm trùng việc của ai.

```java
// Th8.java
@Component
@Profile("th8")
class Th8 {
    private final NhatKy nk;
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final String khoa;

    Th8(NhatKy nk, JdbcTemplate db, PlatformTransactionManager tm,
        @Value("${lab.khoa-dong:}") String khoa) {
        this.nk = nk;
        this.db = db;
        this.tx = new TransactionTemplate(tm);
        this.khoa = khoa;
    }

    @Scheduled(fixedDelay = 100)
    void chay() {
        tx.executeWithoutResult(t -> {
            List<Long> ds = db.queryForList(
                "SELECT id FROM don_hang WHERE status = 'PENDING' ORDER BY id LIMIT 100 " + khoa,
                Long.class);
            if (ds.isEmpty()) return;
            NhatKy.ngu(1000);   // giả lập xử lý
            for (Long id : ds) {
                db.update("INSERT INTO xu_ly(don_id, instance) VALUES (?, ?)", id, nk.may);
                db.update("UPDATE don_hang SET status = 'DONE' WHERE id = ?", id);
            }
            System.out.println("Xong " + ds.size() + " đơn");
        });
    }
}
```

Chạy 3 instance, thêm một trong ba lựa chọn, mỗi lần thử một cái:

- Không thêm gì
- `"--lab.khoa-dong=FOR UPDATE"`
- `"--lab.khoa-dong=FOR UPDATE SKIP LOCKED"`

Khi cả 3 đã chạy, nạp đơn, chờ xong rồi xem kết quả:

```sql
INSERT INTO don_hang SELECT g, 'PENDING' FROM generate_series(1, 1000) g;

SELECT count(*) AS luot_xu_ly, count(DISTINCT don_id) AS so_don,
       max(luc) - min(luc) AS thoi_gian
FROM xu_ly;

SELECT instance, count(*) FROM xu_ly GROUP BY 1;
```

Với `SKIP LOCKED`, thử thêm: kill một instance khi đang xử lý, rồi xem có đơn nào kẹt ở `PENDING` không.

### Kết quả

Số đo thử trên PostgreSQL 16 với 3 luồng giả lập 3 máy, số của bạn sẽ khác một chút:

| Cách lấy đơn | Lượt xử lý | Thời gian |
|---|---|---|
| `SELECT` thường | 3.000, mỗi đơn bị làm 3 lần | 10 giây |
| `FOR UPDATE` | 1.000, không trùng | 9 giây, các máy chờ nhau |
| `FOR UPDATE SKIP LOCKED` | 1.000, không trùng | 3,4 giây, chạy song song |

Kill giữa chừng: transaction rollback, các đơn đang giữ trở lại `PENDING` và máy khác lấy làm.

Cách này giữ transaction mở suốt lúc xử lý. Nếu mỗi đơn mất nhiều giây hoặc phải gọi API ngoài, nên đánh dấu `PROCESSING` rồi commit ngay, kèm một job thu hồi đơn kẹt quá lâu.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Em dùng ShedLock để mỗi lần chỉ một instance chạy. Lock có thời hạn nên vẫn có thể chạy trùng, vì vậy em thiết kế job idempotent bằng unique key theo kỳ dữ liệu và idempotency key khi gọi API ngoài. Nếu dữ liệu lớn thì em không khoá cả job mà cho các instance chia việc bằng `FOR UPDATE SKIP LOCKED` hoặc Kafka."

**Nguồn:** [ShedLock](https://github.com/lukas-krecan/ShedLock), [PostgreSQL: SELECT, mục khoá dòng](https://www.postgresql.org/docs/current/sql-select.html), [Spring: Scheduling](https://docs.spring.io/spring-framework/reference/integration/scheduling.html). Các trường hợp và code là bài tự soạn.
