Nguồn: bộ ảnh "Want all 21 links?" của Trinh Hao IT (TikTok @itlamcontent.th). Ý chính: thay vì để AI tự nghĩ giao diện (ra kiểu "AI slop" chung chung), hãy **đưa cho nó mẫu thật** – một website, một file DESIGN.md, hay component dựng sẵn.

> Link có ghi chú "(tự tìm)" là mình chưa kiểm tra được địa chỉ chính xác – gõ tên trên Google.

## 1. Lấy cảm hứng từ thiết kế thật
Dán website vào Claude và nói: *"Hãy làm giao diện của tôi giống thế này."*

| Công cụ | Dùng để | Link |
|---|---|---|
| Minimal Gallery | Website chọn lọc, gu đẹp | https://minimal.gallery |
| Kage | Chọn thiết kế → copy thành prompt cho agent | (tự tìm) |
| AppShot Gallery | 821 app mobile thật | (tự tìm) |
| Component Gallery | 2.671 ví dụ từ 95 design system thật | https://component.gallery |

## 2. File phong cách cho AI (DESIGN.md)
DESIGN.md = file Markdown mô tả màu, font, spacing, component. Đặt ở gốc project (cạnh CLAUDE.md) → Claude làm theo đúng phong cách đó.

| Công cụ | Dùng để | Link |
|---|---|---|
| DESIGN.md | Design system dạng file Claude đọc được | (tự tìm) |
| Refero Styles | 2.000+ style site thật dạng DESIGN.md, có MCP | https://styles.refero.design |
| Jiro | Duyệt thiết kế → copy prompt | (tự tìm) |
| VibePrompt | Prompt sẵn cho pricing, hero, dashboard | (tự tìm) |

## 3. Dựng landing page nhanh
| Công cụ | Dùng để | Link |
|---|---|---|
| 21st.dev | 12.000+ component, agent cài bằng 1 lệnh | https://21st.dev |
| shadcn/ui | Component sạch, copy vào và sở hữu code | https://ui.shadcn.com |
| Aceternity UI | 200+ phần có animation cho landing page | https://ui.aceternity.com |
| Magic UI | 150+ component animation miễn phí | https://magicui.design |

## 4. Animation & hiệu ứng
| Công cụ | Dùng để | Link |
|---|---|---|
| Motion Primitives | Phần tử animation, copy là xong | https://motion-primitives.com |
| Kinetics | Hiệu ứng spring (CSS/React + prompt cho AI) | (tự tìm) |
| MicroKit UI | 49 hiệu ứng hover/click nhỏ | (tự tìm) |
| Anime.js | Thư viện animation nhẹ | https://animejs.com |

## 5. Hiệu ứng "nhìn đắt tiền"
| Công cụ | Dùng để | Link |
|---|---|---|
| mapcn | Bản đồ React (marker, route) cài 1 lệnh | https://mapcn.dev |
| Uiverse | Nút, toggle… cộng đồng làm, copy được | https://uiverse.io |
| Liquid Glass | Hiệu ứng kính kiểu Apple cho web | (tự tìm) |

## 6. Minh hoạ & icon 3D
| Công cụ | Dùng để | Link |
|---|---|---|
| Kitbitz | 2.000+ minh hoạ vẽ tay miễn phí (CC0) | (tự tìm) |
| 3dicons | 1.440+ icon 3D | https://3dicons.co |

## Cách áp dụng cho project của mình
- Wind / web Power BI / Claude Study Atlas: chọn 1 style trên Refero Styles → lưu DESIGN.md vào repo → nhắc Claude đọc trước khi sửa giao diện.
- Cần section cụ thể (hero, pricing) → lấy từ 21st.dev / shadcn thay vì bảo AI viết từ đầu.
