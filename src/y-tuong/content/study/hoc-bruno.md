## Bruno là gì

**Bruno** là API client mã nguồn mở, có thể thay thế Postman. Điểm khác biệt:

- **Offline, không cần tài khoản.** Không đồng bộ lên cloud của ai cả.
- **Collection lưu thành file text trong một thư mục trên máy.** Bỏ thư mục đó vào repo rồi **commit bằng Git chung với code**. Cả team review được qua Pull Request.
- Có **CLI** (`bru`) để chạy test API trong CI/CD.

Phiên bản hiện tại là **v4** (tháng 7/2026). Từ v4, **YAML (chuẩn OpenCollection) là định dạng mặc định**, còn định dạng `.bru` cũ đã *deprecated* nhưng vẫn mở được.

---

```luong
= Từ lúc bấm thử đến lúc tự kiểm tra
🖱️ | Bấm gửi | Thử một request trong app Bruno
📄 | Lưu thành file | Nằm ngay trong repo
🧪 | Thêm test | "phải trả về 200"
🌿 | Commit | Cả team dùng chung
🤖 | CI chạy `bru run` | Sai là báo đỏ
```

```sosanh
Gõ tay mỗi lần | Dùng Bruno
Đăng nhập, chép token, dán vào | Script tự lấy token
Mỗi người giữ một bộ request | Lấy từ Git là có đủ
Nhìn mắt xem đúng chưa | Test tự báo đúng sai
```

## Phần 1 – Setup

### Cài app desktop

| Hệ điều hành | Lệnh |
|---|---|
| Windows (winget) | `winget install Bruno.Bruno` |
| Windows (Scoop) | `scoop bucket add extras` rồi `scoop install bruno` |
| macOS | `brew install bruno` |
| Linux | `sudo snap install bruno` hoặc `flatpak install flathub com.usebruno.Bruno` |

Hoặc tải bộ cài từ [usebruno.com/downloads](https://www.usebruno.com/downloads).

### Cài CLI (để chạy test bằng dòng lệnh / CI)

Cần **Node.js** trước (`winget install OpenJS.NodeJS.LTS`), sau đó:

```bash
npm install -g @usebruno/cli
bru --version
```

### Chuẩn bị chỗ để collection

Nên đặt collection **ngay trong repo project**, ví dụ:

```
my-project/
├── src/
├── load-tests/        ← script k6
└── api-tests/         ← collection Bruno
```

---

## Phần 2 – Cách dùng

### 1. Tạo collection và request đầu tiên

1. Mở Bruno → **Create Collection** → đặt tên, chọn **Location** là thư mục `api-tests/`, định dạng **YAML**.
2. Chuột phải collection → **New Folder** để chia theo module, vd. `Auth`, `Tickets`, `Bookings`.
3. Chuột phải folder → **New Request** → chọn method (GET/POST…), nhập URL.
4. POST thì vào tab **Body → JSON**, nhập dữ liệu. Header để ở tab **Headers**.
5. Nhấn `Ctrl + Enter` để gửi request.

Mỗi request là **một file** trong thư mục, mở được bằng editor bất kỳ.

```manhinh
= Bruno trông như thế này
# api-tests
- Auth / Login | POST
- Tickets / Danh sách vé | GET
- Bookings / Đặt vé | POST
# {{baseUrl}}/api/tickets
- Trạng thái | 200 OK
- Thời gian | 84 ms
[x] trả về 200 | đạt
[x] trả về danh sách vé | đạt
> [Send]
```

### 2. Environment và biến

1. Góc trên bên phải → **Environments → Configure → Create**: tạo `local`, `dev`.
2. Thêm biến `baseUrl`:
   - `local` = `http://localhost:8080`
   - `dev` = `https://dev.example.com`
3. Trong URL, dùng `{{baseUrl}}/api/tickets`. Đổi môi trường là gọi sang server khác, không phải sửa request.
4. Biến **bí mật** (mật khẩu, API key): tick **Secret** để giá trị **không bị ghi vào file trong Git**. Cách khác là để trong file `.env` ở thư mục gốc collection (nhớ cho vào `.gitignore`), rồi dùng `{{process.env.TEN_BIEN}}`.

### 3. Tự động lấy token sau khi đăng nhập

Ở request **Login**, tab **Script → Post Response**:

```javascript
bru.setVar("token", res.body.accessToken);
```

Rồi ở **Collection Settings → Auth**, chọn **Bearer Token** với giá trị `{{token}}`. Từ giờ, mọi request trong collection tự gắn token.

> Ở v4, `bru.setEnvVar()` **ghi thẳng vào file environment trên đĩa**. Token và dữ liệu tạm nên dùng `bru.setVar()` (chỉ giữ trong bộ nhớ) để không lỡ commit lên Git.

```luong
= Token đi qua các request
🔐 | Login | Server trả `accessToken`
📥 | `bru.setVar` | Giữ trong bộ nhớ
🎫 | `{{token}}` | Tự gắn vào request sau
```

### 4. Viết test cho API

Tab **Tests** của request:

```javascript
test("trả về 200", function () {
  expect(res.status).to.equal(200);
});

test("trả về danh sách vé", function () {
  expect(res.body).to.be.an("array");
  expect(res.body.length).to.be.greaterThan(0);
});
```

Kiểm tra đơn giản thì dùng tab **Assert**, không cần code: `res.status` · `eq` · `200`.

Muốn chạy cả collection hoặc một folder: chuột phải → **Run** (Collection Runner).

### 5. Import API có sẵn

- **Từ Postman:** *Import Collection → Postman*, chọn file export của Postman.
- **Từ OpenAPI / Swagger.** Spring Boot dùng `springdoc` có sẵn `/v3/api-docs`:

```bash
bru import openapi --source http://localhost:8080/v3/api-docs --output ./api-tests --collection-name "My API"
```

Lệnh trên tạo collection đủ mọi endpoint, chỉ việc thêm biến và test.

### 6. Chạy bằng CLI / CI

```bash
cd api-tests
bru run --env local                         # chạy cả collection
bru run Tickets --env local                 # chỉ chạy folder Tickets
bru run --env dev --reporter-html report.html --reporter-junit report.xml
```

Chỉ cần một test fail là `bru` trả **exit code khác 0**, nên đưa vào GitHub Actions hay Jenkins là pipeline tự báo đỏ.

---

## Bruno + k6 dùng chung thế nào

| | Bruno | k6 |
|---|---|---|
| Trả lời câu hỏi | API có **đúng** không? | API có **chịu tải** không? |
| Số người dùng | 1 | Hàng trăm – hàng nghìn (ảo) |
| Khi nào chạy | Mỗi lần push code | Trước khi release, trước đợt cao điểm |

Quy trình gợi ý: **Bruno** kiểm tra API chạy đúng → **k6** bắn tải vào chính các API đó.

## Lộ trình tự học

- [ ] Cài Bruno + CLI
- [ ] Tạo collection trong repo, chia folder theo module
- [ ] Dùng environment `local` / `dev` và biến secret
- [ ] Script lấy token tự động sau khi login
- [ ] Viết test và assert cho các API chính
- [ ] Import từ OpenAPI của project Spring Boot
- [ ] Chạy `bru run` trong GitHub Actions, xuất JUnit report

Tài liệu chính thức: [docs.usebruno.com](https://docs.usebruno.com)
