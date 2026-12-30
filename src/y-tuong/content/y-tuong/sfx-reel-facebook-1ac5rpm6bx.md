```luong
= Thêm tiếng động vào video
🎬 | Dựng xong hình | Cắt gọn trước
👂 | Tìm chỗ cần nhấn | Chuyển cảnh, chữ hiện ra
🔊 | Đặt SFX | Ngắn, nhỏ hơn giọng nói
🎧 | Nghe lại bằng loa điện thoại | Người xem nghe bằng loa này
```

## Reel đã lưu

[Mở reel trên Facebook](https://www.facebook.com/share/r/1AC5rpm6BX/), của trang **Graphic Stuzo**, tên *Trending SFX Part 3*. Dài 14 giây, giới thiệu **5 tiếng** để làm reel cuốn hơn.

## Cách nhanh: làm ngay trên web

Mở [Công cụ](#cong-cu), dán link, bấm **Lấy video**. Web tự gợi ý chỗ cắt theo hình, rồi bạn sửa lại trên dải thời gian:

1. **Chọn đoạn.** Vuốt ngang để xem hết dải. Chạm một đoạn rồi kéo hai mép hoặc bấm mũi tên để chỉnh. **Cắt tại vạch** để chia đôi, tick nhiều đoạn rồi **Gộp** để nối. Đoạn nào ưng thì bấm 🔓 để khoá, không lỡ tay sửa được nữa.
2. **Bỏ nhạc nền** nếu tiếng bị nhạc đè. AI chạy ngay trong trình duyệt, nên dùng máy tính.
3. **Tạo MP3** cho các đoạn đã tick. Không tick đoạn nào thì tạo hết. Cần cả hình thì bấm **Lấy cả video**.

Link đã dán được giữ ở mục **Link đã lưu** ngay dưới công cụ.

- Chỉ lấy được video **công khai**, dài tối đa 3 phút. Video dài hơn, tới 5 phút, thì chỉ lấy được tiếng.
- Facebook hay đổi cách chặn, nên có lúc web không lấy được. Khi đó dùng file `.bat` bên dưới.

## Cách dự phòng: file .bat trên máy tính

Có công cụ riêng chạy trên Windows: **tai-va-tach-sfx.bat**, nút tải ở phần file đính kèm của bài. Dán link reel, máy tự tải tiếng rồi cắt thành từng file.

```luong
🔗 | Dán link reel | Facebook, TikTok hoặc YouTube
⬇️ | Tải MP3 | yt-dlp
✂️ | Cắt chỗ im lặng | FFmpeg
🎧 | Trang nghe thử | Bấm nghe từng tiếng
```

**Cài một lần**, trong PowerShell:

```powershell
winget install yt-dlp.yt-dlp
winget install Gyan.FFmpeg
```

Hai dòng này cài công cụ tải video và công cụ xử lý âm thanh, đều miễn phí. Windows có thể hỏi lại khi mở file tải từ mạng, bấm *More info* rồi *Run anyway*. Cài xong **đóng cửa sổ rồi mới mở** file `.bat`.

**Dùng:** bấm đúp file `.bat`, chọn `1`, dán link ([reel đã lưu](https://www.facebook.com/share/r/1AC5rpm6BX/)). Kết quả nằm ở `Downloads\SFX`:

```manhinh
= Downloads › SFX › reel_20261230-133634
- goc.mp3 | cả đoạn tiếng của reel
- sfx-01.mp3 | bắt đầu 0,48 giây, dài 0,37 giây
- sfx-02.mp3 | bắt đầu 1,98 giây, dài 0,23 giây
- nghe-thu.html | mở ra nghe từng tiếng
- danh-sach.csv | mốc giờ của từng tiếng
- NGUON.txt | link reel
```

### Khi cắt chưa đúng

| Thấy | Làm |
|---|---|
| Hai tiếng dính vào nhau | Chọn `2`, nhập `-30` |
| Một tiếng bị cắt vụn | Chọn `2`, nhập `-45` |
| Chỉ ra một đoạn dài | Reel có nhạc nền hoặc giọng nói liên tục. Nghe `goc.mp3`, chọn `3` rồi tự nhập mốc giờ, ví dụ `1.2-1.9, 0:03.5-0:04.1` |
| Không tải được | Chọn `4` để cập nhật yt-dlp. Vẫn lỗi thì tải video bằng tay, rồi chọn `3` ở menu đầu và kéo thả file vào |

Công cụ cắt theo **chỗ im lặng**. Tiếng bị nhạc hoặc giọng nói đè lên thì file `.bat` không bóc riêng được, hãy dùng nút **Bỏ nhạc nền** trên web.

> Tiếng trong reel là của người đăng hoặc của thư viện họ dùng. Nghe để học và thử thì được. Video đăng lên kiếm tiền thì nên tìm tiếng tương tự ở các nguồn miễn phí bên dưới.

## SFX là gì

SFX (sound effects) là tiếng động ngắn: tiếng "vụt" khi chuyển cảnh, tiếng "ting" khi hiện đáp án. Nó giúp người xem **biết chỗ nào quan trọng**.

| Loại | Nghe như | Đặt ở đâu |
|---|---|---|
| Whoosh | Vụt | Chuyển cảnh, chữ bay vào |
| Pop | Bụp nhẹ | Icon, gạch đầu dòng hiện ra |
| Ding | Ting | Đáp án đúng, ý chính |
| Click / typing | Lách cách | Quay màn hình, gõ code |
| Riser | Âm cao dần | Trước khi tiết lộ điều gì đó |
| Boom | Đùng trầm | Con số gây bất ngờ |

## Nguồn miễn phí để tải

| Nguồn | Giấy phép | Ghi chú |
|---|---|---|
| [Pixabay](https://pixabay.com/sound-effects/) | Dùng cho video kiếm tiền, không cần ghi nguồn | Nhiều, dễ tìm |
| [Mixkit](https://mixkit.co/free-sound-effects/) | Dùng cho video kiếm tiền, không cần ghi nguồn | Không cần tài khoản |
| [Freesound](https://freesound.org) | **Mỗi file một kiểu** | Tránh file ghi *NonCommercial* nếu video kiếm tiền |
| Thư viện âm thanh trong YouTube Studio | Dành cho video YouTube | Chưa rõ có dùng trên TikTok được không, nên chỉ dùng cho YouTube |

Giấy phép có thể đổi, mở lại trang giấy phép trước khi dùng cho video quan trọng.

## Ví dụ: video 30 giây "Vì sao web sập lúc flash sale?"

```lotrinh
0 giây | Boom | Chữ "Web sập!" hiện ra
4 giây | Whoosh | Chuyển sang sơ đồ
8 giây | Pop, pop, pop | Từng người dùng xuất hiện
18 giây | Riser | Server nóng dần
22 giây | Ding | Hiện cách giải quyết
```

## Mẹo

- SFX nhỏ hơn giọng nói. Nghe thấy rõ quá là đang to quá.
- Một video 30 giây chỉ cần khoảng 5–8 tiếng.
- Chọn **một bộ 8–10 tiếng dùng mãi** để kênh có chất riêng.

## Việc cần làm

- [ ] Dán reel đã lưu vào [Công cụ](#cong-cu), nghe thử và đổi tên các tiếng hay
- [ ] Tải bộ 10 tiếng, đặt tên rõ: `whoosh-ngan.mp3`, `ding-dung.mp3`
- [ ] Ghi link và giấy phép từng file vào một file `NGUON.txt`
- [ ] Dùng thử cho video có [nhân vật 3D Thắng](#yt-nhan-vat-3d/nhan-vat-3d-thang)

---

**Công cụ dùng trong bài:** [yt-dlp](https://github.com/yt-dlp/yt-dlp) · [FFmpeg](https://ffmpeg.org)
