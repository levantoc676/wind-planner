## Vấn đề

Tôi muốn có **một phòng lab Linux miễn phí để học**.

Ý tưởng ban đầu đến từ một bài viết: biến điện thoại Android cũ thành máy Linux / server bằng Termux. Sau khi cân nhắc, tôi chọn **dùng laptop cũ**.

## Vì sao chọn laptop cũ thay vì điện thoại

| | Điện thoại cũ (Termux) | Laptop cũ (Ubuntu Server) |
|---|---|---|
| Linux | Chạy trong Android (proot), khác server thật | Linux nguyên bản, giống server thật |
| Chạy 24/7 | Android hay tự tắt tiến trình nền (phantom process killer) | Ổn định |
| Hiệu năng | Hạn chế, đồ hoạ phụ thuộc GPU | Tốt hơn nhiều |
| Pin | Sạc liên tục dễ phồng pin | Vẫn có rủi ro, nhưng là UPS có sẵn |
| Phù hợp | Học lệnh cơ bản | Học quản trị server, deploy app |

```luong
= Phòng lab sau khi xong
💻 | Máy chính | Gõ `ssh`
📶 | Router nhà | IP cố định
🖥️ | Laptop cũ gập lại | Ubuntu Server
☕ | App Java | Tự chạy khi khởi động
```

## Kế hoạch

### 1. Chuẩn bị
- USB ≥ 8GB (sẽ bị xoá)
- **Sao lưu dữ liệu** trên laptop cũ (ổ cứng sẽ bị xoá sạch)
- RAM 2GB chạy được, 4GB+ thoải mái. Nếu còn HDD → thay SSD rẻ
- Cắm **dây LAN** nếu được

### 2. Tạo USB cài đặt
1. Tải **Ubuntu Server bản LTS mới nhất** từ ubuntu.com/download/server
2. Ghi ISO ra USB bằng **Rufus** (Windows) hoặc **balenaEtcher**

### 3. Cài đặt
- Bật máy, bấm F12 / F2 / F10 / Esc để chọn boot từ USB
- **Storage:** *Use an entire disk*
- **Profile:** tên máy (vd. `homelab`), username, mật khẩu
- **SSH:** tích **Install OpenSSH server** (quan trọng nhất)
- Featured snaps: bỏ qua
- Cài xong: rút USB, khởi động lại, gõ `ip a` để xem IP

```manhinh
= Màn hình cài Ubuntu, chỗ cần để ý
# Storage
[x] Use an entire disk
# Profile
- Your server's name | homelab
# SSH
[x] Install OpenSSH server
! Quên ô SSH thì sau này phải cắm màn hình và bàn phím vào laptop để cài lại
```

### 4. Cấu hình để chạy như server

SSH từ máy chính:

```bash
ssh tenban@192.168.1.x
```

Gập màn hình không bị sleep:

```bash
sudo nano /etc/systemd/logind.conf
# HandleLidSwitch=ignore
# HandleLidSwitchExternalPower=ignore
sudo systemctl restart systemd-logind
```

Cập nhật + firewall:

```bash
sudo apt update && sudo apt upgrade -y
sudo ufw allow OpenSSH
sudo ufw enable
```

Cố định IP: vào router (thường `192.168.1.1`) → *DHCP Reservation / Static Lease*.

Đăng nhập bằng SSH key (chạy trên máy chính):

```bash
ssh-keygen -t ed25519
ssh-copy-id tenban@192.168.1.x
```

Sau đó có thể đặt `PasswordAuthentication no` trong `/etc/ssh/sshd_config` rồi `sudo systemctl restart ssh`.

> Pin vẫn có thể phồng khi cắm sạc lâu: giới hạn sạc nếu BIOS hỗ trợ, để máy chỗ thoáng.

### 5. Lộ trình lab

```lotrinh
Tuần 1 | Làm quen | User, quyền, xem log
Tuần 2 | Đưa app Java lên | systemd tự bật lại app
Tuần 3 | Nginx và Docker | App, PostgreSQL, Redis
Tuần 4 | Giám sát, vào từ xa | Uptime Kuma, Tailscale
Sau đó | Kubernetes bản nhẹ | k3s trên chính laptop này
```

1. **Cơ bản:** user/group, phân quyền, `systemctl`, `journalctl`
2. **Java:** cài `openjdk-21-jdk`, deploy jar Spring Boot, viết **systemd service** tự chạy khi khởi động
3. **Nginx reverse proxy** trước Spring Boot, thử HTTPS trong mạng nhà
4. **Docker + Docker Compose:** app + PostgreSQL + Redis
5. **Giám sát:** Uptime Kuma hoặc Netdata
6. **Nâng cao:** truy cập từ ngoài bằng **Tailscale**, CI/CD tự deploy khi push GitHub
7. Nếu RAM ≥ 8GB: cân nhắc **Proxmox** để chạy nhiều máy ảo trên một máy

---

**Tài liệu tham khảo:** [Hướng dẫn cài Ubuntu Server](https://documentation.ubuntu.com/server/tutorial/) · [logind.conf, gập nắp không ngủ](https://manpages.ubuntu.com/manpages/bionic/man5/logind.conf.5.html)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
