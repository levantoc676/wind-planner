---
title: "Khóa Claude Code đầy đủ 4 tiếng"
channel: "Nick Saraev"
source: https://www.youtube.com/watch?v=QoQBzR1NIqI
length: "4:10:43"
published: 2026-02-12
saved: 2026-12-30
---

# Khóa Claude Code đầy đủ 4 tiếng

Ghi chú từ khóa "Claude Code Full Course 4 Hours: Build & Sell" của Nick Saraev. Các con số trong bài là trải nghiệm của anh ấy, không phải chuẩn chung.

## Tóm tắt

Claude Code làm tốt khi có ba thứ: hướng dẫn ngắn gọn ngay từ đầu (`CLAUDE.md`), kế hoạch trước khi làm (plan mode) và cách tự kiểm tra kết quả. Phần còn lại của khóa là cách mở rộng: skill cho việc lặp lại, MCP để nối công cụ ngoài, subagent để làm song song. Thứ phải giữ gìn xuyên suốt là context, vì context càng đầy thì kết quả càng kém và càng tốn tiền.

## Nên xem phần nào

Bạn đã biết code, nên không cần xem đủ 4 tiếng.

| Đoạn | Nội dung | Gợi ý |
|---|---|---|
| [0:00](https://youtu.be/QoQBzR1NIqI?t=0) | Cài đặt, terminal, VS Code | Lướt nhanh |
| [26:45](https://youtu.be/QoQBzR1NIqI?t=1605) | CLAUDE.md và vòng lặp tự kiểm tra | Xem kỹ |
| [54:42](https://youtu.be/QoQBzR1NIqI?t=3282) | Thư mục .claude, rules, memory | Xem kỹ |
| [1:31:06](https://youtu.be/QoQBzR1NIqI?t=5466) | Quyền và plan mode | Xem kỹ |
| [1:44:46](https://youtu.be/QoQBzR1NIqI?t=6286) | Dựng app tạo báo giá | Xem tốc độ nhanh |
| [2:13:53](https://youtu.be/QoQBzR1NIqI?t=8033) | Quản lý context | Xem kỹ |
| [2:35:29](https://youtu.be/QoQBzR1NIqI?t=9329) | Skill và MCP | Xem kỹ |
| [3:11:08](https://youtu.be/QoQBzR1NIqI?t=11468) | Subagent, agent team, worktree | Xem khi cần |
| [4:03:08](https://youtu.be/QoQBzR1NIqI?t=14588) | Đưa API lên mạng bằng Modal | Bỏ qua được |

## Ý chính

### 1. CLAUDE.md định hướng cả phiên ([26:45](https://youtu.be/QoQBzR1NIqI?t=1605))

- File này được nạp trước câu đầu tiên của bạn. Anh ví như góc lái của con tàu lúc rời cảng: lệch một chút ở đầu là lệch rất xa ở cuối.
- Dự án có sẵn thì chạy `/init` để Claude đọc code và tự viết bản đầu ([1:06:39](https://youtu.be/QoQBzR1NIqI?t=3999)). Các phiên sau không phải đọc lại toàn bộ.

Nên làm ([1:09:45](https://youtu.be/QoQBzR1NIqI?t=4185)):

- Viết gạch đầu dòng ngắn, đặt điều quan trọng nhất lên đầu.
- Claude sai cùng một lỗi 2 đến 3 lần thì ghi quy tắc đó vào file.
- Dọn định kỳ, coi như nợ kỹ thuật.

Không nên làm:

- Dán cả tài liệu API hoặc cả bộ quy chuẩn vào.
- Viết câu chung chung như "hãy thông minh", "đừng mắc lỗi".
- Để file quá dài. Anh giữ trong khoảng 200 đến 500 dòng.

### 2. Luôn có bước tự kiểm tra ([39:24](https://youtu.be/QoQBzR1NIqI?t=2364))

- Nhiều người chỉ giao việc rồi giao tiếp việc khác. Anh thêm một bước ở giữa: giao việc, làm, **kiểm tra**, rồi mới đi tiếp.
- Giao diện thì cho Claude tự chụp màn hình và so với mẫu. Backend thì cho chạy test.
- Lần đầu thường chỉ đạt khoảng 80%. Điểm mạnh của AI là sửa đi sửa lại rất nhanh, không phải làm đúng ngay lần một.

### 3. Ba cách làm giao diện ([30:55](https://youtu.be/QoQBzR1NIqI?t=1855))

- Đưa ảnh mẫu và cho tự chụp để so sánh. Đây là cách anh thích nhất.
- Nói thành lời một đoạn dài mô tả thứ mình muốn.
- Lấy component có sẵn từ trang như 21st.dev rồi đưa cho Claude.

### 4. Thư mục .claude ([56:07](https://youtu.be/QoQBzR1NIqI?t=3367))

| Thành phần | Dùng để |
|---|---|
| `settings.json` | Quyền và hook dùng chung cho cả nhóm |
| `settings.local.json` | Cài đặt riêng, không đưa lên Git |
| `rules/` | Tách CLAUDE.md dài thành nhiều file theo chủ đề |
| `skills/` | Quy trình viết sẵn |
| `agents/` | Định nghĩa subagent |

- Có cấp chung cho mọi dự án (`~/.claude`) và cấp riêng từng dự án (`.claude`). Công ty có thể thêm một cấp nữa.
- Memory là ghi chú do Claude tự lưu, tách khỏi CLAUDE.md ([1:15:03](https://youtu.be/QoQBzR1NIqI?t=4503)).

### 5. Chọn chế độ quyền ([1:31:06](https://youtu.be/QoQBzR1NIqI?t=5466))

- **Hỏi trước khi sửa:** an toàn nhất, hợp với code quan trọng.
- **Tự động sửa file:** không hỏi khi sửa file có sẵn.
- **Plan:** chỉ đọc và lập kế hoạch, chưa sửa gì.
- **Bypass permissions:** làm mọi thứ không hỏi. Anh dùng chế độ này, nhưng cũng kể một trường hợp bị xóa sạch ổ cứng ([1:37:30](https://youtu.be/QoQBzR1NIqI?t=5850)).

> Với máy công ty hoặc máy có dữ liệu thật, đừng bật bypass permissions. Nếu muốn thử, dùng máy ảo hoặc container.

### 6. Lập kế hoạch trước khi làm ([1:40:34](https://youtu.be/QoQBzR1NIqI?t=6034))

- Anh ước lượng một phút lập kế hoạch tiết kiệm được mười phút làm. Sửa bản vẽ rẻ hơn đập nhà xây lại.
- Ví dụ trong khóa: app tạo báo giá có đăng nhập, ký và thanh toán, dùng Supabase, Stripe và Netlify. Anh mô tả nhu cầu, Claude hỏi lại, viết kế hoạch rồi mới code.
- App có dữ liệu người dùng thì phải nhờ lập trình viên soát bảo mật trước khi bán ([2:11:06](https://youtu.be/QoQBzR1NIqI?t=7866)).

### 7. Giữ context gọn ([2:13:53](https://youtu.be/QoQBzR1NIqI?t=8033))

- `/context`: xem cái gì đang chiếm chỗ. Trong máy anh, chưa hỏi gì đã mất hàng chục nghìn token cho công cụ hệ thống, MCP và CLAUDE.md.
- `/compact`: tóm tắt hội thoại cũ. Có thể dặn thêm cần giữ lại gì.
- `/clear`: xóa hẳn, dùng khi chuyển sang việc khác.
- `/statusline`: hiện mức dùng context ngay trong terminal.
- Giao việc đọc nhiều cho model nhỏ, rẻ hơn.

### 8. Skill: biến việc lặp lại thành checklist ([2:35:29](https://youtu.be/QoQBzR1NIqI?t=9329))

- `SKILL.md` như nhạc trưởng, chỉ ra các bước. Script trong thư mục `scripts/` mới là người chơi nhạc, làm phần việc cần chính xác.
- Bình thường chỉ phần mô tả ngắn được nạp, khoảng 60 token một skill. Nội dung đầy đủ chỉ nạp khi dùng tới ([3:00:19](https://youtu.be/QoQBzR1NIqI?t=10819)).
- Cách cải thiện: chạy thử ở phiên mới, sai đâu sửa skill ở đó, lặp lại đến khi ổn định ([1:30:05](https://youtu.be/QoQBzR1NIqI?t=5405)).

### 9. MCP để thử, skill để dùng lâu dài ([2:50:58](https://youtu.be/QoQBzR1NIqI?t=10258))

- MCP cắm vào là chạy, nhưng tốn context. Sau khi nối ClickUp, tổng phần MCP trong máy anh lên gần 20.000 token ([2:58:15](https://youtu.be/QoQBzR1NIqI?t=10695)).
- Quy trình của anh: dùng MCP thử xem ý tưởng có làm được không, được thì nhờ Claude viết lại thành skill gọi API trực tiếp.
- Ví dụ: skill gắn nhãn Gmail xử lý 100 email trong 36 giây.
- MCP là phần mềm của bên thứ ba, không phải cái nào cũng an toàn.

### 10. Subagent ([3:11:08](https://youtu.be/QoQBzR1NIqI?t=11468))

- Mỗi subagent có context riêng, chỉ trả kết quả gọn về agent chính.
- Ba loại anh thấy đáng tạo: **tìm hiểu tài liệu**, **review code**, **viết và chạy test**. Review nên giao cho agent chưa thấy quá trình viết code, để không bị thiên vị.
- Việc nhỏ thì lợi ít: chia 100 email cho 10 subagent chỉ nhanh hơn 6 giây. Chia khoảng 1.000 email thì rõ rệt hơn.
- Giao việc thật hẹp và yêu cầu trả kết quả ngắn. Lần chạy 1.000 email đầu tiên bị tràn context vì subagent trả về quá nhiều chữ ([3:15:12](https://youtu.be/QoQBzR1NIqI?t=11712)).

### 11. Agent team và worktree ([3:26:27](https://youtu.be/QoQBzR1NIqI?t=12387))

- Agent team: các agent nhắn tin trực tiếp cho nhau, có một trưởng nhóm. Lúc quay video đây là tính năng thử nghiệm, phải tự bật.
- Rất tốn tiền. Một lần cho cả nhóm soát lỗi bảo mật repo OpenClaw, anh mất khoảng 80 đô để tìm ra 15 vấn đề ([3:54:55](https://youtu.be/QoQBzR1NIqI?t=14095)).
- Git worktree: mỗi agent làm ở một thư mục riêng nên không ghi đè lên nhau, xong thì merge ([3:55:55](https://youtu.be/QoQBzR1NIqI?t=14155)).

## Những chỗ cần cẩn thận

- Video đăng tháng 2/2026. Tên menu, model và giới hạn token có thể đã đổi, nên xem tài liệu Claude Code khi làm theo.
- Anh dạy cho người không biết code nên hay bỏ qua việc đọc code. Bạn là lập trình viên, vẫn phải đọc diff.
- Số liệu thu nhập và lời mời vào nhóm trả phí là phần quảng cáo.

## Thuật ngữ

| Tiếng Anh | Nghĩa |
|---|---|
| Context window | Lượng nội dung model xử lý được trong một lần |
| Token | Mẩu chữ dùng để tính dung lượng và chi phí |
| Plan mode | Chế độ chỉ đọc và lập kế hoạch |
| Hook | Lệnh tự chạy khi có sự kiện, ví dụ phát chuông khi xong |
| Orchestrator | Bên điều phối các bước |
| Parent agent | Agent chính, giao việc cho agent phụ |
| Git worktree | Nhiều thư mục làm việc cùng lúc từ một repo |
| Webhook | Địa chỉ nhận thông báo từ dịch vụ khác |

## Bài tập: áp dụng vào Spring Boot

Phần này do Claude soạn, không có trong video.

1. Mở app lịch, chạy `/init`, rồi cắt CLAUDE.md xuống dưới 60 dòng.
2. Chạy `/context`, ghi lại ba thứ chiếm nhiều chỗ nhất.
3. Dùng plan mode cho API tìm sự kiện. Sửa kế hoạch ít nhất một lần trước khi cho code.
4. Trong yêu cầu, ghi rõ cách tự kiểm tra: chạy `mvn test` và sửa đến khi qua.
5. Tạo subagent review, cho đọc diff mà không kể lại quá trình viết.

**Kết quả cần có:** CLAUDE.md gọn, ảnh chụp `/context`, file kế hoạch, và ít nhất hai lỗi do subagent review tìm ra.
