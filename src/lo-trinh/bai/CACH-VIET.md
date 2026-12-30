# Cách viết bài học cho Lộ trình AIE

Mỗi bài là một file `<id>.md`, ví dụ `1c.md`. Viết xong thì thêm `'1c': số phút` vào `BAI` trong `trang.html`.

- Mỗi `## Tên bước` là một màn hình, chỉ nói một ý. Bước 1 mở bằng một tình huống thật.
- Bước cuối đặt tên đúng là `## Kiểm tra`, chỉ gồm câu hỏi. Đúng từ 80% thì mục được đánh dấu xong.
- Hình minh hoạ viết như `src/y-tuong/HINH.md`.
- Câu trả lời sai lần đầu được hỏi lại sau 1, 3, 7 ngày. Câu được nhớ theo **thứ tự trong file**, nên câu mới thêm vào cuối.

| Khối | Dùng để | Cách viết |
|---|---|---|
| `hoi` | Câu hỏi chọn đáp án | `? câu hỏi`, `+ đáp án đúng :: vì sao`, `- đáp án sai :: vì sao`. Thứ tự hiện được trộn |
| `chay` | Ô Python chạy được | Code, rồi tuỳ chọn `--- kiểm` (các dòng assert, có `_ra` là chữ đã in, `_code` là code), `--- gợi ý`, `--- đáp án`, `--- file ten.csv` |
| `javapy` | Java cạnh Python | Hai đoạn ngăn bằng `---` |
| `mophong` | Mô phỏng bấm được | Dòng 1 là tên: `token`, `tien`, `doan`, `nhiet`, `nho`, `gui-lai`. Dòng sau là lời dẫn |
| `tuluan` | Câu tự viết, chép sang Claude chấm | Câu hỏi, `---`, bài mẫu. Mỗi bài tối đa một khối |

Ô `chay` chỉ có thư viện chuẩn của Python, không gọi mạng được. Số liệu trong mô phỏng phải ghi rõ là minh hoạ.

**Độ dài các lựa chọn:** đáp án đúng không được luôn là câu dài nhất, nếu không người học đoán được mà không cần hiểu. Mỗi câu nên có ít nhất một lựa chọn sai dài bằng hoặc hơn đáp án đúng.

**Nguồn:** ngay trước `## Kiểm tra` có dòng `**Nguồn:**` kèm link trang tài liệu đã tra và `**Học thêm:**`. Không có nguồn cụ thể thì ghi rõ là bài tự soạn.
