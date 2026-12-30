---
title: "Python cơ bản cho người biết Java"
channel: "HowKteam"
source: https://www.youtube.com/playlist?list=PL33lvabfss1xczCv2BA0SaNJHu_VXsFtg
length: "36 video"
saved: 2026-12-30
---

# Python cơ bản cho người biết Java

Bản đồ học cho danh sách phát 36 video của HowKteam. Phần này dựa trên tên từng bài và kiến thức Python chung, **không phải tóm tắt lời giảng** trong video.

## Tóm tắt

Bạn đã biết Java nên không cần học lại biến, vòng lặp, điều kiện. Dành thời gian cho năm thứ Python làm khác Java: list và dict, cách đọc file, hàm có tham số linh hoạt, lambda và yield.

## Xem bài nào

| Bài | Nội dung | Gợi ý |
|---|---|---|
| 1 đến 4 | Giới thiệu, cài đặt, chạy file, comment | Chỉ xem bài 2 và 3 |
| 5 đến 11 | Biến, số, chuỗi | Xem nhanh, chú ý cắt chuỗi và f-string |
| 12, 13 | List | **Xem kỹ** |
| 14 đến 16 | Tuple, hashable, set | Xem nhanh |
| 17, 18 | Dict | **Xem kỹ** |
| 19 | Đọc ghi file | **Xem kỹ** |
| 20 | Iteration | Xem nhanh |
| 21 đến 27 | Nhập xuất, điều kiện, vòng lặp | Lướt |
| 28 đến 32 | Hàm, tham số, packing, return | **Xem kỹ** bài 29 và 30 |
| 33 đến 35 | yield, lambda, functional tools | **Xem kỹ** |
| 36 | Đệ quy | Bỏ qua được |

## So với Java

| Java | Python |
|---|---|
| `List<String> ds = new ArrayList<>()` | `ds = []` |
| `Map<String,Integer> m = new HashMap<>()` | `m = {}` |
| `m.getOrDefault(k, 0)` | `m.get(k, 0)` |
| `ds.stream().filter(x -> x > 0).map(x -> x * 2).toList()` | `[x * 2 for x in ds if x > 0]` |
| `for (int i = 0; i < 10; i++)` | `for i in range(10):` |
| `null`, `&&`, `!` | `None`, `and`, `not` |
| `try / catch / finally` | `try / except / finally` |
| `try (var f = ...)` | `with open(...) as f:` |
| `this` | `self`, phải ghi rõ trong tham số |

## Dễ nhầm

- Khối lệnh dùng thụt dòng, không dùng ngoặc nhọn.
- `==` so sánh giá trị, `is` so sánh cùng một đối tượng. Ngược với thói quen `equals` của Java.
- Không dùng list hoặc dict làm giá trị mặc định của tham số. Nó bị dùng chung giữa các lần gọi.
- `/` luôn ra số thực, chia lấy nguyên là `//`.

## Danh sách này còn thiếu gì

Theo tên bài, chuỗi này chưa có venv, pip, class, exception, type hint và gọi HTTP. Đây đều là thứ cần ở chặng 1, nên học thêm trong phần Thực hành của ô "Python cho người biết Java".

## Đọc xong thử viết

Đọc file CSV chi tiêu, gom vào dict theo nhóm rồi in tổng. Viết được đoạn này là đủ để sang phần gọi API.
