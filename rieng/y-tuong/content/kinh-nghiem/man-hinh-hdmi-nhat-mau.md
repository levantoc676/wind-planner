## Vì sao bị nhạt?

Nguyên nhân thường gặp nhất là **dải màu RGB (RGB range)** bị đặt sai:

- **Full RGB (0–255)**: chuẩn cho màn hình máy tính.
- **Limited RGB (16–235)**: chuẩn video/TV.

Khi cắm **HDMI**, nếu độ phân giải trông "kiểu TV" (1080p, 4K theo chuẩn CEA) thì driver hay tự coi màn hình là **tivi** và xuất **Limited**, trong khi màn hình lại hiểu là **Full**. Kết quả: màu đen thành xám, màu trắng không sáng hết, hình nhạt và thiếu tương phản. DisplayPort hầu như không gặp lỗi này.

Nếu lệch theo chiều ngược lại (máy xuất Full, màn hình hiểu Limited) thì vùng tối bị đen kịt, mất chi tiết.

> Trong NVIDIA Control Panel, mục *Connector* hiện **HDMI - HDTV** là dấu hiệu driver đang coi màn hình như tivi.

## Bước 1 – Chỉnh trên card đồ hoạ

**NVIDIA**
NVIDIA Control Panel → *Display → Change resolution* → mục 3 chọn **Use NVIDIA color settings**:

| Mục | Nên chọn |
|---|---|
| Output color format | **RGB** |
| Output dynamic range | **Full** |
| Output color depth | 8 bpc (hoặc cao nhất có) |

Làm lần lượt cho **từng màn hình** (chọn màn hình ở mục 1).

**AMD**: Adrenalin → *Display* → **Pixel Format** = **RGB 4:4:4 Full RGB**.

**Intel**: Intel Graphics Command Center → *Display → Color* → **Quantization Range** = **Full**.

**Linux (Xorg)**:
```bash
xrandr --output HDMI-1 --set "Broadcast RGB" "Full"
```

## Bước 2 – Nếu card đã để Full mà vẫn nhạt

1. **Black Level trên OSD màn hình**: phía màn hình phải khớp với card. Màn LG: *Settings → Picture → Picture Adjust → Black Level* = **High** (High = Full, Low = Limited).
2. **HDR của Windows**: *Settings → System → Display → Use HDR*. Màn HDR400 giá rẻ bật HDR thì desktop thường nhạt, không dùng thì tắt.
3. **Picture Mode**: để **Custom/Gamer**, tránh Reader, Eye care, sRGB (một số máy khoá độ bão hoà thấp).
4. **Night light và ICC profile**: tắt Night light; vào *Color Management* xem có profile lạ không.
5. **Sau khi cập nhật driver / cắm lại cáp**: NVIDIA đôi khi tự đưa về Limited, nên kiểm tra lại.

## Kiểm tra nhanh

Mở ảnh test **Lagom black level test**: thấy rõ các ô từ gần đen tới đen và nền đen thật sự đen (không xám) là đúng.
