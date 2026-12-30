---
ten: Kafka xử lý trùng, mất hoặc kẹt message
nhom: Backend Java
thuTu: 5
mo: Consumer chết, xử lý chậm, message lỗi, sai thứ tự. Năm tình huống làm đơn hàng biến mất hoặc bị làm hai lần.
---

## Chuẩn bị

Dùng lại project và database của bài [Job chạy trên nhiều instance](#/lab/job-nhieu-instance), phần Chuẩn bị.

**1. Dependency.** Vào [start.spring.io](https://start.spring.io), chọn thêm **Spring for Apache Kafka**, bấm **Explore** rồi chép đoạn dependency tương ứng vào `pom.xml`.

**2. Chạy Kafka và tạo topic 3 partition:**

```powershell
docker run -d --name lab-kafka -p 9092:9092 apache/kafka:latest
docker exec lab-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic don --partitions 3
docker exec lab-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic don-loi --partitions 1
```

**3. Bảng và cấu hình.** Cố ý chưa có unique để nhìn thấy trùng:

```sql
CREATE TABLE da_nhan (id BIGSERIAL PRIMARY KEY, ma TEXT NOT NULL, luc TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp());
CREATE TABLE da_xu_ly (ma TEXT PRIMARY KEY);
```

Thêm vào `application.properties`:

```properties
spring.kafka.bootstrap-servers=localhost:9092
spring.kafka.consumer.group-id=${spring.profiles.active}
spring.kafka.consumer.auto-offset-reset=latest
```

**4. Chương trình gửi tin**, chạy ở cửa sổ thứ hai:

```java
// GuiTin.java
@Component
@Profile("gui")
class GuiTin implements CommandLineRunner {
    private final KafkaTemplate<String, String> kafka;
    private final String tin;
    GuiTin(KafkaTemplate<String, String> kafka, @Value("${lab.tin}") String tin) { this.kafka = kafka; this.tin = tin; }

    @Override
    public void run(String... args) {
        for (String t : tin.split(",")) kafka.send("don", "k", t);   // cùng key: cùng partition
        kafka.flush();
        System.out.println("Đã gửi " + tin);
        System.exit(0);
    }
}
```

```powershell
java -jar target/lab.jar --server.port=0 --spring.profiles.active=gui "--lab.tin=d1,d2,d3"
```

Luôn chạy consumer **trước**, đợi log báo `partitions assigned`, rồi mới gửi tin. Trước mỗi bài chạy `TRUNCATE da_nhan, da_xu_ly;`

# Nhóm 1: Consumer chết

## TH1. Báo xong trước khi làm: mất message

```huong
Nhận tin rồi lưu vào database, tự chọn lúc báo xong cho Kafka. Báo trước thì mất tin, nên chuyển sang báo sau khi lưu.
---
Chết sau khi lưu mà chưa kịp báo thì Kafka giao lại, một đơn bị xử lý hai lần.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Kafka.

Bối cảnh: Consumer nhận đơn hàng từ Kafka, báo đã xong cho Kafka ngay khi nhận, rồi mới lưu vào database.

Yêu cầu:
1. Viết consumer theo đúng cách đó, tự điều khiển lúc báo xong, chờ 10 giây trước khi lưu.
2. Gửi một đơn, kill consumer trong 10 giây đó, rồi chạy lại.
3. Sửa để không mất đơn.

Đạt khi:
- Trước khi sửa: đơn biến mất, không có log lỗi.
- Sau khi sửa: làm lại đúng các bước, đơn được lưu.
```

```java
// Kafka1.java
@Component
@Profile("kafka1")
class Kafka1 {
    private final JdbcTemplate db;
    private final boolean sua;
    Kafka1(JdbcTemplate db, @Value("${lab.sua:false}") boolean sua) { this.db = db; this.sua = sua; }

    @KafkaListener(topics = "don")
    void nhan(String ma, Acknowledgment ack) {
        System.out.println("Nhận " + ma);
        if (!sua) ack.acknowledge();   // sai: báo xong khi chưa làm
        NhatKy.ngu(10_000);            // kill trong lúc này
        db.update("INSERT INTO da_nhan(ma) VALUES (?)", ma);
        if (sua) ack.acknowledge();
        System.out.println("Xong " + ma);
    }
}
```

1. Chạy `--spring.profiles.active=kafka1 --spring.kafka.listener.ack-mode=manual_immediate`.
2. Gửi `d1`. Thấy `Nhận d1` thì kill consumer bằng `taskkill /F /PID <pid>`.
3. Chạy lại consumer, chờ 20 giây, xem `SELECT * FROM da_nhan;`
4. Làm lại với đơn `d2`, cả hai lần chạy đều thêm `--lab.sua=true`.

### Kết quả

Không sửa: `d1` biến mất. Kafka tưởng đã làm xong nên không giao lại, và không có dòng lỗi nào. Có sửa: `d2` được giao lại và lưu thành công.

Báo xong trước là **tối đa một lần** (có thể mất). Báo xong sau là **ít nhất một lần** (có thể trùng). Đơn hàng và tiền luôn chọn cách sau, rồi xử lý trùng ở TH2.

## TH2. Làm xong nhưng chưa kịp báo: xử lý trùng

```huong
Ghi mã tin đã xử lý vào bảng unique, chung transaction với việc lưu đơn. Gặp lại thì bỏ qua.
---
Không còn trùng dữ liệu, nhưng nếu xử lý quá lâu thì consumer bị đuổi khỏi nhóm, tin bị giao lại mãi không tiến lên được.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Kafka.

Bối cảnh: Consumer đã sửa ở TH1: lưu đơn xong mới báo Kafka. App chết sau khi lưu, trước khi báo.

Yêu cầu:
1. Tạo lại tình huống đó, cho thấy đơn bị lưu hai lần.
2. Sửa để nhận lại cùng đơn thì bỏ qua.
3. Việc đánh dấu đã xử lý và việc lưu đơn phải cùng thành công hoặc cùng thất bại.

Đạt khi:
- Trước khi sửa: 2 dòng cho một đơn. Sau khi sửa: 1 dòng.
- Giải thích được vì sao hai lệnh ghi phải chung một transaction.
```

```java
// Kafka2.java
@Component
@Profile("kafka2")
class Kafka2 {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    private final boolean sua;
    Kafka2(JdbcTemplate db, PlatformTransactionManager tm, @Value("${lab.sua:false}") boolean sua) {
        this.db = db;
        this.tx = new TransactionTemplate(tm);
        this.sua = sua;
    }

    @KafkaListener(topics = "don")
    void nhan(String ma, Acknowledgment ack) {
        tx.executeWithoutResult(t -> {
            if (sua && db.update("INSERT INTO da_xu_ly(ma) VALUES (?) ON CONFLICT DO NOTHING", ma) == 0) {
                System.out.println("Đã làm rồi, bỏ qua " + ma);
                return;
            }
            db.update("INSERT INTO da_nhan(ma) VALUES (?)", ma);
        });
        System.out.println("Đã lưu " + ma + ", chưa báo Kafka");
        NhatKy.ngu(10_000);   // kill trong lúc này
        ack.acknowledge();
        System.out.println("Đã báo " + ma);
    }
}
```

Làm như TH1 với profile `kafka2`, vẫn cần `--spring.kafka.listener.ack-mode=manual_immediate`. Gửi `d1`, kill khi thấy `Đã lưu`, chạy lại. Sau đó thử `d2` với `--lab.sua=true`.

### Kết quả

Không sửa: `da_nhan` có 2 dòng `d1`, tức là làm hai lần. Có sửa: chỉ 1 dòng `d2`, lần sau in ra `Đã làm rồi, bỏ qua`.

Hai lệnh ghi phải nằm trong **cùng một transaction**: nếu ghi `da_xu_ly` riêng rồi chết, đơn sẽ bị coi là đã làm dù chưa làm.

# Nhóm 2: Consumer sống nhưng vẫn lỗi

## TH3. Xử lý quá lâu, bị đuổi khỏi nhóm

```huong
Lấy ít tin hơn mỗi lần để luôn kịp hỏi lại Kafka trước giới hạn.
---
Consumer chạy đều, nhưng gặp một tin hỏng thì thử lại nhiều lần rồi bỏ, tin đó coi như mất.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Kafka.

Bối cảnh: Mỗi đơn mất 4 giây xử lý, consumer lấy 5 đơn một lần. Kafka chỉ chờ tối đa 10 giây giữa hai lần hỏi.

Yêu cầu:
1. Cấu hình đúng như trên, gửi 5 đơn, đếm số lần mỗi đơn được xử lý trong 1 phút.
2. Tìm trong log dòng cho biết consumer bị loại khỏi nhóm.
3. Sửa bằng cấu hình, chưa cần đổi code.

Đạt khi:
- Trước khi sửa: có đơn bị xử lý nhiều lần.
- Sau khi sửa: mỗi đơn đúng 1 lần.
- Nêu được các cách sửa khác và khi nào dùng.
```

Consumer phải hỏi Kafka đều đặn. Quá `max.poll.interval.ms` (mặc định 5 phút) mà chưa hỏi lại, Kafka coi như nó đã chết.

```java
// Kafka3.java
@Component
@Profile("kafka3")
class Kafka3 {
    private final JdbcTemplate db;
    Kafka3(JdbcTemplate db) { this.db = db; }

    @KafkaListener(topics = "don")
    void nhan(String ma) {
        NhatKy.ngu(4000);
        db.update("INSERT INTO da_nhan(ma) VALUES (?)", ma);
        System.out.println(LocalTime.now() + " xong " + ma);
    }
}
```

Hạ giới hạn xuống 10 giây cho dễ thấy, trong khi 5 tin mất 20 giây:

```powershell
java -jar target/lab.jar --spring.profiles.active=kafka3 "--spring.kafka.consumer.properties.max.poll.interval.ms=10000" --spring.kafka.consumer.max-poll-records=5
```

Gửi `"--lab.tin=d1,d2,d3,d4,d5"`, chờ 1 phút, rồi xem `SELECT ma, count(*) FROM da_nhan GROUP BY 1;`. Làm lại với `max-poll-records=1`.

### Kết quả

Lấy 5 tin một lần: log báo consumer rời nhóm vì quá hạn, việc báo xong bị từ chối, và các tin đã làm **được giao lại**. Nếu lần nào cũng quá hạn thì cứ lặp mãi, không tiến lên được.

Lấy 1 tin một lần: mỗi vòng 4 giây, không trùng. Cách sửa theo thứ tự nên thử: giảm `max-poll-records`, làm việc nhanh hơn, rồi mới tăng `max.poll.interval.ms`.

## TH4. Một message lỗi

```huong
Thử lại vài lần có giãn cách, vẫn lỗi thì chuyển sang topic lỗi riêng để xem sau.
---
Muốn nhanh thì chạy nhiều partition song song, khi đó các sự kiện của cùng một đơn có thể bị xử lý ngược thứ tự.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Kafka.

Bối cảnh: Topic có lẫn một tin sai định dạng: 1, abc, 2. Consumer cần chuyển nội dung thành số.

Yêu cầu:
1. Chạy với cấu hình mặc định, đếm số lần tin abc được thử và xem nó đi đâu.
2. Sửa để thử lại 2 lần, cách nhau 1 giây, rồi chuyển sang topic lỗi riêng.
3. Đọc topic lỗi để xem lại tin hỏng.

Đạt khi:
- Tin 1 và 2 được lưu bình thường.
- Tin abc nằm trong topic lỗi.
- Trả lời được: loại lỗi nào nên thử lại, loại nào không?
```

Tin `abc` không chuyển được thành số.

```java
// Kafka4.java
@Component
@Profile("kafka4")
class Kafka4 {
    private final JdbcTemplate db;
    Kafka4(JdbcTemplate db) { this.db = db; }

    @KafkaListener(topics = "don")
    void nhan(String ma) {
        System.out.println("Thử " + ma);
        int so = Integer.parseInt(ma);   // "abc" sẽ lỗi ở đây
        db.update("INSERT INTO da_nhan(ma) VALUES (?)", "so-" + so);
    }
}
```

```java
// Kafka4Sua.java
@Configuration
@Profile("kafka4sua")
class Kafka4Sua {
    @Bean
    DefaultErrorHandler xuLyLoi(KafkaTemplate<String, String> kafka) {
        DeadLetterPublishingRecoverer chuyen = new DeadLetterPublishingRecoverer(kafka,
            (tin, loi) -> new TopicPartition("don-loi", 0));
        return new DefaultErrorHandler(chuyen, new FixedBackOff(1000, 2));   // thử thêm 2 lần, cách nhau 1 giây
    }
}
```

1. Chạy `--spring.profiles.active=kafka4 --spring.kafka.consumer.group-id=kafka4`, gửi `1,abc,2`. Đếm số dòng `Thử abc`.
2. Chạy lại với `"--spring.profiles.active=kafka4,kafka4sua"`, gửi `3,abc,4`, rồi xem topic lỗi:

```powershell
docker exec lab-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic don-loi --from-beginning --timeout-ms 5000
```

### Kết quả

Mặc định của Spring Kafka: thử tổng cộng 10 lần liền nhau, ghi log lỗi rồi **bỏ qua**. Tin 2 vẫn chạy, nhưng tin `abc` coi như mất, chỉ còn trong log.

Có sửa: thử 3 lần rồi chuyển sang topic `don-loi`, tin sau vẫn chạy tiếp. Nhớ đặt cảnh báo khi topic lỗi có tin mới, nếu không cũng chẳng ai biết.

Lỗi do dữ liệu sai thì thử lại bao nhiêu lần cũng vô ích, nên chuyển thẳng. Lỗi do mạng hoặc DB tạm chết thì mới nên thử lại có giãn cách.

## TH5. Sai thứ tự

```huong
Dùng mã đơn làm key để mọi sự kiện của một đơn vào cùng partition.
---
Tăng số partition làm key đổi chỗ, tin chuyển sang topic lỗi cũng làm đứt thứ tự. Hướng tiếp: kiểm tra trạng thái hiện tại của đơn trước khi đổi.
```

```de
Công nghệ: Spring Boot, PostgreSQL, Kafka.

Bối cảnh: Mỗi đơn có ba sự kiện theo thứ tự: tạo, trả tiền, giao. Topic có 3 partition, consumer chạy 3 luồng.

Yêu cầu:
1. Gửi 20 đơn với key ngẫu nhiên cho từng sự kiện, lưu theo thứ tự nhận được.
2. Viết câu SQL tìm các đơn bị ngược thứ tự.
3. Sửa ở phía gửi để không đơn nào bị ngược, vẫn giữ 3 luồng.

Đạt khi:
- Trước khi sửa: có đơn giao trước khi trả tiền.
- Sau khi sửa: câu SQL không trả về dòng nào.
- Trả lời được: tăng số partition sau này có làm hỏng thứ tự không?
```

Một đơn có ba sự kiện: tạo, trả tiền, giao. Kafka chỉ giữ thứ tự **trong một partition**.

```java
// Kafka5.java
@Component
@Profile("kafka5")
class Kafka5 {
    private final JdbcTemplate db;
    Kafka5(JdbcTemplate db) { this.db = db; }

    @KafkaListener(topics = "don", concurrency = "3")
    void nhan(String tin) {
        NhatKy.ngu(ThreadLocalRandom.current().nextLong(300));
        db.update("INSERT INTO da_nhan(ma) VALUES (?)", tin);
    }
}
```

```java
// GuiThuTu.java
@Component
@Profile("gui5")
class GuiThuTu implements CommandLineRunner {
    private final KafkaTemplate<String, String> kafka;
    private final boolean sua;
    GuiThuTu(KafkaTemplate<String, String> kafka, @Value("${lab.sua:false}") boolean sua) { this.kafka = kafka; this.sua = sua; }

    @Override
    public void run(String... args) {
        for (int don = 1; don <= 20; don++)
            for (String buoc : List.of("1-tao", "2-tra-tien", "3-giao")) {
                String khoa = sua ? "don-" + don : UUID.randomUUID().toString();   // sai: mỗi sự kiện một key
                kafka.send("don", khoa, "don-" + don + ":" + buoc);
            }
        kafka.flush();
        System.exit(0);
    }
}
```

Chạy consumer `kafka5`, gửi bằng profile `gui5` (thêm `--server.port=0`), chờ xong rồi tìm các đơn bị ngược:

```sql
SELECT don, string_agg(buoc, ' > ' ORDER BY id) AS thu_tu
FROM (SELECT id, split_part(ma, ':', 1) AS don, split_part(ma, ':', 2) AS buoc FROM da_nhan) x
GROUP BY don
HAVING string_agg(buoc, ' > ' ORDER BY id) <> '1-tao > 2-tra-tien > 3-giao';
```

`TRUNCATE da_nhan;` rồi gửi lại với `--lab.sua=true`.

### Kết quả

Key ngẫu nhiên: nhiều đơn bị ngược, ví dụ giao trước khi trả tiền. Key là mã đơn: câu truy vấn không còn dòng nào, vì mọi sự kiện của một đơn vào cùng partition.

Hai điều hay bị quên: tăng số partition sẽ làm cùng một key rơi sang partition khác, và tin bị chuyển sang topic lỗi ở TH4 cũng làm đứt thứ tự. Vì vậy consumer vẫn nên kiểm tra trạng thái hiện tại của đơn trước khi đổi.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Em báo xong sau khi xử lý nên không mất tin, chấp nhận có thể trùng, và chặn trùng bằng bảng đã xử lý với khoá unique trong cùng transaction. Tin lỗi thử lại vài lần rồi chuyển sang dead letter topic có cảnh báo. Cần đúng thứ tự thì dùng mã đơn làm key. Xử lý lâu thì giảm `max.poll.records` để không bị rebalance."

**Nguồn:** [Spring Kafka: xử lý lỗi](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html), [Kafka: cấu hình consumer](https://kafka.apache.org/documentation/#consumerconfigs), [Kafka trên Docker Hub](https://hub.docker.com/r/apache/kafka). Các trường hợp và code là bài tự soạn.
