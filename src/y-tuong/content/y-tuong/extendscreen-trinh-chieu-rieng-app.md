# ExtendScreen – chiếu đúng một ứng dụng lên TV/máy chiếu

App miễn phí, mã nguồn trên GitHub:
- **Bản lưu của mình (fork):** https://github.com/levantoc676/ExtendScreen
- Bản gốc của tác giả: https://github.com/onvodo/ExtendScreen

> Fork chỉ lưu mã nguồn. File `.exe` build sẵn nằm ở mục Releases của bản gốc thì tải riêng về cất. Khi tác giả có cập nhật, vào bản fork bấm **Sync fork**.

Dung lượng chỉ khoảng 3.5MB, viết bằng Rust + WinUI 3 (chạy native trên Windows).

## Vấn đề
Khi thuyết trình bằng TV hay máy chiếu ở chế độ **Duplicate**, TV hiện y hệt màn hình laptop. Lỡ chuyển qua Excel tính lương, mở Messenger hoặc để lộ cả đống tab Chrome thì cả phòng đều thấy.

## Cách app giải quyết
Kết nối TV/máy chiếu → chọn **Extend** (Win + P) → mở ExtendScreen → chọn ứng dụng muốn chiếu. Màn hình ngoài tự hiện ứng dụng đó toàn màn hình, còn laptop vẫn là chỗ riêng để mở tài liệu, xem ghi chú hoặc làm việc khác mà người xem không thấy.

> Chiếu cái gì thì người ta chỉ thấy cái đó. Chiếu đúng thứ cần chiếu, giữ riêng phần còn lại.

**Ví dụ dễ hình dung:** TV giống tấm bảng đen, học sinh chỉ thấy những gì viết lên bảng. Laptop là bàn giáo viên, có giáo án và sổ điểm nhưng học sinh không nhìn thấy.

```sosanh
= Người xem thấy gì trên TV
Duplicate (chiếu y hệt) | ExtendScreen
Slide, rồi lộ tin nhắn Messenger | Chỉ có slide
Cả đống tab Chrome | Một cửa sổ đã chọn
File lương vừa mở nhầm | Vẫn là slide, file lương ở lại laptop
```

```luong
= Dùng trong 4 bước
🔌 | Cắm TV | Cáp HDMI hoặc không dây
⌨️ | Bấm Win + P | Chọn **Extend**
🖥️ | Mở ExtendScreen | Chọn đúng app cần chiếu
🎤 | Thuyết trình | Laptop vẫn là chỗ riêng
```

## Tính năng
- Chọn riêng Word, Excel, PowerPoint, PDF, Chrome… để chiếu, không chiếu toàn bộ desktop.
- Mỗi TV hoặc máy chiếu có thể gán một ứng dụng riêng.
- Kéo thả shortcut ứng dụng vào để thêm nhanh.
- Màn hình trình chiếu chỉ để xem, mọi thao tác vẫn làm trên laptop.
- Giao diện trình chiếu sạch, người xem không vô tình thấy thứ mình không định chia sẻ.

## Tình huống thực tế
1. **Thuyết trình với sếp:** TV chiếu slide, laptop mở ghi chú và trả lời tin nhắn đồng nghiệp.
2. **Kế toán trình bày báo cáo:** TV chiếu file báo cáo doanh thu, laptop mở thêm bảng lương và file đối chiếu để tra.
3. **Demo web cho khách:** chỉ đưa một cửa sổ Chrome lên TV, các tab khác ở lại laptop.
4. **Phòng có 2 màn hình:** TV chiếu slide, máy chiếu chiếu PDF hợp đồng.
5. **Đổi nội dung đang chiếu:** chọn Word trong ExtendScreen là TV chuyển sang Word ngay.

## "Rust + WinUI 3, native" nghĩa là gì
- **3.5MB**: rất nhẹ. Nhiều app Electron nặng 100–200MB.
- **Rust**: chạy nhanh, ít tốn RAM.
- **WinUI 3**: bộ giao diện chính chủ của Microsoft, trông giống Windows 11.
- **Native**: chạy thẳng trên Windows, mở gần như tức thì.

## Thử trước buổi thuyết trình

- [ ] Cắm đúng TV sẽ dùng, thử trước ít nhất 15 phút
- [ ] Bật **Không làm phiền** của Windows để thông báo không hiện lên
- [ ] Chuyển thử giữa 2 app, nhìn TV chứ không nhìn laptop
- [ ] Có sẵn file PDF phòng khi app lỗi

## Lưu ý
- Đây là app cá nhân, không phải của Microsoft. Tải từ mục **Releases** của đúng repo `onvodo/ExtendScreen`. SmartScreen có thể cảnh báo vì app chưa ký số.
- Muốn dùng trên máy công ty thì nên hỏi IT trước.
- Nếu chỉ chiếu PowerPoint thì **Presenter View** có sẵn đã làm được việc tương tự. ExtendScreen có ích hơn khi chiếu Excel, PDF, Chrome hoặc Word.
