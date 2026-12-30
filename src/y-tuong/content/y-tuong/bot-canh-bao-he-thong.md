```luong
= Lỗi tự tìm đến mình
🔥 | Có sự cố | Lỗi 5xx tăng, build hỏng, app sập
📈 | Nơi phát hiện | Grafana, GitHub Actions, Spring Boot
🤖 | Bot Telegram | Một bot, một nhóm riêng
👀 | Bạn vào xem | Bấm link mở đúng chỗ lỗi
```

## Vấn đề

Dự án chạy xong để đó, sập cũng không biết. Ngồi nhìn Grafana cả ngày thì không ai làm được. Hợp nhất với dự án **vé tàu Tết** hoặc **flash sale**.

```chat
= Nhóm "Cảnh báo dự án"
# 21:04
< 🔴 **[LỖI] order-service** // Tỷ lệ lỗi 5xx: 12% trong 5 phút (ngưỡng 5%)
[📈 Mở Grafana] [📜 Xem log]
# 21:11
< 🟢 **[ỔN LẠI] order-service** // Tỷ lệ lỗi về 0,3%. Kéo dài 7 phút.
```

Tin "ổn lại" quan trọng không kém tin báo lỗi: biết là đã hết để khỏi mở máy.

## Ba nguồn cảnh báo

### 1. Grafana (không cần code)

**Alerting → Contact points → Add contact point → Telegram**, điền token và chat_id của nhóm, bấm **Test**. Sau đó tạo alert rule, ví dụ tỷ lệ lỗi trong 5 phút:

```text
sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
  / sum(rate(http_server_requests_seconds_count[5m])) > 0.05
```

### 2. GitHub Actions khi build hỏng

```yaml
- name: Báo Telegram khi lỗi
  if: failure()
  run: |
    curl -s "https://api.telegram.org/bot${{ secrets.TG_TOKEN }}/sendMessage" \
      -d chat_id="${{ secrets.TG_CHAT }}" \
      --data-urlencode text="🔴 Build hỏng: $GITHUB_REPOSITORY $GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
```

### 3. Spring Boot

Gửi tin ở `@ControllerAdvice` khi gặp lỗi không lường trước, và sau mỗi lần chạy load test k6. Gửi bất đồng bộ để Telegram chậm không kéo chậm API.

## Chọn ngưỡng để không bị làm phiền

| Mức | Khi nào | Báo thế nào |
|---|---|---|
| 🔴 Nặng | App sập, lỗi trên 5% | Báo ngay, có tiếng |
| 🟡 Vừa | Phản hồi chậm hơn 1 giây trong 10 phút | Báo không tiếng (`disable_notification`) |
| ⚪ Nhẹ | Một lỗi lẻ | Chỉ ghi log |

Các con số là điểm bắt đầu, chỉnh lại theo dự án thật.

## Lưu ý

- Tạo **nhóm riêng** cho cảnh báo. chat_id của nhóm là số âm.
- Gom các lỗi giống nhau thành một tin. Telegram chỉ cho khoảng 20 tin mỗi phút vào một nhóm.
- Không gửi dữ liệu khách hàng hay mật khẩu trong nội dung lỗi.

## Xong khi

- [ ] Tắt thử một service, vài phút sau có tin 🔴, bật lại có tin 🟢
- [ ] Commit làm hỏng test thì có tin
- [ ] Chụp màn hình đưa vào README để kể khi phỏng vấn
