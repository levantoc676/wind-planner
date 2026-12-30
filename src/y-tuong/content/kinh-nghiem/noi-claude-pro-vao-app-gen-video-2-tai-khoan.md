## Tình huống

Có app gen video TikTok, muốn nối Claude vào để viết kịch bản nhưng **không muốn trả thêm tiền API**, dùng chung gói Claude Pro. Có 2 tài khoản Claude, hết quota tài khoản này thì đổi sang tài khoản kia.

## Ý tưởng chính

- App gọi lệnh `claude -p` (Claude Code chế độ không tương tác) thay vì gọi API.
- Claude Code đăng nhập bằng tài khoản Pro → **trừ vào quota Pro**, không tính tiền riêng.
- Mỗi tài khoản lưu đăng nhập ở **một thư mục riêng** (`CLAUDE_CONFIG_DIR`) → đổi tài khoản chỉ cần đổi thư mục.

```luong
🎬 | App Java | Cần kịch bản
⌨️ | `claude -p` | Gọi như một lệnh
📁 | `C:\claude-acc1` | Đăng nhập của tài khoản 1
📝 | JSON | App đọc `result`
```

## 1. Login 2 tài khoản (làm một lần, trong PowerShell)

```powershell
$env:CLAUDE_CONFIG_DIR="C:\claude-acc1"; claude
```
→ trình duyệt mở → login tài khoản 1 → **Authorize** → gõ `/exit`.

```powershell
$env:CLAUDE_CONFIG_DIR="C:\claude-acc2"; claude
```
→ copy link terminal in ra, mở bằng **cửa sổ ẩn danh** (Ctrl+Shift+N) → login tài khoản 2 → **Authorize** → `/exit`.

Login **không cần mật khẩu**: nhập email rồi nhận mã/link qua mail, hoặc "Continue with Google". Đôi khi web hiện một mã → dán vào terminal.

App chạy trên máy/server khác (không có trình duyệt): chạy `claude setup-token` trên máy mình, đặt token vào biến `CLAUDE_CODE_OAUTH_TOKEN` ở máy chạy app.

## 2. Trong app (Java)

`config.properties`:

```properties
claude.account=acc1
```

```java
String acc = config.getProperty("claude.account"); // acc1 hoặc acc2
ProcessBuilder pb = new ProcessBuilder(
  "claude", "-p", "Viết kịch bản TikTok 60s về ... trả về JSON",
  "--output-format", "json", "--model", "sonnet");
pb.environment().put("CLAUDE_CONFIG_DIR", "C:\\claude-" + acc);
pb.environment().remove("ANTHROPIC_API_KEY"); // có biến này sẽ bị tính tiền API
Process p = pb.start();
String out = new String(p.getInputStream().readAllBytes());
p.waitFor();
// out là JSON, field "result" chứa kịch bản
```

Agent SDK chỉ có Python/TypeScript → app Java gọi `claude -p` là gọn nhất.

```manhinh
= Trong app nên có
# Tài khoản Claude
[x] acc1 | đang dùng
[ ] acc2
~ Kịch bản đã tạo hôm nay | 30 | 12
! Báo hết quota thì đổi tài khoản bằng tay
> [Tạo kịch bản]
```

## 3. Khi dùng

- Gen bằng tài khoản đang chọn.
- Hết quota → sửa config (hoặc dropdown) sang `acc2`, chạy tiếp. **Đổi bằng tay**, không viết code tự xoay vòng.
- Xem đang dùng tài khoản nào: chạy `claude` với `CLAUDE_CONFIG_DIR` tương ứng → gõ `/status`.

## Lưu ý

- Quota dùng **chung với lúc chat**; giới hạn reset khoảng mỗi 5 tiếng, có thêm giới hạn tuần.
- Chỉ dùng **cho bản thân**. Cho người khác dùng app → phải dùng API key.
- "Gen nhiều" (Anthropic không công bố số cụ thể, đây là ước lượng): vài chục video/ngày cho kênh mình là bình thường; hàng trăm/ngày, chạy tự động 24/7, ngày nào cũng hết quota, hoặc làm dịch vụ cho người khác → nên chuyển sang API key.
- Đừng dùng tài khoản quan trọng (nhiều project, lịch sử) để gen số lượng lớn.
- Chính sách có thể đổi (Anthropic từng định tách `claude -p`/Agent SDK sang credit riêng rồi tạm hoãn) → viết code sao cho đổi sang API key chỉ sửa một chỗ.

```sosanh
= Gói Pro hay API key
Dùng gói Pro | Dùng API key
Làm video cho kênh của mình | App cho người khác dùng
Vài chục kịch bản một ngày | Chạy tự động số lượng lớn
Hết quota thì chờ | Trả theo lượng dùng
Dùng chung quota với lúc chat | Tách riêng, đặt được hạn mức tiền
```

## Phương án trả tiền: API key

- Lấy key ở platform.claude.com → nạp tiền (Billing) → API Keys → Create Key. Nên đặt spend limit.
- Giá tham khảo (12/2026): Sonnet 5.5 $2 vào / $10 ra mỗi triệu token; Haiku 5.5 $0.10 / $0.50.
- Một kịch bản ~1.000 token vào + 1.500 ra ≈ $0.02 với Sonnet, ≈ $0.001 với Haiku (~$1 cho 1.000 kịch bản).
- Lưu key trong biến môi trường / `.env` (có trong `.gitignore`), không push lên GitHub, không để ở frontend.

---

**Tài liệu tham khảo:** [claude -p](https://code.claude.com/docs/en/headless) · [Dùng nhiều tài khoản](https://code.claude.com/docs/en/authentication)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
