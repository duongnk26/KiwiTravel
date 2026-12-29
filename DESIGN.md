---
name: Sổ Ấn Kinh Kỳ
description: Men lam Huế trên sổ Bingo dành cho hai người cùng đi.
colors:
  nen: "#F3F6F7"
  the: "#FFFFFF"
  vien: "#D5DEE3"
  muc: "#14283A"
  muc-phu: "#52606D"
  lam: "#2B5C94"
  lam-nhat: "#E3ECF6"
  do-son: "#B8332B"
  do-nhat: "#F9E5E2"
  khoa: "#E4E8EA"
  khoa-chu: "#8A949C"
typography:
  display: {fontFamily: 'Source Serif 4 Variable, Georgia, "Times New Roman", serif', fontSize: 30px, fontWeight: 700, lineHeight: 1.4}
  headline: {fontFamily: 'Source Serif 4 Variable, Georgia, "Times New Roman", serif', fontSize: 24px, fontWeight: 700, lineHeight: 1.4}
  title: {fontFamily: 'Source Serif 4 Variable, Georgia, "Times New Roman", serif', fontSize: 20px, fontWeight: 600, lineHeight: 1.4}
  body: {fontFamily: 'Be Vietnam Pro, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontSize: 14px, fontWeight: 400, lineHeight: 1.4}
  label: {fontFamily: 'Be Vietnam Pro, sans-serif', fontSize: 12px, fontWeight: 700, lineHeight: 1.4}
rounded: {badge: 4px, card: 6px}
spacing: {tight: 4px, small: 8px, group: 12px, section: 16px}
components:
  primary: {backgroundColor: "{colors.lam}", textColor: "{colors.the}", rounded: "{rounded.card}", padding: 13px}
  secondary: {backgroundColor: "{colors.the}", textColor: "{colors.lam}", rounded: "{rounded.card}", padding: 13px}
  plain: {textColor: "{colors.lam}", rounded: "{rounded.card}", padding: 13px}
  journal: {backgroundColor: "{colors.the}", textColor: "{colors.muc}"}
  tab-active: {backgroundColor: "{colors.lam}", textColor: "{colors.the}", typography: "{typography.label}"}
  filter-active: {textColor: "{colors.lam}", typography: "{typography.label}"}
  cell: {backgroundColor: "{colors.the}", textColor: "{colors.muc}", rounded: "{rounded.card}"}
  rescue: {backgroundColor: "{colors.lam-nhat}", rounded: "{rounded.card}"}
  locked: {backgroundColor: "{colors.khoa}", textColor: "{colors.khoa-chu}", rounded: "{rounded.card}"}
  badge: {backgroundColor: "{colors.muc}", textColor: "{colors.the}", rounded: "{rounded.badge}", padding: "2px 8px"}
---

# Design System: Sổ Ấn Kinh Kỳ

## Overview

**Creative North Star: "Men lam Huế — Sổ Ấn Huế"**

Trang sổ mượn mặt trắng và nét lam của đồ sứ Huế. Họa tiết kỷ hà chỉ xuất hiện ở đầu trang, để tên di tích và dấu của từng người nổi bật trên bảng.

Khi nhìn nhanh, người chơi nhận ra lượt tiếp theo qua đường viền. Khi nhìn lại, họ đọc được ai đã đóng từng ấn ngay cả trong hàng đã thắng.

**Key Characteristics:**
- Khối đặc, nét viền rõ, nền trắng lạnh.
- Tên di tích có chân, nhãn thao tác gọn và đậm.
- Ấn tròn son và ấn vuông lam luôn đi cùng tên.

## Colors

Tên màu trong YAML khớp với biến CSS ở `app/src/style.css`, thêm tiền tố `--` khi sử dụng.

### Primary
**Lam** dùng cho hành động chính, tab đang chọn và ấn An. **Lam nhạt** lót ô An, ô kế tiếp và ô cứu. Kiểu viền phân biệt ba trạng thái này.

### Secondary
**Đỏ son** đánh dấu Minh và hành động đóng ấn của Minh. **Đỏ nhạt** lót ô đã ghi nhận ấn tròn.

### Neutral
**Nền** bao quanh **thẻ trắng**. **Viền** tách các khối. **Mực** dành cho tiêu đề, nội dung và khung thắng. **Mực phụ** dành cho chú thích và biểu tượng góc ô. **Khóa** và **chữ khóa** dùng cùng vạch chéo và dấu ✕.

## Typography

Ứng dụng nạp phông qua Fontsource trong `app/src/main.tsx`. Source Serif 4 dùng Georgia dự phòng. Be Vietnam Pro dùng phông hệ thống dự phòng.

### Hierarchy
- **Display / Headline** dùng cho tên sổ và tiêu đề mở đầu. **Title** dùng cho tên mục, thu về 16px khi tên di tích nằm trong thẻ nhỏ.
- **Body** dùng cho câu hỏi và nội dung. Dùng nét 500 hoặc 600 để nhấn mạnh. Hộp ghép đôi có giãn dòng 1.5.
- **Label** dùng cho tên tab đang chọn và nhãn hàng thắng. Tab nghỉ dùng nét 500. Số trạm dùng `tabular-nums` để thẳng cột.

## Layout

Khung `#phoneViewport` căn giữa, rộng tối đa 390px, cao 100dvh. Từ 600px chiều rộng, giới hạn chiều cao ở 740px. Chừa vùng an toàn phía trên đầu trang và dưới thanh điều hướng. Cho phép tên dài xuống dòng trong thân sổ và bảng chi tiết.

Bảng di tích có 4×4, 3×3 hoặc 2×3 ô. Kiến trúc và ẩm thực dùng 3×4, nhịp sống dùng 2×3. Giữ thứ tự tham quan. Ở chiều rộng tối đa 374px, ô trong lưới bốn cột dùng đệm 4px và đặt ấn cách đỉnh 21px.

Dùng nhịp 4–8px trong cụm nhỏ, 12–16px cho nhóm thao tác. Hộp ghép đôi neo đáy, rộng tối đa 430px, cao tối đa 94dvh, đệm 18px và cuộn bên trong.

## Elevation & Depth

Thẻ và ô nằm phẳng, không có bóng mờ. Viền và màu nền thể hiện cấp độ. Khi ghép đôi, lớp phủ màu mực ở độ đục 58% tách hộp thoại khỏi trang dưới.

Ấn thu từ 122% xuống 96% rồi về 100% trong 280ms. Khi người dùng yêu cầu giảm chuyển động, tắt hoạt ảnh, chuyển tiếp và cuộn mượt trong khung điện thoại.

## Shapes

Thẻ, ô và nút chính bo 6px với viền 2px. Nhãn hàng thắng bo 4px. Hộp ghép đôi chỉ bo hai góc trên. Đầu trang dùng minh họa lam và mực cùng họa tiết kỷ hà lặp 32×32px ở độ đục 9%.

## Components

### Nút
Ở màn đầu, “Tạo chuyến mới” dùng khối lam, “Tham gia bằng lời mời” dùng viền lam, “Khôi phục chuyến” chỉ hiện chữ lam. Ba nút cùng dùng chữ đậm và đệm 13px.

Nút chốt có đệm 12px dọc và 16px ngang. Khi chưa chọn đáp án, vô hiệu hóa nút, dùng nền trang và chữ mực phụ. Khi đã chọn, dùng màu người chơi và chữ trắng. Khi rê chuột, độ sáng còn 94%. Khi nhấn, nút dịch xuống 1px.

### Ghi chú và bộ lọc
Ô ghi chú giống dòng kẻ trong sổ. Đáy có nét 2px chuyển sang lam khi nhận tiêu điểm. Chữ gợi ý dùng mực phụ. Bộ lọc món ăn có đệm dưới 6px, lựa chọn hiện tại có chữ và gạch dưới lam 3px.

### Điều hướng
Thanh dưới chia đều bốn cột trên nền trắng, viền trên 2px. Mỗi tab đặt biểu tượng trên nhãn, đệm dọc 10px. Tab đang chọn có nền lam và chữ trắng, tab nghỉ có chữ mực phụ.

### Ô và hàng Bingo
| Trạng thái | Dấu hiệu |
| --- | --- |
| Chưa chơi | Nền trắng và viền thường |
| Kế tiếp | Nền lam nhạt và viền lam liền 3px |
| Chờ cứu | Nền lam nhạt và viền lam đứt 2px, ghi tên người còn lượt |
| Minh | Nền đỏ nhạt, viền son, ấn tròn xoay −9° |
| An | Nền lam nhạt, viền lam, ấn vuông xoay +7° |
| Khóa | Nền khóa, dấu ✕ và sọc −45° lặp sau 8px, mỗi nét rộng 2px |

Hàng thắng có khung mực 3px bao trọn hàng, đệm 4px. Dải “BINGO · HÀNG 1” dùng chữ trắng trên nền mực. Giữ nguyên màu ô và tên chủ ấn.

## Do's and Don'ts

### Do:
- **Do** giữ cỡ chữ tối thiểu 12px và giãn dòng từ 1.4 để dấu tiếng Việt có đủ chỗ.
- **Do** kiểm tra tên chủ ấn và số trạm trên lưới bốn cột ở màn hình 360px.
- **Do** giữ cả bốn đáp án khi cứu ô và chỉ hiện giải mã sau khi ô kết thúc.

### Don't:
- **Don't** dùng nền kem, vàng, vân giấy hoặc bóng mờ cho thẻ.
- **Don't** trải họa tiết đầu trang xuống bảng hoặc viết hoa giãn chữ cho nhãn thường.
- **Don't** gạch ngang chữ trong hàng thắng hoặc thay tên chủ ấn bằng “Bingo”.
