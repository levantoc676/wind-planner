## k6 là gì

**Grafana k6** là công cụ **load test** (kiểm thử chịu tải) mã nguồn mở. Kịch bản viết bằng **JavaScript**, nhưng k6 chạy bằng một file thực thi viết bằng Go nên rất nhẹ: một máy giả lập được hàng nghìn người dùng ảo (VU). Bản hiện tại là **v2.x**. Bản v2.0 ra tháng 5/2026, chủ yếu dọn các lệnh cũ, còn cú pháp script cơ bản không đổi.

Dùng để trả lời các câu hỏi như: *API chịu được bao nhiêu request/giây? Khi 500 người cùng đặt vé thì thời gian phản hồi p95 là bao nhiêu? Hệ thống sập ở ngưỡng nào?*

---

```luong
= k6 làm gì
📝 | Script | "Một người dùng làm gì"
👥 | Nhân lên | 10, 100, 1.000 người ảo
🎯 | Bắn vào API | Của chính bạn
📊 | Đo | Nhanh chậm, lỗi bao nhiêu
```

## Phần 1 – Setup

### Cài đặt

| Hệ điều hành | Lệnh |
|---|---|
| Windows (winget) | `winget install k6 --source winget` |
| Windows (Chocolatey) | `choco install k6` |
| macOS | `brew install k6` |
| Docker | `docker pull grafana/k6` |

Kiểm tra cài đặt:

```bash
k6 version
```

Cập nhật sau này: `winget upgrade k6` (hoặc `brew upgrade k6`).

### Tuỳ chọn

- **k6 Studio** – app desktop: thao tác trên trình duyệt, nó **ghi lại** thành script k6. Cài bằng `winget install -e --id GrafanaLabs.k6Studio`.
- Trong VS Code: thêm `/// <reference types="k6" />` ở đầu file, hoặc cài gói `@types/k6` để có gợi ý code.

### Tạo thư mục làm việc

```bash
mkdir load-tests && cd load-tests
k6 new script.js      # tạo file script mẫu
```

Nên để thư mục `load-tests/` ngay trong repo của project, commit cùng code.

---

## Phần 2 – Cách dùng

### 1. Script đầu tiên

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,            // 10 người dùng ảo chạy song song
  duration: '30s',    // trong 30 giây
  thresholds: {
    http_req_duration: ['p(95)<500'],   // 95% request phải < 500ms
    http_req_failed: ['rate<0.01'],     // lỗi < 1%
  },
};

export default function () {
  const res = http.get('https://quickpizza.grafana.com');
  check(res, { 'status là 200': (r) => r.status === 200 });
  sleep(1);           // nghỉ 1s giữa các lần, giống người dùng thật
}
```

Chạy:

```bash
k6 run script.js
```

`quickpizza.grafana.com` là trang demo Grafana dựng sẵn để tập load test. **Đừng load test website của người khác.**

### 2. Đọc kết quả

| Chỉ số | Ý nghĩa |
|---|---|
| `http_req_duration` | Thời gian phản hồi. Xem **p(95)** quan trọng hơn trung bình |
| `http_req_failed` | Tỷ lệ request lỗi |
| `http_reqs` | Tổng số request và số request/giây (throughput) |
| `checks` | Tỷ lệ `check()` đạt |
| `vus` | Số người dùng ảo đang chạy |

- Nếu một **threshold** không đạt, k6 kết thúc với **exit code khác 0**, nên pipeline CI/CD tự báo đỏ.
- Bản tóm tắt mặc định ở dạng gọn. Muốn xem đầy đủ thì chạy `k6 run --summary-mode=full script.js`.

```manhinh
= Đọc p95 thế nào: 100 request xếp từ nhanh đến chậm
~ Nhanh nhất | 8 | 40 ms
~ Trung bình | 24 | 120 ms
~ p95: 95 request nhanh hơn mức này | 60 | 300 ms
~ 1 request chậm nhất | 100 | 2.400 ms
! Trung bình 120 ms nghe rất ổn, nhưng cứ 20 người thì có 1 người chờ trên 300 ms
```

### 3. Các kiểu test – dùng `stages`

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // tăng dần lên 50 VU
    { duration: '3m', target: 50 },   // giữ 50 VU
    { duration: '1m', target: 0 },    // giảm về 0
  ],
};
```

| Kiểu | Mục đích | Gợi ý cấu hình |
|---|---|---|
| **Smoke** | Script có chạy đúng không | 1–2 VU, 30s |
| **Load** | Tải bình thường / giờ cao điểm | Tăng lên mức dự kiến, giữ 5–10 phút |
| **Stress** | Tìm ngưỡng chịu đựng | Tăng dần vượt mức dự kiến |
| **Spike** | Tải tăng đột ngột (mở bán vé Tết!) | Từ 0 lên rất cao trong vài giây |
| **Soak** | Chạy lâu có rò bộ nhớ không | Tải vừa, giữ vài giờ |

```lotrinh
= Nên chạy theo thứ tự này
Smoke | 1–2 người | Script đúng chưa
Load | Mức hằng ngày | Có đạt ngưỡng không
Stress | Tăng dần tới khi gãy | Gãy ở đâu, gãy thế nào
Spike | Vọt lên trong vài giây | Lúc mở bán vé Tết
Soak | Giữ vài giờ | Có rò bộ nhớ không
```

### 4. Test API thật: đăng nhập, gửi JSON, dùng token

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://localhost:8080';

// setup() chạy 1 lần trước khi test
export function setup() {
  const res = http.post(`${BASE}/api/auth/login`,
    JSON.stringify({ username: 'test', password: 'test' }),
    { headers: { 'Content-Type': 'application/json' } });
  return { token: res.json('accessToken') };
}

export default function (data) {
  const params = { headers: { Authorization: `Bearer ${data.token}`, 'Content-Type': 'application/json' } };

  const list = http.get(`${BASE}/api/tickets`, params);
  check(list, { 'lấy danh sách OK': (r) => r.status === 200 });

  const book = http.post(`${BASE}/api/bookings`, JSON.stringify({ ticketId: 1 }), params);
  check(book, { 'đặt vé OK': (r) => r.status === 201 });

  sleep(1);
}
```

Truyền biến môi trường khi chạy:

```bash
k6 run -e BASE_URL=http://localhost:8080 script.js
```

### 5. Xem kết quả trực quan

**Web dashboard có sẵn.** Mở `http://localhost:5665` trong khi test đang chạy:

```powershell
# PowerShell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="report.html"; k6 run script.js
```

```bash
# macOS / Linux / Git Bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=report.html k6 run script.js
```

Biến `K6_WEB_DASHBOARD_EXPORT` xuất thêm file **report.html** để lưu lại hoặc gửi cho người khác.

**Chạy bằng Docker** (không cần cài k6):

```bash
docker run --rm -i grafana/k6 run - <script.js
```

**Nâng cao:** đẩy số liệu sang **Prometheus / InfluxDB**, rồi xem trên **Grafana** cùng với số liệu của server (CPU, RAM, JVM). Cách này cho thấy rõ lúc tải tăng thì server nghẽn ở đâu.

---

## Lộ trình tự học

- [ ] Cài k6, chạy script mẫu với `quickpizza.grafana.com`
- [ ] Hiểu các chỉ số: p95, throughput, error rate
- [ ] Viết `thresholds` và `checks`
- [ ] Viết đủ 5 kiểu test: smoke, load, stress, spike, soak
- [ ] Test API của project mình: đăng nhập, dùng token, POST JSON
- [ ] Dùng web dashboard và xuất `report.html`
- [ ] Chạy k6 trong CI (GitHub Actions), threshold không đạt thì pipeline fail
- [ ] Kết nối Prometheus + Grafana để xem cùng số liệu server

Tài liệu chính thức: [grafana.com/docs/k6](https://grafana.com/docs/k6/latest/)
