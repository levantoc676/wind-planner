---
ten: Upload file lớn lên S3
nhom: Backend Java
thuTu: 6
mo: File vài GB, mạng rớt ở 95%, server hết RAM. Đi từ upload qua server đến chia phần, tải tiếp, dọn rác và kiểm tra file.
---

## Chuẩn bị

Dùng lại project và database của bài [Job chạy trên nhiều instance](#/lab/job-nhieu-instance), phần Chuẩn bị. Không cần tài khoản AWS: bài này dùng MinIO, một kho file chạy trên máy bạn và nói chuyện giống S3.

**1. Kho file.** Thêm vào phần `services` của `docker-compose.yml`, rồi chạy `docker compose up -d`. Xem file ở `http://localhost:9001`, đăng nhập `lab` / `lab12345`.

```yaml
  kho:
    image: cgr.dev/chainguard/minio
    command: server /data --console-address :9001
    environment:
      MINIO_ROOT_USER: lab
      MINIO_ROOT_PASSWORD: lab12345
    ports: ["9000:9000", "9001:9001"]
```

**2. Thư viện.** Thêm vào `<dependencies>` của `pom.xml`:

```xml
<dependency>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>s3</artifactId>
  <version>2.61.7</version>
</dependency>
```

Thêm vào `application.properties`:

```properties
spring.servlet.multipart.max-file-size=1GB
spring.servlet.multipart.max-request-size=1GB
```

**3. Bảng.** Dùng từ TH5:

```sql
CREATE TABLE tep (
  id UUID PRIMARY KEY, khach INT NOT NULL, khoa TEXT NOT NULL UNIQUE,
  upload_id TEXT, kich_thuoc BIGINT NOT NULL, co_phan BIGINT NOT NULL,
  trang_thai TEXT NOT NULL DEFAULT 'DANG_TAI',
  luc TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE tep_phan (
  tep_id UUID NOT NULL REFERENCES tep(id), so INT NOT NULL, etag TEXT NOT NULL,
  PRIMARY KEY (tep_id, so));
```

**4. File thử 300 MB.** Mở PowerShell ở thư mục project:

```powershell
fsutil file createnew video.mp4 314572800
```

**5. Lớp dùng chung.** `Kho` là phía server, giữ khoá bí mật và ký link. `KhachGui` đóng vai trình duyệt, chỉ biết gửi byte tới một link.

```java
// Kho.java
@Component
@Profile("tep")
class Kho {
    static final String XO = "tep";   // tên bucket
    final S3Client s3;
    final S3Presigner ky;

    Kho() {
        URI noi = URI.create("http://localhost:9000");
        var khoaBiMat = StaticCredentialsProvider.create(AwsBasicCredentials.create("lab", "lab12345"));
        s3 = S3Client.builder().endpointOverride(noi).region(Region.US_EAST_1)
            .credentialsProvider(khoaBiMat).forcePathStyle(true)
            // không tự thêm checksum CRC32, để khách chỉ cần gửi ETag khi ghép
            .requestChecksumCalculation(RequestChecksumCalculation.WHEN_REQUIRED)
            .build();
        ky = S3Presigner.builder().endpointOverride(noi).region(Region.US_EAST_1)
            .credentialsProvider(khoaBiMat)
            .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build())
            .build();
        try { s3.createBucket(r -> r.bucket(XO)); } catch (BucketAlreadyOwnedByYouException e) { /* đã có */ }
    }

    String batDau(String khoa) {
        return s3.createMultipartUpload(r -> r.bucket(XO).key(khoa)).uploadId();
    }

    // Link chỉ gửi được đúng phần này, đúng số byte này, trong 10 phút
    String kyPhan(String khoa, String uploadId, int so, long dai) {
        return ky.presignUploadPart(r -> r.signatureDuration(Duration.ofMinutes(10))
            .uploadPartRequest(p -> p.bucket(XO).key(khoa).uploadId(uploadId).partNumber(so).contentLength(dai)))
            .url().toString();
    }

    void ghep(String khoa, String uploadId, SortedMap<Integer, String> etag) {
        List<CompletedPart> phan = etag.entrySet().stream()
            .map(e -> CompletedPart.builder().partNumber(e.getKey()).eTag(e.getValue()).build()).toList();
        s3.completeMultipartUpload(r -> r.bucket(XO).key(khoa).uploadId(uploadId).multipartUpload(m -> m.parts(phan)));
    }
}
```

```java
// KhachGui.java
class KhachGui {
    private static final HttpClient HTTP = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();

    // Gửi một đoạn của file, trả về ETag. rotSau >= 0: giả lập rớt mạng sau từng đó byte
    static String gui(String link, Path file, long tu, long dai, long rotSau) throws IOException, InterruptedException {
        var than = HttpRequest.BodyPublishers.fromPublisher(
            HttpRequest.BodyPublishers.ofInputStream(() -> doan(file, tu, dai, rotSau)), dai);
        var kq = HTTP.send(HttpRequest.newBuilder(URI.create(link)).PUT(than).build(),
            HttpResponse.BodyHandlers.ofString());
        if (kq.statusCode() != 200) throw new IOException("Kho trả về " + kq.statusCode() + " " + kq.body());
        return kq.headers().firstValue("ETag").orElseThrow();
    }

    private static InputStream doan(Path file, long tu, long dai, long rotSau) {
        try {
            InputStream in = Files.newInputStream(file);
            in.skipNBytes(tu);
            return new FilterInputStream(in) {
                long da = 0;
                @Override
                public int read(byte[] b, int off, int len) throws IOException {
                    if (rotSau >= 0 && da >= rotSau) throw new IOException("Rớt mạng");
                    if (da >= dai) return -1;
                    int n = super.read(b, off, (int) Math.min(len, dai - da));
                    if (n > 0) da += n;
                    return n;
                }
            };
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
```

**6. Cách chạy.** Luôn bật profile `tep` cùng profile của bài, ví dụ `"--spring.profiles.active=tep,tep3"`.

# Nhóm 1: File đi qua server

## TH1. Đọc cả file vào bộ nhớ

```huong
Khách gửi file lên API, server đọc hết thành mảng byte rồi đẩy lên S3.
---
File to bao nhiêu thì server tốn bấy nhiêu RAM. Một file 300 MB đủ làm hỏng server có 256 MB bộ nhớ.
```

```de
Công nghệ: Spring Boot, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: App cho khách tải video lên. Bản đầu tiên chạy tốt khi thử với file 2 MB.

Yêu cầu:
1. Viết API nhận file, đọc thành byte[] rồi gửi lên S3.
2. Chạy server với tối đa 256 MB bộ nhớ (-Xmx256m).
3. Gửi file 2 MB, rồi file 300 MB.

Đạt khi:
- File nhỏ thành công, file lớn gây OutOfMemoryError.
- Trả lời được: 50 người cùng gửi file 20 MB thì cần bao nhiêu RAM?
```

```java
// Tep1.java
@RestController
@Profile("tep1")
class Tep1 {
    private final Kho kho;
    Tep1(Kho kho) { this.kho = kho; }

    @PostMapping("/tep")
    String tai(@RequestParam("file") MultipartFile file) throws IOException {
        byte[] tatCa = file.getBytes();   // cả file nằm trong RAM
        String khoa = "th1/" + UUID.randomUUID();   // không dùng tên file của khách
        kho.s3.putObject(r -> r.bucket(Kho.XO).key(khoa), RequestBody.fromBytes(tatCa));
        return khoa;
    }
}
```

`RequestBody` ở đây là `software.amazon.awssdk.core.sync.RequestBody`, không phải annotation của Spring.

```powershell
fsutil file createnew nho.mp4 2097152
java -Xmx256m -jar target/lab.jar "--spring.profiles.active=tep,tep1"
# mở cửa sổ khác
curl.exe -F "file=@nho.mp4" http://localhost:8080/tep
curl.exe -F "file=@video.mp4" http://localhost:8080/tep
```

### Kết quả

File 2 MB trả về mã file. File 300 MB trả lỗi 500, log có `OutOfMemoryError: Java heap space`.

50 người cùng gửi file 20 MB là khoảng 1 GB RAM chỉ để giữ file. Lỗi này còn kéo theo những request không liên quan, vì cả server dùng chung bộ nhớ.

## TH2. Đọc tới đâu gửi tới đó

```huong
Dùng stream: đọc một đoạn nhỏ, gửi lên S3, rồi đọc đoạn tiếp. RAM gần như không đổi dù file to.
---
Mọi byte vẫn đi qua server. Khách mạng chậm giữ thread suốt nhiều phút, vài khách là các API khác đứng theo.
```

```de
Công nghệ: Spring Boot, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Server chỉ có 256 MB bộ nhớ nhưng phải nhận được file 300 MB.

Yêu cầu:
1. Sửa API để không đọc cả file vào bộ nhớ.
2. Giới hạn server còn 5 thread xử lý.
3. Cho 5 khách gửi file cùng lúc với tốc độ 1 MB/giây, rồi gọi một API đơn giản /ping.

Đạt khi:
- File 300 MB gửi thành công với -Xmx256m.
- /ping không trả lời được khi 5 khách đang gửi.
- Trả lời được: tăng số thread có giải quyết được tận gốc không?
```

```java
// Tep2.java
@RestController
@Profile("tep2")
class Tep2 {
    private final Kho kho;
    Tep2(Kho kho) { this.kho = kho; }

    @PostMapping("/tep")
    String tai(@RequestParam("file") MultipartFile file) {
        String khoa = "th2/" + UUID.randomUUID();
        // SDK mở lại stream được khi cần gửi lại
        kho.s3.putObject(r -> r.bucket(Kho.XO).key(khoa),
            RequestBody.fromContentProvider(() -> mo(file), file.getSize(), "video/mp4"));
        return khoa;
    }

    private static InputStream mo(MultipartFile file) {
        try { return file.getInputStream(); } catch (IOException e) { throw new UncheckedIOException(e); }
    }

    @GetMapping("/ping")
    String ping() { return "pong"; }
}
```

```powershell
java -Xmx256m -jar target/lab.jar "--spring.profiles.active=tep,tep2" --server.tomcat.threads.max=5
# mở cửa sổ khác: gửi một file bình thường
curl.exe -F "file=@video.mp4" http://localhost:8080/tep
# 5 khách mạng chậm, rồi gọi ping, chờ tối đa 10 giây
1..5 | ForEach-Object { Start-Process curl.exe -ArgumentList '--limit-rate 1M -F "file=@video.mp4" http://localhost:8080/tep' }
Start-Sleep 3
curl.exe -m 10 http://localhost:8080/ping
```

### Kết quả

File 300 MB gửi được, RAM không tăng theo file. Nhưng khi 5 khách chậm đang gửi thì `/ping` hết 10 giây vẫn không trả lời: cả 5 thread đang bận chờ byte từ mạng.

Tăng thread chỉ dời điểm nghẽn. File vẫn đi hai chặng, khách tới server rồi server tới S3, nên tốn gấp đôi băng thông. Tomcat còn ghi file tạm ra ổ đĩa của server, nhiều file lớn cùng lúc có thể làm đầy ổ.

# Nhóm 2: Khách gửi thẳng lên S3

## TH3. Link ký sẵn

```huong
Server chỉ ký một link tạm (presigned URL). Khách dùng link đó gửi file thẳng lên S3, không qua server.
---
Cả file là một lần gửi. Rớt mạng ở 95% là làm lại từ đầu, và một lần gửi chỉ được tối đa 5 GB.
```

```de
Công nghệ: Java, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Server không được chạm vào nội dung file nữa. Kho file phải ở chế độ riêng tư, khách không có khoá bí mật.

Yêu cầu:
1. Server tạo một link cho phép gửi đúng một file, hết hạn sau 10 phút.
2. Viết chương trình đóng vai khách, gửi file 300 MB bằng link đó.
3. Giả lập rớt mạng khi đã gửi 95%, rồi gửi lại.

Đạt khi:
- File lên kho mà không đi qua server.
- In ra tổng số MB phải gửi khi rớt mạng một lần.
- Trả lời được: ai nhặt được link thì làm được gì?
```

```java
// Tep3.java
@Component
@Profile("tep3")
class Tep3 implements CommandLineRunner {
    private final Kho kho;
    Tep3(Kho kho) { this.kho = kho; }

    @Override
    public void run(String... args) throws Exception {
        Path file = Path.of("video.mp4");
        long dai = Files.size(file), rot = dai * 95 / 100;
        String khoa = "th3/" + UUID.randomUUID();

        // Phía server: chỉ ký, không gửi gì cả
        String link = kho.ky.presignPutObject(r -> r.signatureDuration(Duration.ofMinutes(10))
            .putObjectRequest(p -> p.bucket(Kho.XO).key(khoa).contentLength(dai))).url().toString();
        System.out.println(link);

        // Phía khách
        try {
            KhachGui.gui(link, file, 0, dai, rot);
        } catch (IOException e) {
            System.out.println("Lỗi ở " + rot / 1_048_576 + " MB: " + e.getMessage());
        }
        KhachGui.gui(link, file, 0, dai, -1);
        System.out.println("Xong. Tổng đã gửi: " + (rot + dai) / 1_048_576 + " MB cho file " + dai / 1_048_576 + " MB");
    }
}
```

### Kết quả

Phải gửi 585 MB cho file 300 MB. Lần gửi dở không để lại gì trên kho: S3 chỉ nhận trọn file hoặc không nhận.

Ai có link thì dùng được cho tới khi hết hạn, kể cả ghi đè file vừa gửi. Vì vậy để hạn ngắn, tự đặt tên file phía server và không ghi link vào log. S3 chỉ kiểm tra hạn lúc request bắt đầu, nên file đang gửi dở không bị cắt khi link hết hạn.

## TH4. Chia file thành nhiều phần

```huong
Dùng multipart upload: chia file thành các phần 10 MB, gửi song song, phần nào rớt thì chỉ gửi lại phần đó, rồi báo S3 ghép.
---
Mã upload và danh sách phần đã gửi chỉ nằm trong bộ nhớ của khách. Đóng trình duyệt là mất, mở lại phải gửi từ đầu.
```

```de
Công nghệ: Java, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Khách gửi video vài GB bằng mạng không ổn định. Rớt mạng một lần không được bắt gửi lại cả file.

Yêu cầu:
1. Bắt đầu một multipart upload, chia file thành các phần 10 MB.
2. Server ký một link cho mỗi phần, khách gửi 4 phần cùng lúc.
3. Giả lập phần số 7 bị rớt giữa chừng, chỉ gửi lại phần đó.
4. Báo S3 ghép các phần thành một file.

Đạt khi:
- Tổng dữ liệu gửi thừa không quá 10 MB.
- File trên kho đúng bằng kích thước file gốc.
- Trả lời được: file 200 GB có dùng phần 10 MB được không?
```

```java
// Tep4.java
@Component
@Profile("tep4")
class Tep4 implements CommandLineRunner {
    static final long CO_PHAN = 10 * 1_048_576;
    private final Kho kho;
    Tep4(Kho kho) { this.kho = kho; }

    @Override
    public void run(String... args) throws Exception {
        Path file = Path.of("video.mp4");
        long tong = Files.size(file);
        int soPhan = (int) Math.ceilDiv(tong, CO_PHAN);
        String khoa = "th4/" + UUID.randomUUID(), uploadId = kho.batDau(khoa);
        SortedMap<Integer, String> etag = new ConcurrentSkipListMap<>();

        ExecutorService ex = Executors.newFixedThreadPool(4);
        List<Future<?>> viec = new ArrayList<>();
        for (int i = 1; i <= soPhan; i++) {
            int so = i;
            viec.add(ex.submit(() -> {
                long tu = (so - 1) * CO_PHAN, dai = Math.min(CO_PHAN, tong - tu);
                for (int lan = 1; ; lan++) {
                    try {
                        String link = kho.kyPhan(khoa, uploadId, so, dai);
                        etag.put(so, KhachGui.gui(link, file, tu, dai, so == 7 && lan == 1 ? dai / 2 : -1));
                        return null;
                    } catch (IOException e) {
                        System.out.println("Phần " + so + " lỗi lần " + lan + ": " + e.getMessage());
                        if (lan == 3) throw e;
                    }
                }
            }));
        }
        ex.shutdown();
        for (Future<?> v : viec) v.get();   // có phần hỏng hẳn thì dừng, không ghép

        kho.ghep(khoa, uploadId, etag);
        long tren = kho.s3.headObject(r -> r.bucket(Kho.XO).key(khoa)).contentLength();
        System.out.println(soPhan + " phần, trên kho " + tren + " byte, file gốc " + tong + " byte");
    }
}
```

`Math.ceilDiv` cần Java 18. Với Java 17, thay bằng `(tong + CO_PHAN - 1) / CO_PHAN`.

Trên trình duyệt thật, phần gửi viết như sau:

```js
const phan = file.slice(tu, tu + CO_PHAN);
const r = await fetch(link, { method: "PUT", body: phan });
const etag = r.headers.get("ETag");
```

Trình duyệt gọi sang tên miền của S3 nên bucket cần cấu hình CORS. Thiếu dòng `ExposeHeaders` thì gửi thành công nhưng `etag` là `null`, rất hay gặp:

```json
[{ "AllowedOrigins": ["https://app-cua-ban.vn"], "AllowedMethods": ["PUT"],
   "AllowedHeaders": ["*"], "ExposeHeaders": ["ETag"] }]
```

### Kết quả

30 phần. Chỉ phần 7 lỗi một lần và được gửi lại, thừa 5 MB thay vì 285 MB như TH3. Kích thước trên kho bằng file gốc.

Giới hạn của S3: tối đa **10.000 phần**, mỗi phần từ **5 MB đến 5 GB**, riêng phần cuối được nhỏ hơn. Phần 10 MB chỉ đủ cho file khoảng 97 GB, nên file 200 GB phải dùng phần to hơn. TH5 tính cỡ phần theo kích thước file.

## TH5. Đóng trình duyệt rồi tải tiếp

```huong
Lưu phiên upload và từng phần đã xong vào database. Khách quay lại thì hỏi còn thiếu phần nào, chỉ gửi phần đó.
---
Có khách không bao giờ quay lại. Các phần đã gửi nằm trên S3 mãi, không hiện trong danh sách file mà vẫn tính tiền.
```

```de
Công nghệ: Java, PostgreSQL, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Khách gửi được 60% thì máy tắt. Hôm sau mở lại, chọn đúng file đó.

Yêu cầu:
1. Lưu phiên upload vào database: của khách nào, mã upload, kích thước, cỡ phần.
2. Mỗi phần gửi xong thì ghi lại số phần và ETag.
3. Tắt hẳn chương trình sau 18 phần, chạy lại và gửi tiếp.
4. Khách khác không được tiếp tục phiên này.

Đạt khi:
- Lần chạy thứ hai chỉ gửi 12 phần còn lại.
- Dùng mã khách khác thì bị từ chối.
- Trả lời được: một phần đã lên S3 nhưng app chết trước khi ghi database thì sao?
```

```java
// TepDichVu.java
@Service
@Profile("tep")
class TepDichVu {
    record Phien(UUID id, String khoa, String uploadId, long tong, long coPhan, String trangThai) {
        int soPhan() { return (int) ((tong + coPhan - 1) / coPhan); }
        long dai(int so) { return Math.min(coPhan, tong - (so - 1) * coPhan); }
    }
    private final JdbcTemplate db;
    private final Kho kho;
    TepDichVu(JdbcTemplate db, Kho kho) { this.db = db; this.kho = kho; }

    UUID tao(int khach, long tong) {
        UUID id = UUID.randomUUID();
        String khoa = "tep/" + id;
        long coPhan = Math.max(10 * 1_048_576, (tong + 9_999) / 10_000);   // không vượt 10.000 phần
        db.update("INSERT INTO tep(id, khach, khoa, upload_id, kich_thuoc, co_phan) VALUES (?, ?, ?, ?, ?, ?)",
            id, khach, khoa, kho.batDau(khoa), tong, coPhan);
        return id;
    }

    // Luôn tìm theo cả mã khách, để không ai đụng được file của người khác
    Phien tim(UUID id, int khach) {
        return db.query("SELECT * FROM tep WHERE id = ? AND khach = ?", (r, i) -> new Phien(id, r.getString("khoa"),
                r.getString("upload_id"), r.getLong("kich_thuoc"), r.getLong("co_phan"), r.getString("trang_thai")), id, khach)
            .stream().findFirst().orElseThrow(() -> new IllegalArgumentException("404: không có phiên này"));
    }

    SortedMap<Integer, String> daXong(UUID id) {
        SortedMap<Integer, String> m = new TreeMap<>();
        db.query("SELECT so, etag FROM tep_phan WHERE tep_id = ?", r -> { m.put(r.getInt("so"), r.getString("etag")); }, id);
        return m;
    }

    String ky(Phien p, int so) {
        if (so < 1 || so > p.soPhan()) throw new IllegalArgumentException("400: số phần sai");
        if (db.update("UPDATE tep SET luc = now() WHERE id = ? AND trang_thai = 'DANG_TAI'", p.id()) == 0)
            throw new IllegalStateException("409: phiên không còn nhận file");
        return kho.kyPhan(p.khoa(), p.uploadId(), so, p.dai(so));
    }

    void xongPhan(Phien p, int so, String etag) {
        db.update("""
            INSERT INTO tep_phan(tep_id, so, etag) VALUES (?, ?, ?)
            ON CONFLICT (tep_id, so) DO UPDATE SET etag = excluded.etag""", p.id(), so, etag);
    }
}
```

```java
// Tep5.java
@Component
@Profile("tep5")
class Tep5 implements CommandLineRunner {
    private final TepDichVu dv;
    private final Kho kho;
    @Value("${lab.id:}") String id;            // rỗng: tạo phiên mới
    @Value("${lab.khach:7}") int khach;
    @Value("${lab.dung-sau:0}") int dungSau;   // tắt máy sau bao nhiêu phần
    Tep5(TepDichVu dv, Kho kho) { this.dv = dv; this.kho = kho; }

    @Override
    public void run(String... args) throws Exception {
        Path file = Path.of("video.mp4");
        UUID ma = id.isEmpty() ? dv.tao(khach, Files.size(file)) : UUID.fromString(id);
        var p = dv.tim(ma, khach);
        if (p.tong() != Files.size(file)) throw new IllegalArgumentException("Đây không phải file cũ");
        var xong = dv.daXong(ma);
        System.out.println("Phiên " + ma + ": đã có " + xong.size() + "/" + p.soPhan() + " phần");

        int guiLanNay = 0;
        for (int so = 1; so <= p.soPhan(); so++) {
            if (xong.containsKey(so)) continue;
            String etag = KhachGui.gui(dv.ky(p, so), file, (so - 1) * p.coPhan(), p.dai(so), -1);
            dv.xongPhan(p, so, etag);
            if (++guiLanNay == dungSau) { System.out.println("Tắt máy"); Runtime.getRuntime().halt(1); }
        }
        kho.ghep(p.khoa(), p.uploadId(), dv.daXong(ma));
        System.out.println("Lần này gửi " + guiLanNay + " phần, đã ghép xong");
    }
}
```

Gửi lần lượt từng phần cho dễ nhìn. Chép mã phiên ở lần chạy đầu vào hai lần sau:

```powershell
java -jar target/lab.jar "--spring.profiles.active=tep,tep5" --lab.dung-sau=18
java -jar target/lab.jar "--spring.profiles.active=tep,tep5" --lab.id=MA_PHIEN --lab.khach=8
java -jar target/lab.jar "--spring.profiles.active=tep,tep5" --lab.id=MA_PHIEN
```

### Kết quả

Lần 1 dừng ở 18/30 phần. Khách 8 nhận `404`. Lần 3 chỉ gửi 12 phần rồi ghép xong.

App chết sau khi phần đã lên S3 nhưng chưa ghi database thì phần đó được gửi lại. Không sao cả: gửi lại cùng số phần thì bản mới thay bản cũ.

S3 có API ListParts để hỏi phần nào đã lên, nhưng tài liệu AWS khuyên chỉ dùng để đối chiếu, còn lúc ghép thì dùng danh sách ETag do mình tự lưu. Link được ký ngay trước khi gửi từng phần, nên không lo link hết hạn khi file quá lớn.

Kiểm tra kích thước chưa đủ để biết khách chọn đúng file cũ. Muốn chắc thì so thêm mã băm của phần đầu file.

# Nhóm 3: Vận hành

## TH6. Dọn phần tải dở

```huong
Job định kỳ tìm phiên lâu không hoạt động, huỷ trên S3 rồi mới coi là xong. Đặt thêm lifecycle rule của S3 làm lưới an toàn.
---
Server vẫn tin lời khách: khách nói đây là video thì lưu là video, khách nói gửi xong thì ghép, dù nội dung có thể là thứ khác.
```

```de
Công nghệ: Spring Boot, PostgreSQL, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Hoá đơn S3 tăng dần dù số file không tăng. Danh sách file không thấy gì lạ.

Yêu cầu:
1. Tạo một phiên gửi 3 phần rồi bỏ dở. Cho thấy danh sách file rỗng nhưng các phần vẫn còn.
2. Viết job huỷ các phiên quá hạn trên S3.
3. Job phải an toàn khi khách quay lại đúng lúc đang dọn, và khi gọi S3 bị lỗi.

Đạt khi:
- Sau khi dọn, hỏi các phần của phiên đó thì S3 báo không tồn tại.
- Khách quay lại phiên đã dọn thì nhận lỗi rõ ràng.
- S3 lỗi lúc huỷ thì lần chạy sau tự làm lại.
```

```java
// Tep6.java
@Component
@Profile("tep6")
class Tep6 implements CommandLineRunner {
    private final JdbcTemplate db;
    private final TepDichVu dv;
    private final Kho kho;
    Tep6(JdbcTemplate db, TepDichVu dv, Kho kho) { this.db = db; this.dv = dv; this.kho = kho; }

    void don() {
        // 1. Đánh dấu trước, từ lúc này không ký thêm link nào cho phiên đó
        db.update("""
            UPDATE tep SET trang_thai = 'HUY'
            WHERE trang_thai = 'DANG_TAI' AND luc < now() - interval '2 seconds'""");   // thực tế: vài ngày
        // 2. Huỷ trên S3. Lỗi thì upload_id còn đó, lần sau làm lại
        db.queryForList("SELECT id, khoa, upload_id FROM tep WHERE trang_thai = 'HUY' AND upload_id IS NOT NULL").forEach(t -> {
            try {
                kho.s3.abortMultipartUpload(r -> r.bucket(Kho.XO).key((String) t.get("khoa")).uploadId((String) t.get("upload_id")));
            } catch (NoSuchUploadException e) {
                // đã huỷ ở lần trước, hoặc đã ghép xong
            } catch (SdkException e) {
                System.out.println("Chưa huỷ được, để lần sau: " + e.getMessage());
                return;
            }
            db.update("UPDATE tep SET upload_id = NULL WHERE id = ?", t.get("id"));
        });
    }

    String cacPhan(String khoa, String uploadId) {
        try {
            return kho.s3.listParts(r -> r.bucket(Kho.XO).key(khoa).uploadId(uploadId)).parts().size() + " phần";
        } catch (NoSuchUploadException e) {
            return "không tồn tại";
        }
    }

    @Override
    public void run(String... args) throws Exception {
        Path file = Path.of("video.mp4");
        UUID ma = dv.tao(7, Files.size(file));
        var p = dv.tim(ma, 7);
        for (int so = 1; so <= 3; so++)
            dv.xongPhan(p, so, KhachGui.gui(dv.ky(p, so), file, (so - 1) * p.coPhan(), p.dai(so), -1));

        System.out.println("Danh sách file: " + kho.s3.listObjectsV2(r -> r.bucket(Kho.XO).prefix(p.khoa())).keyCount()
            + ", phần đang giữ: " + cacPhan(p.khoa(), p.uploadId()));
        NhatKy.ngu(3000);
        don();
        System.out.println("Sau khi dọn: " + cacPhan(p.khoa(), p.uploadId()));
        try { dv.ky(p, 4); } catch (IllegalStateException e) { System.out.println("Khách quay lại: " + e.getMessage()); }
    }
}
```

Trên AWS thật, luôn đặt thêm luật này cho bucket. Nó dọn cả những phiên mà database của bạn không biết, ví dụ app chết ngay sau khi tạo upload mà chưa kịp lưu:

```json
{ "Rules": [{ "ID": "don-phan-tai-do", "Status": "Enabled", "Filter": { "Prefix": "" },
  "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 } }] }
```

### Kết quả

Trước khi dọn: `Danh sách file: 0, phần đang giữ: 3 phần`, tức 30 MB đang tính tiền mà không nhìn thấy. Sau khi dọn: `không tồn tại`, và khách quay lại nhận `409`.

Phần đang gửi dở đúng lúc huỷ vẫn có thể lên thành công, nên AWS khuyên huỷ khi mọi phần đã dừng. Để hạn vài ngày, dài hơn hẳn hạn 10 phút của link, thì gần như không gặp. Job này chạy trên nhiều instance thì xem lại bài Job chạy trên nhiều instance.

## TH7. Kiểm tra file trước khi dùng

```huong
Ghép xong chưa cho dùng ngay. Server tự hỏi S3 kích thước thật, đọc vài byte đầu để biết loại file, đúng mới chuyển sang SAN_SANG.
---
Vài byte đầu không phát hiện được virus hay video hỏng ở giữa. Hướng tiếp: S3 báo có file mới qua hàng đợi, worker quét virus và xử lý video ở nền. Message có thể đến hai lần, xem bài Kafka xử lý trùng.
```

```de
Công nghệ: Java, PostgreSQL, AWS SDK for Java v2, MinIO (thay cho S3).

Bối cảnh: Có khách đổi đuôi một file khác thành .mp4 rồi gửi lên. Có khách bấm Hoàn tất hai lần vì mạng chậm.

Yêu cầu:
1. Khi khách báo xong: kiểm tra đủ số phần, ghép, so kích thước thật với kích thước đã khai.
2. Đọc 12 byte đầu trên S3 để kiểm tra có phải MP4 không, không tải cả file về.
3. Sai thì xoá file và ghi trạng thái từ chối.
4. Gọi hoàn tất nhiều lần phải ra cùng một kết quả.

Đạt khi:
- File toàn số 0 đặt tên video.mp4 bị từ chối.
- Một video thật được chấp nhận, gọi lần hai vẫn trả SAN_SANG.
- Chạy tiếp được nếu app chết sau khi ghép, trước khi ghi database.
```

```java
// Tep7.java
@Component
@Profile("tep7")
class Tep7 implements CommandLineRunner {
    private final JdbcTemplate db;
    private final TepDichVu dv;
    private final Kho kho;
    @Value("${lab.file:video.mp4}") String tenFile;
    Tep7(JdbcTemplate db, TepDichVu dv, Kho kho) { this.db = db; this.dv = dv; this.kho = kho; }

    String hoanTat(UUID id, int khach) {
        var p = dv.tim(id, khach);
        if (!p.trangThai().equals("DANG_TAI")) return p.trangThai();   // gọi lại: trả kết quả cũ
        var etag = dv.daXong(id);
        if (etag.size() != p.soPhan()) throw new IllegalStateException("409: mới có " + etag.size() + "/" + p.soPhan() + " phần");
        try {
            kho.ghep(p.khoa(), p.uploadId(), etag);
        } catch (NoSuchUploadException e) {
            // lần trước đã ghép xong nhưng chưa kịp ghi database: đi tiếp xuống bước kiểm tra
        }
        long that = kho.s3.headObject(r -> r.bucket(Kho.XO).key(p.khoa())).contentLength();
        String moi = that == p.tong() && laMp4(p.khoa()) ? "SAN_SANG" : "TU_CHOI";
        int doi = db.update("UPDATE tep SET trang_thai = ?, upload_id = NULL WHERE id = ? AND trang_thai = 'DANG_TAI'", moi, id);
        String cuoi = doi == 1 ? moi : dv.tim(id, khach).trangThai();   // job dọn hoặc lần gọi khác đã đổi trước
        if (!cuoi.equals("SAN_SANG")) kho.s3.deleteObject(r -> r.bucket(Kho.XO).key(p.khoa()));
        return cuoi;
    }

    // File MP4 có chữ "ftyp" ở byte thứ 5 đến 8
    boolean laMp4(String khoa) {
        byte[] dau = kho.s3.getObjectAsBytes(r -> r.bucket(Kho.XO).key(khoa).range("bytes=0-11")).asByteArray();
        return dau.length >= 8 && new String(dau, 4, 4, StandardCharsets.US_ASCII).equals("ftyp");
    }

    @Override
    public void run(String... args) throws Exception {
        Path file = Path.of(tenFile);
        UUID ma = dv.tao(7, Files.size(file));
        var p = dv.tim(ma, 7);
        for (int so = 1; so <= p.soPhan(); so++)
            dv.xongPhan(p, so, KhachGui.gui(dv.ky(p, so), file, (so - 1) * p.coPhan(), p.dai(so), -1));
        System.out.println("Lần 1: " + hoanTat(ma, 7));
        System.out.println("Lần 2: " + hoanTat(ma, 7));
    }
}
```

Chạy với file toàn số 0, rồi với một video quay bằng điện thoại:

```powershell
java -jar target/lab.jar "--spring.profiles.active=tep,tep7"
java -jar target/lab.jar "--spring.profiles.active=tep,tep7" "--lab.file=C:\duong-dan\video-that.mp4"
```

### Kết quả

`video.mp4` tạo ở phần Chuẩn bị toàn số 0 nên bị `TU_CHOI` cả hai lần. Video thật ra `SAN_SANG` cả hai lần.

Kích thước từng phần cũng đã bị khoá từ trước: `contentLength` nằm trong chữ ký của link, khách khai 10 MB mà gửi 1 GB thì S3 từ chối. Khi cho tải về, kiểm tra quyền rồi mới ký link tải, và chỉ ký cho file `SAN_SANG`.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Em không cho file đi qua server vì tốn RAM, băng thông và giữ thread. Server tạo phiên multipart, ký link ngắn hạn cho từng phần, khách gửi song song thẳng lên S3, rớt phần nào gửi lại phần đó. Phiên và ETag từng phần lưu trong database nên tắt máy vẫn tải tiếp được. Phần tải dở thì có job huỷ cùng lifecycle rule dọn. Ghép xong em kiểm tra kích thước và loại file, đúng mới cho dùng, còn quét virus thì worker làm ở nền."

## Câu hỏi hay bị hỏi thêm

- **Khi nào cần multipart?** AWS khuyên dùng từ khoảng 100 MB. Bắt buộc khi file quá 5 GB.
- **Chọn cỡ phần thế nào?** Phần nhỏ thì gửi lại rẻ nhưng nhiều request, và không được quá 10.000 phần. Phần to thì ngược lại.
- **Vì sao không so ETag với MD5 của file?** ETag của file ghép từ nhiều phần không phải MD5 của cả file. Cần so nội dung thì dùng checksum riêng của S3.

**Nguồn:** [AWS: Giới hạn multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html), [AWS: Multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html), [AWS: Upload objects](https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html), [AWS: Presigned URL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html), [AWS: Dọn phần tải dở bằng lifecycle](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html). Các trường hợp và code là bài tự soạn.
