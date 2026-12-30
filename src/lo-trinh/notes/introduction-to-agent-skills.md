---
title: "Introduction to agent skills"
channel: "Claude Academy"
source: https://academy.claude.com/courses/introduction-to-agent-skills
length: "6 bài, khoảng 1 giờ"
saved: 2026-12-30
---

# Introduction to agent skills

Ghi chú cho khoá dạy viết skill: dạy Claude Code một lần, dùng mãi.

> Đã đọc: nội dung chữ của các bài tạo skill, cấu hình, so sánh và sửa lỗi. Chưa xem video. Skill mẫu là viết thêm.

## Tóm tắt

**Skill** là một thư mục có file `SKILL.md`: tên, mô tả, cách làm. Claude chỉ đọc tên và mô tả lúc đầu, thấy yêu cầu khớp mới mở nội dung. Vì thế có nhiều skill mà không tốn bộ nhớ.

```luong
🚀 | Mở phiên | Chỉ nạp tên và mô tả
💬 | Bạn yêu cầu | "Tạo CRUD cho Khách hàng"
🎯 | So với mô tả | Khớp skill sinh CRUD
📖 | Đọc SKILL.md | Lúc này mới tốn context
🔧 | Làm theo | Đúng chuẩn của bạn
```

## Tạo skill đầu tiên

```the
👤 | Cá nhân | `~/.claude/skills/ten-skill/SKILL.md`, dùng ở mọi dự án
📁 | Dự án | `.claude/skills/ten-skill/SKILL.md`, cả nhóm dùng chung qua Git
```

```markdown
---
name: crud-spring
description: Sinh CRUD Spring Boot gồm entity, repository, service,
  controller và test. Dùng khi người dùng muốn thêm bảng mới, tạo API
  quản lý một đối tượng, hoặc nói "tạo CRUD".
---

1. Hỏi tên đối tượng và các trường nếu chưa có.
2. Đọc `references/mau-controller.md` trước khi viết controller.
3. Tạo đủ 5 file, đặt đúng package hiện có.
4. Chạy `mvn test` và dán kết quả.
```

Kiểm tra: xem skill có trong danh sách không, rồi nói một câu **giống cách bạn hay nói** xem nó có được gọi không.

## Mô tả quyết định skill có được gọi hay không

Một mô tả tốt trả lời hai câu: *làm gì?* và *dùng khi nào?*

```sosanh
Yếu | Tốt
"Giúp với database" | "Viết file migration Flyway. Dùng khi thêm, sửa cột hoặc bảng"
Từ ngữ của người viết | Từ ngữ người dùng hay gõ
```

## Các trường hay dùng

| Trường | Tác dụng | Lưu ý |
|---|---|---|
| `name` | Tên, mặc định là tên thư mục | Trên Claude.ai: chữ thường, số, gạch ngang, tối đa 64 ký tự |
| `description` | Để so khớp | Trên Claude.ai: tối đa 1.024 ký tự |
| `allowed-tools` | Cho dùng trước, khỏi hỏi | **Không phải** danh sách giới hạn |
| `disallowed-tools` | Cấm hẳn | Dùng cái này khi muốn chặn |
| `model` | Chọn model khi gọi bằng `/ten-skill` | |

Ghi `Bash` trong `allowed-tools` là cho chạy mọi lệnh. Thu hẹp lại, ví dụ `Bash(git status *)`.

## Skill nhiều file

```manhinh
= Cấu trúc nên có
# crud-spring/
- SKILL.md | dưới 500 dòng
- references/mau-controller.md | chỉ đọc khi cần
- scripts/kiem-tra.sh | chạy, không đọc
- assets/mau.sql | file mẫu
```

Script là cách tiết kiệm: bảo Claude **chạy** chứ đừng **đọc**, chỉ kết quả in ra mới tốn context.

## Chọn đúng công cụ

| Cần | Dùng |
|---|---|
| Luôn đúng ở mọi cuộc nói chuyện | CLAUDE.md |
| Quy trình cho một loại việc | **Skill** |
| Làm riêng, chỉ cần kết quả | Subagent |
| Tự chạy khi có sự kiện | Hook |
| Nối với hệ thống ngoài | MCP |

## Khi skill không chạy

| Hiện tượng | Sửa |
|---|---|
| Không được gọi | Thêm vào mô tả đúng câu bạn hay nói |
| Không hiện trong danh sách | File phải tên `SKILL.md`, nằm trong thư mục con có tên |
| Gọi nhầm skill khác | Hai mô tả quá giống, viết khác hẳn nhau |
| Skill cá nhân bị bỏ qua | Trùng tên với skill của công ty, đổi tên |
| Script lỗi | Cấp quyền chạy, dùng dấu `/` kể cả trên Windows |

Thứ tự ưu tiên khi trùng tên: **công ty → cá nhân → dự án**.

## Áp dụng tuần 5

Viết skill sinh CRUD theo chuẩn của bạn. Chạy trên 2 đối tượng khác nhau (Khách hàng, Hoá đơn), so kết quả. Khác nhau ở đâu thì bổ sung hướng dẫn ở đó.

## Cẩn thận

- Skill tải từ người lạ có thể chứa lệnh nguy hiểm. Đọc hết SKILL.md và script trước khi cài.
- Không để mật khẩu, API key trong skill.

## Tự kiểm tra

1. Vì sao có 50 skill mà không đầy context?
2. `allowed-tools: Read` có ngăn Claude sửa file không?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Frontmatter | Phần giữa hai dòng `---` ở đầu file |
| Progressive disclosure | Mở dần, cần tới đâu đọc tới đó |
