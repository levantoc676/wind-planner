---
ten: Bấm nút hai lần, tạo hai đơn
nhom: Backend Java
thuTu: 3
mo: Mạng chậm, khách bấm Đặt hàng liên tục hoặc app tự gửi lại. Làm sao để chỉ có một đơn.
---

## Chuẩn bị

Dùng lại project và database của bài [Job chạy trên nhiều instance](#/lab/job-nhieu-instance), phần Chuẩn bị. Tạo thêm bảng:

```sql
CREATE TABLE don_dat (id BIGSERIAL PRIMARY KEY, khoa TEXT, khach INT NOT NULL, tien INT NOT NULL);
CREATE TABLE khoa_idem (
  khoa TEXT PRIMARY KEY, noi_dung TEXT NOT NULL, don_id BIGINT,
  luc TIMESTAMPTZ NOT NULL DEFAULT now());
```

`khoa` là **Idempotency-Key**: phía gọi tạo một mã cho mỗi lần đặt hàng, gửi lại thì dùng đúng mã cũ. Chương trình thử gửi 10 request giống hệt nhau cùng lúc:

```java
// CachDat.java
interface CachDat {
    String dat(String khoa, int khach, int tien);
}
```

```java
// DatThu.java
@Component
@Profile("dat")
class DatThu implements CommandLineRunner {
    private final JdbcTemplate db;
    private final CachDat cach;
    DatThu(JdbcTemplate db, CachDat cach) { this.db = db; this.cach = cach; }

    @Override
    public void run(String... args) throws Exception {
        db.update("DELETE FROM don_dat");
        db.update("DELETE FROM khoa_idem");
        ExecutorService ex = Executors.newFixedThreadPool(10);
        for (int i = 0; i < 10; i++) ex.submit(() -> goi("dat-001", 500));
        ex.shutdown();
        ex.awaitTermination(1, TimeUnit.MINUTES);
        System.out.println("--- Gửi lại cùng khoá nhưng đổi số tiền");
        goi("dat-001", 900);
        System.out.println("Số đơn trong DB: " + db.queryForObject("SELECT count(*) FROM don_dat", Integer.class));
    }

    private void goi(String khoa, int tien) {
        try {
            System.out.println(cach.dat(khoa, 7, tien));
        } catch (Exception e) {
            System.out.println("LỖI " + e.getMessage());
        }
    }
}
```

```powershell
java -jar target/lab.jar "--spring.profiles.active=dat,dat1"
```

## TH1. Không chặn gì

```java
// Dat1.java
@Component
@Profile("dat1")
class Dat1 implements CachDat {
    private final JdbcTemplate db;
    Dat1(JdbcTemplate db) { this.db = db; }

    @Override
    public String dat(String khoa, int khach, int tien) {
        long id = db.queryForObject(
            "INSERT INTO don_dat(khoa, khach, tien) VALUES (?, ?, ?) RETURNING id", Long.class, khoa, khach, tien);
        return "Đơn " + id;
    }
}
```

Nhiều người chặn bằng cách làm mờ nút sau khi bấm. Vì sao chưa đủ?

### Kết quả

11 đơn cho một lần mua. Làm mờ nút chỉ chặn được khách bấm nhanh trên một màn hình, không chặn được app tự gửi lại khi mất mạng, khách mở hai tab, hay gateway tự retry.

## TH2. Kiểm tra trước rồi mới thêm

```java
// Dat2.java
@Component
@Profile("dat2")
class Dat2 implements CachDat {
    private final JdbcTemplate db;
    Dat2(JdbcTemplate db) { this.db = db; }

    @Override
    public String dat(String khoa, int khach, int tien) {
        List<Long> cu = db.queryForList("SELECT id FROM don_dat WHERE khoa = ? ORDER BY id", Long.class, khoa);
        if (!cu.isEmpty()) return "Đơn " + cu.get(0) + " (đã có)";
        NhatKy.ngu(50);   // giả lập kiểm tra khách, giá...
        long id = db.queryForObject(
            "INSERT INTO don_dat(khoa, khach, tien) VALUES (?, ?, ?) RETURNING id", Long.class, khoa, khach, tien);
        return "Đơn " + id;
    }
}
```

### Kết quả

Vẫn ra 10 đơn. Cả 10 request cùng kiểm tra lúc chưa có đơn nào, nên cùng thấy "chưa có".

Cách này nguy hiểm vì test tay, bấm từng lần một, thì luôn đúng. Chỉ lỗi khi hai request đến sát nhau.

## TH3. Để database chặn bằng khoá chính

Giành khoá trước, ai thêm được dòng thì người đó tạo đơn.

```java
// Dat3.java
@Component
@Profile("dat3")
class Dat3 implements CachDat {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    Dat3(JdbcTemplate db, PlatformTransactionManager tm) { this.db = db; this.tx = new TransactionTemplate(tm); }

    @Override
    public String dat(String khoa, int khach, int tien) {
        return tx.execute(t -> {
            int them = db.update(
                "INSERT INTO khoa_idem(khoa, noi_dung) VALUES (?, ?) ON CONFLICT (khoa) DO NOTHING",
                khoa, khach + "|" + tien);
            if (them == 0) {
                Long cu = db.queryForObject("SELECT don_id FROM khoa_idem WHERE khoa = ?", Long.class, khoa);
                return "Đơn " + cu + " (đã có)";
            }
            NhatKy.ngu(50);
            long id = db.queryForObject(
                "INSERT INTO don_dat(khoa, khach, tien) VALUES (?, ?, ?) RETURNING id", Long.class, khoa, khach, tien);
            db.update("UPDATE khoa_idem SET don_id = ? WHERE khoa = ?", id, khoa);
            return "Đơn " + id;
        });
    }
}
```

Để ý câu trả lời của 9 request thua, và dòng cuối khi đổi số tiền.

### Kết quả

Đúng 1 đơn, và cả 10 request đều nhận **cùng một mã đơn**. Request đến sau không báo lỗi mà chờ người đầu commit rồi trả lại kết quả cũ, nên khách không thấy gì bất thường.

Còn một lỗ hổng: request đổi tiền thành 900 vẫn được trả "đã có", khách tưởng đơn 900 đã đặt xong. Đó là TH4.

## TH4. Cùng khoá nhưng khác nội dung

Thường do phía gọi dùng lại khoá cũ cho một đơn mới. Sửa nhánh `them == 0`:

```java
// Dat4.java
@Component
@Profile("dat4")
class Dat4 implements CachDat {
    private final JdbcTemplate db;
    private final TransactionTemplate tx;
    Dat4(JdbcTemplate db, PlatformTransactionManager tm) { this.db = db; this.tx = new TransactionTemplate(tm); }

    @Override
    public String dat(String khoa, int khach, int tien) {
        String noiDung = khach + "|" + tien;   // thực tế: băm SHA-256 toàn bộ body
        return tx.execute(t -> {
            int them = db.update(
                "INSERT INTO khoa_idem(khoa, noi_dung) VALUES (?, ?) ON CONFLICT (khoa) DO NOTHING", khoa, noiDung);
            if (them == 0) {
                Map<String, Object> cu = db.queryForMap("SELECT noi_dung, don_id FROM khoa_idem WHERE khoa = ?", khoa);
                if (!noiDung.equals(cu.get("noi_dung")))
                    throw new IllegalArgumentException("422: khoá này đã dùng cho nội dung khác");
                return "Đơn " + cu.get("don_id") + " (đã có)";
            }
            long id = db.queryForObject(
                "INSERT INTO don_dat(khoa, khach, tien) VALUES (?, ?, ?) RETURNING id", Long.class, khoa, khach, tien);
            db.update("UPDATE khoa_idem SET don_id = ? WHERE khoa = ?", id, khoa);
            return "Đơn " + id;
        });
    }
}
```

### Kết quả

10 request giống nhau vẫn ra 1 đơn. Request 900 nhận lỗi 422 rõ ràng thay vì bị trả nhầm đơn cũ.

## TH5. Request đầu chết giữa chừng

Khi phải gọi API thanh toán, không nên giữ transaction mở, nên phải commit khoá trước rồi mới gọi. Vậy nếu app chết sau khi commit khoá thì sao?

```java
// Dat5.java
@Component
@Profile("dat5")
class Dat5 implements CommandLineRunner {
    private final JdbcTemplate db;
    private final boolean gianhLai;
    Dat5(JdbcTemplate db, @Value("${lab.gianh-lai:false}") boolean gianhLai) { this.db = db; this.gianhLai = gianhLai; }

    String dat(String khoa, boolean chet) {
        int them = db.update(
            "INSERT INTO khoa_idem(khoa, noi_dung) VALUES (?, '') ON CONFLICT (khoa) DO NOTHING", khoa);
        if (them == 0 && gianhLai) them = db.update("""
            UPDATE khoa_idem SET luc = now()
            WHERE khoa = ? AND don_id IS NULL AND luc < now() - interval '5 seconds'""", khoa);
        if (them == 0) {
            Long cu = db.queryForObject("SELECT don_id FROM khoa_idem WHERE khoa = ?", Long.class, khoa);
            return cu == null ? "409: đang xử lý, thử lại sau" : "Đơn " + cu + " (đã có)";
        }
        if (chet) throw new IllegalStateException("App chết ở đây");
        // gọi API thanh toán, gửi kèm chính khoá này
        long id = db.queryForObject(
            "INSERT INTO don_dat(khoa, khach, tien) VALUES (?, 7, 500) RETURNING id", Long.class, khoa);
        db.update("UPDATE khoa_idem SET don_id = ? WHERE khoa = ?", id, khoa);
        return "Đơn " + id;
    }

    @Override
    public void run(String... args) {
        db.update("DELETE FROM don_dat");
        db.update("DELETE FROM khoa_idem");
        try { dat("dat-001", true); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
        for (int giay = 0; giay <= 8; giay += 2) {
            System.out.println("Sau " + giay + " giây: " + dat("dat-001", false));
            NhatKy.ngu(2000);
        }
    }
}
```

Chạy với một profile `--spring.profiles.active=dat5`, rồi thêm `--lab.gianh-lai=true`.

### Kết quả

Không giành lại: khách nhận 409 mãi mãi, đơn bị kẹt. Có giành lại: vài giây đầu là 409, quá 5 giây thì request sau được làm tiếp, rồi các lần sau trả lại đơn đó.

Thời hạn phải dài hơn thời gian xử lý lâu nhất, giống `lockAtMostFor`. Và vì không biết app chết **trước hay sau** khi trừ tiền, lần gọi API thanh toán lại phải gửi đúng khoá cũ, như TH7 của bài Job chạy trên nhiều instance.

# Trả lời phỏng vấn

## Câu trả lời gọn

"Phía gọi gửi Idempotency-Key cho mỗi lần đặt. Em lưu khoá với ràng buộc unique để database chặn khi hai request đến cùng lúc, chứ không kiểm tra bằng `SELECT` trước. Trùng khoá thì trả lại kết quả cũ, khác nội dung thì trả 422, đang xử lý thì 409. Khoá có thời hạn để không kẹt khi app chết, và API thanh toán phía sau cũng nhận cùng khoá."

**Nguồn:** [PostgreSQL: INSERT, mục ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html), [PostgreSQL: Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html). Các trường hợp và code là bài tự soạn.
