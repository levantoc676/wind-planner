```luong
= Skill hoạt động như thế nào
📁 | Một thư mục | Có file `SKILL.md`
🏷️ | Phần mô tả | Nói khi nào thì dùng
🧠 | Claude tự mở | Khi việc của bạn khớp mô tả
🛠️ | Làm theo hướng dẫn | Đều tay như nhau mỗi lần
```

**Dễ hiểu hơn:** skill giống tờ quy trình dán ở bếp. Người nấu nào cũng làm ra món gần giống nhau, vì có quy trình chứ không nhờ trí nhớ.

Trang **Kho Repo** của MochiStudio gom các repo AI trên GitHub và mô tả bằng tiếng Việt. Riêng danh mục **Claude Skills** có 64 repo (6 trang), miễn phí.

Link: https://mochistudio.io.vn/repo?category=Claude+Skills

## Top 12 (trang 1, số sao lúc lưu – 25/11/2026)

| # | Repo | Làm gì | ⭐ |
|---|---|---|---|
| 1 | [Matt Pocock Skills](https://mochistudio.io.vn/repo/mattpocock-skills) | Bộ skill nhỏ: phỏng vấn yêu cầu, TDD, debug, review code, cải thiện kiến trúc (Claude Code, Codex, Copilot, Gemini CLI) | 332k |
| 2 | [Superpowers](https://mochistudio.io.vn/repo/superpowers) | Quy trình cho agent: yêu cầu → plan → TDD → chia task cho subagent → tự review | 326k |
| 3 | [ECC](https://mochistudio.io.vn/repo/ecc-agent-harness) | "Harness" cho Claude Code/Codex: 72 agent, 328 skill, hooks, memory, quét bảo mật AgentShield | 310k |
| 4 | [Agent Skills (Anthropic)](https://mochistudio.io.vn/repo/anthropic-agent-skills) | Repo skill mẫu chính thức của Anthropic + template tự viết skill | 200k |
| 5 | [Ponytail](https://mochistudio.io.vn/repo/ponytail) | Ép agent chọn lời giải ngắn nhất, tái dùng code sẵn có mà vẫn giữ validate, xử lý lỗi, test | 198k |
| 6 | [The Agency](https://mochistudio.io.vn/repo/agency-agents-the-agency) | 230+ agent chuyên môn (kỹ thuật, design, marketing, sales, tài chính), cài 1 lệnh | 170k |
| 7 | [UI UX Pro Max](https://mochistudio.io.vn/repo/ui-ux-pro-max-skill) | Skill thiết kế: sinh design system theo ngành (80 style, 194 bảng màu, 74 cặp font) | 154k |
| 8 | [gstack](https://mochistudio.io.vn/repo/gstack) | Slash command của Garry Tan (YC): cho Claude Code đóng vai CEO, designer, reviewer, QA, security… | 143k |
| 9 | [Caveman](https://mochistudio.io.vn/repo/caveman) | Giảm token: trả lời ngắn, nén log/JSON/CSV, chọn model hợp lý | 123k |
| 10 | [Agent Skills (Addy Osmani)](https://mochistudio.io.vn/repo/addy-agent-skills) | 26 skill theo quy trình senior: spec → plan → build → test → review → ship | 120k |
| 11 | [Claude-Mem](https://mochistudio.io.vn/repo/claude-mem) | Bộ nhớ dài hạn: ghi lại công việc để phiên sau nhớ được | 120k |
| 12 | [Ruflo](https://mochistudio.io.vn/repo/ruflo) | (Trước là Claude Flow) bầy agent, hooks, memory, MCP, dashboard Mission Control | 82.4k |

## Chọn theo việc đang vướng

```the
🐞 | Code hay sai, thiếu test | Superpowers, Matt Pocock, Addy Osmani
🎨 | Giao diện xấu | UI UX Pro Max
💸 | Hay hết lượt dùng | Caveman
🧠 | Phiên sau quên việc cũ | Claude-Mem
✍️ | Muốn tự viết skill | Agent Skills của Anthropic
```

## Kiểm tra trước khi cài

Skill là hướng dẫn cho AI, và có thể kèm script chạy trên máy. Nhiều sao không có nghĩa là an toàn.

1. Đọc `SKILL.md` và mọi file trong `scripts/`.
2. Tìm lệnh tải và chạy ngay từ mạng (`curl ... | bash`), hoặc chỗ đọc file `.env`, khoá SSH.
3. Cài ở **một** project thử trước, không cài cho toàn máy.
4. Mỗi lần chỉ thêm một skill. Cài 10 cái cùng lúc thì không biết cái nào có ích.

## Nên thử trước cho mình
- **Agent Skills (Anthropic)** – học cách viết skill chuẩn → hợp hướng AI prompting.
- **Superpowers** / **Addy Osmani** – áp quy trình plan → test → review cho project vé tàu Tết.
- **UI UX Pro Max** – đi cùng bài "21 nguồn thiết kế UI cho AI" để làm đẹp Wind, web Power BI.
- **Caveman** – khi hay hết quota token.
