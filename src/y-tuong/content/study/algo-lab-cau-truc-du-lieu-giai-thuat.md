**Link:** [byte-sized-algorithms.vercel.app](https://byte-sized-algorithms.vercel.app/#/big-o/3), tên khoá *Algo Lab*, 86 bài ngắn, mỗi bài đi từng bước kèm sơ đồ động.

**Đang học:** chương 1, ký hiệu Big-O.

> Trang cần bật JavaScript, nên xem trên máy tính để sơ đồ hiện rõ.

## Chương 1 đang học: Big-O trong 5 phút

Big-O trả lời một câu: **dữ liệu tăng gấp 10 thì thời gian tăng gấp mấy?** Nó không nói chạy mất bao nhiêu giây.

```manhinh
= Số bước khi có 1.000 phần tử
~ O(1) lấy theo chỉ số | 1 | 1
~ O(log n) tìm nhị phân | 3 | khoảng 10
~ O(n) duyệt một lượt | 12 | 1.000
~ O(n log n) sắp xếp tốt | 30 | khoảng 10.000
~ O(n²) hai vòng lặp lồng | 100 | 1.000.000
```

Thanh chỉ để so nhanh chậm, không đúng tỉ lệ, vì vẽ đúng thì 4 thanh đầu gần như biến mất.

| Nhìn thấy trong code | Thường là | Ví dụ Java |
|---|---|---|
| Lấy theo chỉ số, `map.get` | O(1) | `list.get(5)`, `map.get(key)` |
| Mỗi bước bỏ đi một nửa | O(log n) | `Collections.binarySearch` |
| Một vòng lặp | O(n) | `list.contains(x)` |
| Sắp xếp | O(n log n) | `list.sort(...)` |
| Vòng lặp trong vòng lặp | O(n²) | So mọi cặp phần tử |

**Bẫy hay gặp:** gọi `list.contains()` trong vòng lặp nhìn như O(n) nhưng thật ra O(n²).

```sosanh
O(n²): hỏi List | O(n): hỏi HashSet
`if (list.contains(x))` | `if (set.contains(x))`
10.000 phần tử: tới 100 triệu lần so | 10.000 phần tử: khoảng 10.000 lần hỏi
```

## Lộ trình 14 chương, chia theo mức cần thiết

```lotrinh
Đợt 1 | Bắt buộc · 32 bài | Nền tảng (4), Mảng và chuỗi (10), Băm (5), Ngăn xếp và hàng đợi (7), Danh sách liên kết (6)
Đợt 2 | Hay hỏi · 35 bài | Sắp xếp và tìm kiếm (8), Cây (8), Heap (6), Đồ thị (13)
Đợt 3 | Nâng cao · 19 bài | Quay lui (4), Tham lam (3), Quy hoạch động (8), Bit (3), Bài toán khó (1)
```

Thứ tự này hơi khác trang gốc: đưa **Băm** lên sớm vì dev Java dùng `HashMap` hằng ngày và phỏng vấn hỏi nhiều.

| Chương | Số bài | Gặp ở đâu khi đi làm |
|---|---|---|
| 1. Nền tảng | 4 | Big-O, bộ nhớ và con trỏ, đệ quy, chia để trị |
| 2. Mảng và chuỗi | 10 | Xử lý danh sách, cắt chuỗi, cửa sổ trượt |
| 3. Danh sách liên kết | 6 | Ý tưởng bên trong LRU cache |
| 4. Ngăn xếp và hàng đợi | 7 | Undo, call stack, hàng đợi công việc |
| 5. Băm | 5 | `HashMap`, đếm, bỏ trùng |
| 6. Cây | 8 | Index trong database, cây thư mục |
| 7. Heap | 6 | Top 10 bán chạy, hàng đợi ưu tiên |
| 8. Đồ thị | 13 | Đường đi, phụ thuộc giữa các module |
| 9. Sắp xếp và tìm kiếm | 8 | `ORDER BY`, tìm nhị phân |
| 10. Tham lam | 3 | Xếp lịch họp |
| 11. Quay lui | 4 | Sinh tổ hợp, giải sudoku |
| 12. Quy hoạch động | 8 | Bài toán ba lô, so sánh hai chuỗi |
| 13. Thao tác bit | 3 | Cờ quyền, tối ưu bộ nhớ |
| 14. Bài toán khó | 1 | Tổng hợp |

## Kế hoạch: 4 bài mỗi tuần, khoảng 5 tháng

```manhinh
= Một tuần mẫu
# Trong tuần, mỗi buổi 30 phút
[x] Thứ 2: bài 1, xem sơ đồ và ghi 3 dòng
[x] Thứ 3: bài 2
[ ] Thứ 5: bài 3
[ ] Thứ 6: bài 4
# Cuối tuần, 60 phút
[ ] Tự viết lại 2 bài bằng Java, không nhìn
[ ] Làm 1 bài tương tự trên LeetCode mức Easy
```

86 bài chia 4 bài một tuần là 22 tuần. Chỉ cần đi phỏng vấn backend thì học xong **đợt 1 và phần Cây, Sắp xếp** là đã đủ cho phần lớn câu hỏi.

## Mỗi bài học theo 4 bước

```luong
👀 | Đoán trước | Nhìn đề, đoán cách làm và Big-O
▶️ | Xem sơ đồ | Bấm từng bước, dừng ở chỗ đoán sai
⌨️ | Viết bằng Java | Không nhìn lại
🗣️ | Nói Big-O | Cả thời gian lẫn bộ nhớ, kèm lý do
```

## Bài thử đầu tiên

Cho danh sách mã đơn hàng, tìm mã xuất hiện **hai lần**. Viết hai cách:

```java
// Cách 1: O(n²)
for (int i = 0; i < ma.size(); i++)
    for (int j = i + 1; j < ma.size(); j++)
        if (ma.get(i).equals(ma.get(j))) return ma.get(i);

// Cách 2: O(n) thời gian, đổi lại tốn O(n) bộ nhớ
Set<String> daGap = new HashSet<>();
for (String m : ma)
    if (!daGap.add(m)) return m;   // add trả về false khi đã có
```

Chạy với 100.000 mã rồi so thời gian. Thấy tận mắt sẽ nhớ Big-O lâu hơn đọc.

**Học tiếp:** chương Cây nối thẳng sang bài [SQL, Index và các loại Tree](#st-co-so-du-lieu/hoc-sql-index-tree).

## Nguồn

- [Algo Lab](https://byte-sized-algorithms.vercel.app/#/big-o/3). Danh sách chương và số bài lấy từ lần lưu ngày 24/11/2026. Phần giải thích, kế hoạch và code là viết thêm.
