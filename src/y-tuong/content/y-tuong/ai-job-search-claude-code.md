```luong
= Một lần ứng tuyển
👤 | /setup | Tạo hồ sơ gốc, làm một lần
🔎 | /scrape | Tìm tin tuyển dụng
⚖️ | /rank | Chấm độ hợp
📄 | /apply | Viết CV và thư
🎤 | /interview | Ôn theo đúng công ty
📒 | /outcome | Ghi kết quả
```

## Vấn đề

Mỗi lần ứng tuyển phải sửa lại CV, viết thư xin việc, tìm hiểu công ty, ôn phỏng vấn. Làm kỹ thì tốn thời gian, làm ẩu thì CV chung chung.

## Ý tưởng

Dùng repo [ai-job-search-dev/ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) (giấy phép MIT): bộ prompt và quy trình chạy trên Claude Code, kèm script Python để kiểm tra. Repo chỉ **soạn** hồ sơ, không tự nộp.

Luồng chính: `/setup` (tạo hồ sơ) → `/scrape` (tìm việc) → `/rank` (chấm điểm) → `/apply` (viết CV + thư) → `/interview` (ôn phỏng vấn) → `/outcome` (ghi kết quả).

> **Đánh giá nhanh:** đáng dùng, nhưng nên coi là trợ lý soạn hồ sơ chứ không phải máy nộp đơn tự động. Đánh giá bằng cách đọc code ngày 15/12/2026 (commit `dcab188`), chưa chạy thử.

## Hai agent làm việc với nhau

```chat
= Agent viết và agent phản biện (minh hoạ)
> **Viết:** "Dẫn dắt nhóm 8 người làm hệ thống thanh toán."
< **Phản biện:** Hồ sơ gốc chỉ ghi "tham gia nhóm 8 người". Chữ "dẫn dắt" là bịa.
> **Viết:** "Phát triển API thanh toán trong nhóm 8 người."
< **Phản biện:** Khớp hồ sơ. Đạt.
```

Bạn vẫn là người đọc cuối cùng: vào phòng phỏng vấn, mọi dòng trong CV đều phải tự giải thích được.

## Điểm mạnh

- **Hai agent tách vai:** một agent viết, một agent phản biện và không có công cụ sửa file.
- **Chống bịa:** ngày tháng, chức danh, số liệu phải khớp hồ sơ gốc; kỹ năng thiếu thì ghi là thiếu.
- **Kiểm tra PDF thật:** số trang, khoảng trống, lớp chữ mà hệ thống lọc CV (ATS) đọc được.
- **Bảo mật nghiêm túc:** cấp quyền theo từng script, lọc chữ ẩn trong tin tuyển dụng.

## Điểm yếu cần biết trước

1. **Dễ lộ dữ liệu cá nhân:** `/setup` ghi thông tin vào file được git theo dõi, mà fork thì luôn công khai → **đừng bấm Fork**.
2. **Chưa có cổng việc làm Việt Nam** (ITviec, TopCV, VietnamWorks). `linkedin-search` dùng được nhưng tắt sẵn vì trái điều khoản LinkedIn.
3. **Bộ lọc câu lệnh cài cắm chủ yếu nhận tiếng Anh**, câu tiếng Việt viết lộ sẽ lọt.
4. **Tốn token:** riêng file hướng dẫn cho `/apply` khoảng 157 KB (ước tính 35–40 nghìn token).
5. **Luật áp sẵn nên sửa lại:** CV phải đúng 2 trang; việc cần chuyển chỗ ở bị loại; nhắc công cụ AI phải ghi tên "Claude Code".
6. **Cài đặt nặng:** Claude Code trả phí, Python 3.10+, LaTeX; thêm Bun nếu dùng cổng việc làm. Font trong thư có thể thiếu dấu tiếng Việt (chưa kiểm chứng).

## Cách bắt đầu an toàn

Tải repo về, đổi tên nguồn gốc thành `upstream`, rồi tạo bản **private** trên GitHub của mình:

```bash
gh repo clone ai-job-search-dev/ai-job-search
cd ai-job-search
git remote rename origin upstream
gh repo create ai-job-search --private --source=. --remote=origin --push
```

## Học được gì từ repo này

- `.claude/commands/apply.md`: cách viết quy trình nhiều bước cho agent
- `.claude/agents/`: cách chia vai và giới hạn quyền từng agent
- `tools/posting_guard.py`: lọc prompt injection bằng code
- `SECURITY.md`: cách viết mô hình rủi ro cho ứng dụng agent

## Việc cần làm

- [ ] Clone về repo private, chạy `/setup`
- [ ] Sửa các luật áp sẵn ở điểm yếu số 5
- [ ] Thử `/apply` với một tin tuyển dụng tiếng Anh dán tay
- [ ] Đọc 4 file ở mục "Học được gì"
- [ ] Thử viết skill tìm việc cho ITviec hoặc TopCV bằng `/add-portal` (kiểm tra `robots.txt` và điều khoản trước)
