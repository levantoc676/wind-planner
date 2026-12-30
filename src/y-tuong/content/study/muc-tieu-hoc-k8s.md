**Mục tiêu:** tự đưa một app Spring Boot lên Kubernetes trên máy mình, làm nó chết thử rồi nhìn nó tự sống lại, và giải thích được vì sao. Dưới đây là kiến thức cần có, lộ trình 6 tuần và lab làm được ngay.

## Kubernetes giải quyết việc gì

Docker chạy được **một** container trên **một** máy. Khi app có 5 bản chạy trên 3 máy, ai khởi động lại bản bị chết lúc 2 giờ sáng? Kubernetes (viết tắt **k8s**, vì có 8 chữ cái giữa k và s) làm việc đó. Bạn khai báo "tôi muốn luôn có 3 bản", nó tự canh cho đủ 3.

```sosanh
Chỉ có Docker | Có Kubernetes
Container chết, bạn vào khởi động lại | Tự tạo bản mới thay thế
Đông khách, bạn tự chạy thêm bản | Tự tăng số bản theo CPU
Lên bản mới phải tắt bản cũ trước | Thay dần từng bản, không gián đoạn
Mật khẩu nằm trong file trên từng máy | Để chung trong Secret, cấp cho app cần dùng
Một máy hỏng là app mất | Chuyển app sang máy còn sống
```

> Điểm cốt lõi: bạn mô tả **trạng thái mong muốn**, k8s liên tục so với thực tế và sửa cho khớp. Hiểu ý này thì các phần sau đều dễ.

## Bên trong một cụm (cluster)

```the
= Control plane: bộ não
🚪 | API server | Cửa vào duy nhất, mọi lệnh `kubectl` đều đi qua đây
📒 | etcd | Cuốn sổ ghi trạng thái cả cụm. Mất etcd là mất trí nhớ
🧭 | Scheduler | Chọn máy nào sẽ chạy Pod mới
🔁 | Controller manager | Canh cho thực tế khớp với điều bạn khai báo
```

```the
= Node: máy làm việc
👷 | kubelet | Người đại diện trên mỗi máy, nhận việc và báo cáo
📦 | Container runtime | Phần thật sự chạy container, thường là containerd
🔀 | kube-proxy | Dẫn đường mạng tới đúng Pod
```

### Chuyện gì xảy ra khi bạn gõ `kubectl apply`

```luong
⌨️ | kubectl | Gửi file YAML
🚪 | API server | Kiểm tra quyền, ghi vào etcd
🔁 | Controller | Thấy thiếu 3 Pod, tạo yêu cầu
🧭 | Scheduler | Chọn máy cho từng Pod
👷 | kubelet | Kéo image và chạy
✅ | Sẵn sàng | Service bắt đầu gửi khách vào
```

## Bảy khái niệm phải thuộc

| Khái niệm | Hiểu nôm na | Khi nào dùng |
|---|---|---|
| **Pod** | Cái hộp nhỏ nhất, chứa 1 (đôi khi vài) container | Hiếm khi tạo trực tiếp |
| **Deployment** | Người quản lý giữ đủ số Pod, lo lên bản mới và quay lại bản cũ | App không lưu dữ liệu, như API |
| **Service** | Số tổng đài cố định đứng trước các Pod | Pod đổi IP liên tục nên không gọi thẳng |
| **Ingress / Gateway API** | Lễ tân: tên miền, đường dẫn nào vào Service nào | Mở app ra ngoài qua HTTP |
| **ConfigMap / Secret** | Tờ cấu hình / phong bì mật khẩu | Tách cấu hình khỏi image |
| **PersistentVolumeClaim** | Phiếu xin ổ đĩa, Pod chết dữ liệu vẫn còn | Database, file tải lên |
| **Namespace** | Các phòng riêng trong một toà nhà | Tách dev, test hoặc từng nhóm |

> Secret mặc định chỉ được mã hoá **base64**, ai đọc được cũng giải ra được. Không đưa file Secret thật lên Git.

## Lộ trình 6 tuần

```lotrinh
Tuần 0 | Docker cho chắc | Viết Dockerfile cho app Spring Boot, chạy cùng MySQL bằng Docker Compose
Tuần 1 | Pod, Deployment, Service | Chạy app trên cụm ở máy, xoá Pod xem nó tự sống lại
Tuần 2 | Cấu hình và dữ liệu | ConfigMap, Secret, PVC cho MySQL
Tuần 3 | Khoẻ hay ốm | Liveness, readiness, giới hạn CPU và RAM, tự tăng bản (HPA)
Tuần 4 | Mở ra ngoài | Ingress hoặc Gateway API, tên miền giả trong file hosts
Tuần 5 | Đóng gói và tự động | Helm, đưa lên bằng GitHub Actions
Tuần 6 | Theo dõi | Prometheus và Grafana, bắn tải bằng k6 rồi xem HPA phản ứng
```

Mỗi tuần 5 buổi ngắn sau giờ làm, cuối tuần một buổi dài để gộp lại thành một lab.

## Lab 1: đưa app lên cụm (khoảng 45 phút)

**1. Tạo cụm trên máy.** Cần Docker Desktop đang chạy, rồi cài [kind](https://kind.sigs.k8s.io/) và `kubectl`.

```bash
kind create cluster --name lab
kubectl get nodes
```

**2. Đóng image và nạp vào cụm.** Cụm kind không thấy image trên máy bạn nếu không nạp.

```bash
docker build -t demo-api:1 .
kind load docker-image demo-api:1 --name lab
```

**3. Viết `app.yaml`.**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: demo-api }
  template:
    metadata:
      labels: { app: demo-api }
    spec:
      containers:
        - name: demo-api
          image: demo-api:1
          ports: [{ containerPort: 8080 }]
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            initialDelaySeconds: 30
          resources:
            requests: { cpu: 200m, memory: 384Mi }
            limits: { memory: 512Mi }
---
apiVersion: v1
kind: Service
metadata:
  name: demo-api
spec:
  selector: { app: demo-api }
  ports: [{ port: 80, targetPort: 8080 }]
```

App cần có Spring Boot Actuator. Nếu hai đường dẫn health trả 404 khi chạy ngoài cụm thì đặt `management.endpoint.health.probes.enabled=true`.

**4. Chạy và mở thử.**

```bash
kubectl apply -f app.yaml
kubectl get pods -w
kubectl port-forward svc/demo-api 8080:80
```

**5. Phá thử.** Đây là phần đáng làm nhất.

```bash
kubectl delete pod <tên-một-pod>
kubectl get pods
```

```manhinh
= Kết quả cần thấy sau khi xoá một Pod
# NAME | STATUS
- demo-api-7c9f…-x2kqp | Running
- demo-api-7c9f…-m8vtz | Running
- demo-api-7c9f…-new01 | ContainerCreating
! Bạn xoá một, k8s tự tạo một bản mới để đủ 3
```

## Hai lần khám sức khoẻ hay bị lẫn

```sosanh
Readiness: "đã tiếp khách được chưa?" | Liveness: "còn sống không?"
Hỏng thì tạm ngừng gửi khách vào | Hỏng thì giết và khởi động lại
Hợp để kiểm tra lúc khởi động, lúc quá tải | Hợp để bắt app bị treo cứng
Có thể kiểm tra kết nối cần thiết | **Không** kiểm tra database
```

Nếu liveness kiểm tra cả database, database chậm một chút là toàn bộ Pod bị khởi động lại cùng lúc. Sự cố nhỏ thành sự cố lớn.

## Khi Pod không chạy

| Trạng thái | Thường do | Xem ở đâu |
|---|---|---|
| `ImagePullBackOff` | Sai tên image, chưa nạp vào kind, thiếu quyền kéo | `kubectl describe pod <tên>` |
| `CrashLoopBackOff` | App tự tắt: sai cấu hình, thiếu biến môi trường | `kubectl logs <tên> --previous` |
| `Pending` | Không máy nào đủ CPU hoặc RAM | `kubectl describe pod <tên>`, phần Events |
| `OOMKilled` | Vượt giới hạn RAM | Xem lại `limits.memory` và bộ nhớ của JVM |
| Chạy nhưng không vào được | Nhãn của Service không khớp Pod | `kubectl get endpointslices` |

Nhớ thứ tự: `get` → `describe` → `logs`.

## Học trên máy nào

| Cách | Hợp khi | Lưu ý |
|---|---|---|
| **kind** trên PC | Bắt đầu, xoá đi tạo lại nhanh | Cần Docker Desktop |
| **minikube** trên PC | Muốn có sẵn các phần bổ sung, bảng điều khiển | Tốn RAM hơn một chút |
| **k3s** trên laptop cũ | Muốn giống server thật | Ghép với [phòng lab Linux từ laptop cũ](#st-devops/linux-homelab-laptop-cu) |
| EKS, GKE trên cloud | Tuần 6 trở đi | **Tính tiền theo giờ**, học xong phải xoá cụm |

## Xong khi nào

```manhinh
= Tự kiểm tra
[ ] Vẽ lại được đường đi của `kubectl apply` mà không nhìn
[ ] Xoá Pod, app vẫn trả lời
[ ] Lên bản mới rồi quay lại bằng `kubectl rollout undo`
[ ] Bắn tải k6, thấy số Pod tự tăng
[ ] Sửa được 3 lỗi: sai image, thiếu biến môi trường, thiếu RAM
[ ] Trả lời được: Deployment khác StatefulSet chỗ nào?
```

## Câu phỏng vấn hay gặp

- **Pod và container khác gì?** Pod là đơn vị triển khai, chứa một hay nhiều container dùng chung mạng và ổ đĩa.
- **Deployment khác StatefulSet?** Deployment coi các Pod như nhau. StatefulSet giữ tên và ổ đĩa riêng cho từng Pod, hợp với database.
- **Lên bản mới mà không gián đoạn thế nào?** Rolling update cộng với readiness đúng, và app phải xử lý nốt request trước khi tắt.
- **Có nên chạy database trong k8s không?** Được, nhưng cần người vận hành quen tay. Đội nhỏ thường dùng database có sẵn của cloud.

## Phiên bản lúc viết (30/12/2026)

Bản mới nhất là **1.38**, ra ngày 16/12/2026. Các bản còn được hỗ trợ: 1.38, 1.37, 1.36 và 1.35 (1.35 hết hạn 28/2/2027). Học bằng bản mà kind cài sẵn là được, phần cơ bản gần như không đổi giữa các bản.

## Nguồn

- [Trang tài liệu chính thức, có bản tiếng Việt một phần](https://kubernetes.io/vi/docs/home/)
- [Các bài thực hành chính thức](https://kubernetes.io/docs/tutorials/)
- [Lịch phát hành và hạn hỗ trợ](https://kubernetes.io/releases/)
- [kind: chạy k8s trong Docker](https://kind.sigs.k8s.io/)
- [k3s: bản nhẹ cho máy yếu](https://k3s.io/)

Mục tiêu ban đầu được lưu ngày 18/11/2026, chỉ có tên. Lộ trình và lab trên là phần viết thêm.
