```luong
= Dán link là tải
📄 | Mở file .bat | Nháy đúp
🔢 | Chọn số | 1 là video, 2 là MP3
🔗 | Dán link | Video hoặc playlist
📁 | Có file | Trong `Downloads\YouTube`
```

## Vấn đề

Các web tải YouTube (y2mate, savefrom…) đầy quảng cáo, popup, dễ dính link độc.

## Menu của công cụ

```manhinh
= youtube-downloader.bat
- 1. Tải video MP4 | chất lượng tốt nhất
- 2. Tải MP3 | một bài
- 3. Tải cả playlist ra MP3 | có đánh số
- 4. Tải cả playlist ra MP4 | thư mục riêng
- 5. Cập nhật yt-dlp | khi bị lỗi
- 6. Mở thư mục chứa file | 
> [Chọn số rồi Enter]
```

## Cài một lần

Mở PowerShell, chạy hai dòng:

```
winget install yt-dlp.yt-dlp
winget install Gyan.FFmpeg
```

| Phần mềm | Làm gì | Dung lượng |
|---|---|---|
| **yt-dlp** | Tải video từ link | Vài chục MB |
| **FFmpeg** | Ghép hình với tiếng, đổi sang MP3 | Vài trăm MB |

Cả hai không chạy ngầm nên không làm nặng máy. Sau đó tải file `youtube-downloader.bat` ở đầu bài và nháy đúp.

> Windows báo "Windows protected your PC" thì bấm **More info → Run anyway**. File `.bat` là chữ thường, mở bằng Notepad để đọc trước khi chạy.

## Không tải được thì làm gì

| Hiện tượng | Cách xử lý |
|---|---|
| Trước tải được, giờ báo lỗi | Chọn **5** để cập nhật. YouTube hay thay đổi nên đây là lỗi phổ biến nhất |
| `yt-dlp is not recognized` | Đóng cửa sổ, mở lại. Vẫn lỗi thì cài lại bằng winget |
| Có hình mà không có tiếng | Chưa cài FFmpeg |
| Video riêng tư hoặc giới hạn tuổi | Công cụ này không hỗ trợ |

## Dùng cho việc gì là ổn

```sosanh
Nên tránh | Dùng được
Lấy nhạc, clip của người khác đưa vào kênh | Video của chính mình
Đăng lại video của người khác | Video có giấy phép Creative Commons
 | Video chủ kênh cho phép tải
```

- Điều khoản YouTube không cho tải video khi không có nút tải hoặc chưa được phép.
- Video của chính mình: lấy bản gốc trong **YouTube Studio → Nội dung → ⋮ → Tải xuống**.
- Nhạc nền cho kênh: lấy ở Thư viện âm thanh của YouTube Studio.

## Gỡ bỏ

```
winget uninstall yt-dlp.yt-dlp
winget uninstall Gyan.FFmpeg
```

---

**Tài liệu tham khảo:** [yt-dlp](https://github.com/yt-dlp/yt-dlp)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
