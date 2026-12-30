```luong
= Từ ảnh vẽ tới nhân vật cử động được
🎨 | Vẽ 4 góc | Gemini
🧊 | Dựng khối 3D | Tripo hoặc Meshy
🔧 | Chỉnh sửa | Blender + Claude Code
🦴 | Gắn xương | Mixamo
📦 | Xuất GLB | Dùng cho video, web, game
```

**Ý tưởng:** làm một nhân vật 3D "Thắng" rồi dùng lại ở mọi dự án. Dựng model và gắn xương là phần tốn công nhất, nhưng chỉ phải làm một lần.

**Tạo hình:** mặt hoạt hình dựa trên mình, áo hoodie, có một món nhận diện như vợt cầu lông. Thiết kế riêng, không chép nhân vật có sẵn, không có logo hãng.

## Dùng vào đâu

| Nơi dùng | Nhân vật làm gì |
|---|---|
| Video TikTok học tập **(làm đầu tiên)** | Đứng cạnh bảng, giải thích một ý trong 30–45 giây |
| Gia Sư Phiêu Lưu | Mặc đồ tu tiên, vui khi trả lời đúng, đổi áo khi lên cảnh giới. Game 2D (Phaser) nên render thành sprite |
| Web System Design | Đóng vai người dùng, server, shipper trong sơ đồ; server quá tải thì toát mồ hôi |
| Kênh Chuyện Của Thắng | Chỉ xuất hiện ở đoạn mở đầu và kết |

## Quy trình làm

1. **[Gemini](https://gemini.google.com/) tạo ảnh** 4 góc (trước, sau, trái, phải): nền trơn, ánh sáng đều, tay dang chữ A. Chốt ảnh mặt trước rồi mới tạo các góc còn lại.
2. **Tripo / Meshy / Hunyuan3D dựng model** từ ảnh. Không để Claude Code viết code dựng nhân vật từ đầu, vì tóc, mặt và bàn tay khó đẹp.
3. **[Claude Code](https://github.com/anthropics/claude-code) + [Blender](https://www.blender.org/) (qua [Blender MCP](https://github.com/ahujasid/blender-mcp)) chỉnh sửa:** giảm lưới, tách tóc / áo / giày, đổi màu, đặt ánh sáng.
4. **Gắn xương và chuyển động** bằng Mixamo hoặc auto-rig của Meshy / Tripo. Biểu cảm mặt thường phải làm thêm trong Blender.
5. **Xuất GLB** cho web / game: nén texture, giảm số mặt.

Muốn tạo nhiều nhân vật từ một mẫu: tách sẵn từng phần và dùng chung một bộ xương, rồi thay tóc, trang phục, màu sắc. Đổi mặt là khó nhất.

## Kịch bản video 30 giây đầu tiên

```lotrinh
0–3 giây | "Web sập đúng lúc săn sale, vì sao?" | Thắng chạy vào, chỉ tay lên bảng
3–10 giây | 100 người vào thì ổn | Một server nhỏ, mặt cười
10–18 giây | 100.000 người vào cùng lúc | Server toát mồ hôi, database nghẽn
18–26 giây | Cách xử lý: xếp hàng và cache | Hàng người đi vào từng nhóm
26–30 giây | "Lưu lại để đi phỏng vấn" | Thắng vẫy tay
```

## Prompt vẽ mặt trước

```text
Nhân vật hoạt hình 3D, nam Việt Nam gần 30 tuổi, tóc ngắn, áo hoodie xanh lá,
sau lưng có vợt cầu lông. Đứng thẳng, nhìn thẳng, hai tay dang chữ A,
thấy toàn thân từ đầu tới giày. Nền xám trơn, ánh sáng đều, không chữ, không logo.
```

Chốt được ảnh này rồi mới xin thêm: "Giữ nguyên nhân vật, vẽ góc nhìn bên trái / bên phải / phía sau".

## Khi nào làm tiếp, khi nào dừng

| Kết quả sau 3 video | Việc tiếp theo |
|---|---|
| Người xem ở lại lâu hơn | Làm thêm động tác, đưa vào game |
| Như nhau | Giữ nhân vật ở đoạn mở đầu, không đầu tư thêm |
| Thấp hơn | Dừng, quay lại video sơ đồ |

## Bản làm thử

- [ ] Chốt ảnh mặt trước, tạo các góc còn lại
- [ ] Dựng model, gắn xương
- [ ] Làm 5 động tác: chào, nói, chỉ tay, suy nghĩ, ăn mừng
- [ ] Làm video 30 giây "Vì sao web sập lúc flash sale?" (miệng chỉ cần mở / khép theo âm lượng)
- [ ] Đăng 3 video, so thời gian xem với video không có nhân vật

Người xem ở lại lâu hơn thì mới làm tiếp cho game và web.

## Lưu ý

- Chưa làm game 3D hay phim ngắn: cần nhiều nhân vật, bối cảnh, động tác nên dễ bỏ dở.
- Xem lại giá và quyền dùng thương mại của Tripo / Meshy trước khi đăng video kiếm tiền.
