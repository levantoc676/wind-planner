## Nguyên tắc

**Tách hệ điều hành và dữ liệu.** Ổ **C** chứa Windows và phần mềm, ổ **D** chứa dữ liệu của mình. Khi Windows hỏng phải cài lại, chỉ cần format C, dữ liệu ở D vẫn còn nguyên.

Hai ổ C và D là đủ. Chia ra nhiều ổ nhỏ chỉ khiến ổ nào cũng nhanh đầy.

```sosanh
= Khi Windows hỏng phải cài lại
Chỉ có ổ C | Có C và D
Phải cứu dữ liệu trước | Dữ liệu vẫn ở D
Format là mất hết | Chỉ format C
Mất cả buổi | Cài lại rồi làm tiếp
```

## Chia bao nhiêu

| Ổ cứng | Gợi ý |
|---|---|
| 1 ổ 256 GB | **Không chia**, dùng toàn bộ làm C. Dữ liệu để trên cloud hoặc ổ ngoài |
| 1 ổ 512 GB | C: **200–250 GB**, D: phần còn lại |
| 1 ổ 1 TB | C: **250–300 GB**, D: phần còn lại |
| 2 ổ (SSD + SSD/HDD) | Ổ SSD nhanh hơn làm C (không chia), ổ thứ hai làm D |

- Ổ C **không nên dưới ~150 GB**. Windows, các bản cập nhật, IDE, Docker và WSL chiếm chỗ rất nhanh (riêng file ổ ảo của Docker/WSL đã có thể lên vài chục GB).
- Luôn để C còn **ít nhất 15–20% trống** để máy chạy ổn định.

```manhinh
= Ổ ghi 512 GB, Windows hiện khoảng 476 GB
~ C: Windows, phần mềm, Docker | 48 | 230 GB
~ D: code, tài liệu, sao lưu | 52 | khoảng 246 GB
! Hãng tính 1 GB khác Windows nên số hiện ra nhỏ hơn, ổ không bị thiếu
```

## Gợi ý sắp xếp ổ D

```
D:\
├── Projects\      ← code (git clone vào đây)
├── Documents\     ← tài liệu
├── Downloads\
├── Media\         ← ảnh, video, nhạc
├── Setup\         ← file cài đặt, driver dự phòng
└── Backup\        ← kết quả pc-snapshot, bản sao lưu
```

**Chuyển thư mục người dùng sang D:** chuột phải vào *Documents* (hoặc *Downloads*, *Desktop*, *Pictures*) → *Properties → Location → Move…* → chọn thư mục tương ứng trên D. Windows sẽ tự chuyển file sang.

## Cách chia trên máy đang chạy Windows

1. Nhấn `Win + X` → **Disk Management** (hoặc chạy `diskmgmt.msc`).
2. Chuột phải ổ **C → Shrink Volume**, nhập dung lượng muốn tách ra (tính bằng MB, 1 GB = 1024 MB).
3. Chuột phải vùng **Unallocated** vừa tạo → **New Simple Volume** → chọn chữ D, định dạng **NTFS**.

**Lưu ý:**

- **Không xoá** các phân vùng *EFI System*, *Recovery* hay *OEM*: máy cần chúng để khởi động và khôi phục.
- Nếu Shrink chỉ cho tách được rất ít, nguyên nhân thường là các file hệ thống không di chuyển được. Tạm tắt ngủ đông (`powercfg /h off`), shrink xong thì bật lại (`powercfg /h on`). Cách khác là chia ổ ngay lúc cài Windows.
- Nên **sao lưu dữ liệu quan trọng** trước khi chia.
- Ổ đang bật **BitLocker** vẫn shrink được bình thường. Nhớ bật BitLocker cho cả ổ D.

```luong
= Các bước trong Disk Management
💾 | Sao lưu | Làm trước tiên
➗ | Shrink Volume | Chuột phải ổ C
⬛ | Unallocated | Vùng trống mới hiện ra
🆕 | New Simple Volume | Chọn chữ D, NTFS
```

## Chia ổ không phải là sao lưu

C và D nằm trên **cùng một ổ cứng vật lý**. Ổ cứng hỏng thì mất cả hai. Vẫn cần thêm bản sao lưu theo quy tắc **3-2-1**: 3 bản sao, trên 2 loại thiết bị, 1 bản để ở nơi khác (cloud).

```the
= Quy tắc 3-2-1
3️⃣ | 3 bản | Bản đang dùng và 2 bản sao
2️⃣ | 2 loại thiết bị | Ổ trong máy và ổ ngoài
1️⃣ | 1 bản ở nơi khác | Cloud, phòng khi cháy hoặc mất trộm
```

---

**Tài liệu tham khảo:** [Disk Management](https://support.microsoft.com/en-us/windows/experience/storage-filemanagement/disk-management-in-windows) · [Thu nhỏ một phân vùng](https://learn.microsoft.com/en-us/windows-server/storage/disk-management/shrink-a-basic-volume)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
