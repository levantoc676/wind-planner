## AWS Emulator là gì

Công cụ **chính chủ của Amazon** (ra mắt tháng 11/2026) để giả lập API của AWS ngay trên máy tính. AWS CLI, AWS SDK và coding agent gửi request tới một endpoint HTTPS local (`https://127.0.0.1:9297`) thay vì lên cloud.

- Không cần tài khoản AWS, resource tạo ra **không bao giờ** đi tới tài khoản thật → không lo hoá đơn.
- Không có phí dịch vụ.
- Mã nguồn công khai trên GitHub (giấy phép CC0), được viết hoàn toàn bởi AI agent.
- Hỗ trợ khoảng **438 API model, hơn 200 dịch vụ** (S3, DynamoDB, SQS…). AWS công bố "fidelity score" cho từng dịch vụ.
- Viết bằng Rust, chạy offline.

```luong
= Request đi đâu
☕ | App Java | Dùng AWS SDK như bình thường
🔀 | `endpointOverride` | Trỏ về 127.0.0.1:9297
💻 | AWS Emulator | Trả lời ngay trên máy
🚫 | AWS thật | Không bị gọi tới, không tính tiền
```

## Đã kiểm chứng tin trên Facebook (Hỏi Dân IT)

**Đúng:** không cần tài khoản, không tốn tiền, dùng SDK/CLI quen thuộc, mã nguồn trên GitHub.

**Nói quá / thiếu:**
- "Không cần sửa code" → vẫn phải **đặt endpoint URL** và dùng **credentials do emulator sinh ra** (thường chỉ là config / biến môi trường).
- Không giả lập toàn bộ cloud, chỉ API. API chưa hỗ trợ trả về **HTTP 501**.
- AWS vẫn khuyên test đầy đủ (ứng dụng + bảo mật) trên AWS thật trước khi lên production.
- **Windows / macOS:** phải tự build Docker image từ Dockerfile trong docs (AWS không phát hành image sẵn). Linux cài bằng gói RPM / Debian.

```sosanh
Thử bằng emulator là đủ | Phải thử trên AWS thật
Tạo bucket, đọc ghi file S3 | Quyền IAM, chính sách bảo mật
Gửi nhận tin SQS | Mạng VPC, tốc độ thật
Đọc ghi DynamoDB | Giới hạn, chi phí
Chạy test trong CI | Kiểm tra lần cuối trước khi lên production
```

## So với LocalStack

Repo mã nguồn mở của LocalStack đã bị **archive từ 23/3/2026**; bản LocalStack hiện tại cần tài khoản + auth token. → Đáng chuyển sang thử AWS Emulator.

## Cách dùng nhanh

1. Cài: Linux dùng gói RPM/DEB; Windows thì cài Docker rồi build image theo docs.
2. Chạy `aws-emulator` → tự sinh credentials, config, chứng chỉ vào `~/.aws/emulator/9297/`.
3. Trỏ công cụ vào emulator:
   ```bash
   export AWS_SHARED_CREDENTIALS_FILE=~/.aws/emulator/9297/emulator_credentials
   export AWS_CONFIG_FILE=~/.aws/emulator/9297/config
   aws sts get-caller-identity   # account 000000000000
   aws s3 mb s3://local-getting-started
   ```
4. Với Java (AWS SDK for Java): cấu hình `endpointOverride` tới `https://127.0.0.1:9297` để test S3 / DynamoDB / SQS hoàn toàn local.

```manhinh
= Kết quả cần thấy
# Terminal
- `aws sts get-caller-identity` | 000000000000
- `aws s3 ls` | local-getting-started
! Số tài khoản khác 000000000000 là đang trỏ vào AWS thật, dừng lại
```

## Nguồn
- [AWS News Blog – Test your applications against AWS locally with AWS Emulator](https://aws.amazon.com/blogs/aws/test-your-applications-against-aws-locally-with-aws-emulator/)
- [Trang sản phẩm AWS Emulator](https://aws.amazon.com/products/developer-tools/emulator/)
- [The New Stack](https://thenewstack.io/aws-emulator-ai-agents/) · [The Register](https://www.theregister.com/a/5309251)
