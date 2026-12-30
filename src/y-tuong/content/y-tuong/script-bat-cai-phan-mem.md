```sosanh
= Cài máy mới
Làm tay | Chạy một file .bat
Mở 10 trang web để tải | Nháy đúp `cai-may.bat`
Bấm Next liên tục | Tự cài, đi pha cà phê
Tự đặt JAVA_HOME rồi quên | Đặt sẵn trong script
Không nhớ lần trước cài gì | Danh sách nằm trong file
```

## Vấn đề

Mỗi lần cài máy mới hoặc cài lại phải tải từng phần mềm, bấm Next, chọn đường dẫn, rồi tự đặt biến môi trường.

## Chọn bộ cần cài

```manhinh
= cai-may.bat
- 1. Bộ dev Java | JDK 21, IntelliJ, Git
- 2. Bộ hằng ngày | Chrome, Zalo, 7-Zip
- 3. Cài cả hai | 
- 4. Cập nhật mọi thứ | winget upgrade
# Đang cài
[x] Git | đã có, bỏ qua
[x] JDK 21 | xong
[ ] IntelliJ IDEA | đang cài…
```

## Cách hoạt động

Windows 10/11 có sẵn **winget**, trình cài phần mềm bằng dòng lệnh của Microsoft. Script chỉ là danh sách các lệnh winget, cộng thêm kiểm tra "đã có chưa".

```luong
📋 | Đọc danh sách | Mỗi phần mềm một mã
🔎 | Đã có chưa? | Có rồi thì bỏ qua
⬇️ | winget cài | Không hỏi, không bấm Next
📝 | Ghi log | Cái nào lỗi thì biết ngay
```

## Script mẫu

```bat
@echo off
setlocal
set LOG=%~dp0cai-dat.log
echo ==== %date% %time% ==== >> "%LOG%"

call :cai Git.Git
call :cai EclipseAdoptium.Temurin.21.JDK
call :cai JetBrains.IntelliJIDEA.Community
call :cai Google.Chrome
call :cai 7zip.7zip
echo Xong. Xem chi tiet trong cai-dat.log
pause
exit /b

:cai
winget list -e --id %1 >nul 2>&1
if %errorlevel%==0 (
  echo [CO ROI] %1
  exit /b
)
echo [DANG CAI] %1
winget install -e --id %1 --silent --accept-package-agreements --accept-source-agreements
if errorlevel 1 (echo LOI %1 >> "%LOG%") else (echo OK %1 >> "%LOG%")
exit /b
```

Tìm mã của phần mềm khác bằng `winget search ten-phan-mem`. Mã có thể đổi, nên thử lại trước khi dùng cho máy mới.

## Sao chép từ máy cũ sang máy mới

Winget xuất được danh sách phần mềm đang có:

```bat
winget export -o phan-mem.json
winget import -i phan-mem.json --accept-package-agreements --accept-source-agreements
```

## Lưu ý

- **Không dùng `setx PATH "%PATH%;..."`.** `setx` cắt chuỗi ở 1024 ký tự nên có thể làm hỏng PATH. Đặt `JAVA_HOME` bằng `setx` thì được; PATH thì để bộ cài tự thêm.
- Đặt biến xong phải mở cửa sổ lệnh **mới** mới thấy.
- Viết chữ trong `.bat` **không dấu** để không bị lỗi font.
- Máy công ty có thể chặn winget, hỏi IT trước. Gói nào winget không có thì dùng Chocolatey hoặc tải tay.

## Xong khi

- [ ] Chạy trên máy ảo Windows sạch, không phải bấm gì
- [ ] Chạy lần hai: mọi thứ báo "đã có"
- [ ] File nằm trong một repo để máy nào cũng lấy được

Có thể thành một nút trong [công cụ kỹ thuật All in 1](#yt-may-tinh/cong-cu-ky-thuat-may-tinh-all-in-1).

---

**Tài liệu tham khảo:** [WinGet](https://learn.microsoft.com/en-us/windows/package-manager/winget/) · [winget export](https://learn.microsoft.com/en-us/windows/package-manager/winget/export) · [winget import](https://learn.microsoft.com/en-us/windows/package-manager/winget/import)

Bài tự ghi, không chép từ một bài có sẵn. Các link trên là tài liệu của nhà phát hành để tra thêm.
