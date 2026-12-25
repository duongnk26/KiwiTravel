# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Tài liệu quy tắc dự án được Antigravity (App, IDE, CLI) tự động nạp khi mở thư mục này.

## 1. Bối cảnh & cấu trúc sản phẩm

- **Mục tiêu:** Web app mobile-first khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong **4 ngày 3 đêm**, dành cho **2 người đi cùng nhau trên 2 điện thoại đồng bộ**.
- **Không giới hạn 5×5 cứng nhắc:** Chia thành 4 mục ngay từ đầu; riêng mục **01 / Di tích & Lịch sử** tách thành **8 di tích**, mỗi di tích là 1 bảng Bingo riêng đi theo **trình tự tham quan thực tế từ cổng vào**:
  - `Đại Nội Huế` — 4×4 (16 trạm: Kỳ Đài → Ngọ Môn → … → Cửa Hiển Nhơn)
  - `Lăng Minh Mạng` — 3×3 (9 trạm)
  - `Lăng Tự Đức` — 3×3 (9 trạm)
  - `Lăng Khải Định` — 3×3 (9 trạm)
  - `Chùa Thiên Mụ` — 2×3 (6 trạm)
  - `Cung An Định` — 2×3 (6 trạm)
  - `Trường Quốc Học Huế` — 2×3 (6 trạm)
  - `Bảo tàng Cổ vật Cung đình Huế` — 2×3 (6 trạm)
  - `Kiến trúc` — 3×4 (12 mục)
  - `Ẩm thực` — 3×4 (12 món, chấm sao độc lập cho từng người)
  - `Nhịp sống` — 2×3 (6 trải nghiệm)
  - Tổng cộng: **97 trạm/mục** (lưu chuẩn hóa ở `data/hue-stations.json`).
- **Nhân vật:** 4 chân dung Nam/Nữ mang dấu ấn Huế (chọn ở màn Onboarding, gắn với ấn triện riêng).

## 2. Ngôn ngữ thiết kế đã chốt ("Men lam Huế — Sổ Ấn Huế")

Mọi thay đổi UI (prototype HTML hiện tại lẫn bản React/PWA sau này) tuân thủ hệ thống **men lam Huế** (khối đặc, viền dày, tương phản rõ, **không dùng nền kem hay vàng**):

- **Typography (hỗ trợ đầy đủ dấu tiếng Việt):**
  - Tiêu đề và tên di tích: Google Fonts **`Source Serif 4`** (`600, 700`, `subset=vietnamese`).
  - Nhãn UI, tab, nút bấm, nội dung: Google Fonts **`Be Vietnam Pro`** (`400, 500, 600, 700`, `subset=vietnamese`).
  - Bỏ nhãn in hoa giãn chữ, thay bằng chữ thường đậm.
  - Cỡ chữ tối thiểu `12px`, `line-height: 1.4`; số thứ tự ô dùng `font-variant-numeric: tabular-nums`.
- **Bảng màu CSS (`:root`):**
  - `--nen: #F3F6F7` · `--the: #FFFFFF` · `--vien: #D5DEE3`
  - `--muc: #14283A` · `--muc-phu: #52606D`
  - `--lam: #2B5C94` · `--lam-nhat: #E3ECF6`
  - `--do-son: #B8332B` · `--do-nhat: #F9E5E2`
  - `--khoa: #E4E8EA` · `--khoa-chu: #8A949C`
- **Hình khối & cấu trúc:**
  - Thẻ và ô bo góc `6px`, viền `2px solid var(--vien)`, **bỏ bóng đổ mờ**.
  - Header dùng tranh minh họa tông `--lam/--muc` kèm họa tiết kỷ hà kiểu sứ lam độ đậm 8–10% (chỉ ở header).
  - Tab bar dưới: tab đang chọn nền `--lam`, chữ trắng.
- **Trạng thái ô Bingo & Ấn triện:**
  - Chưa chơi: nền `--the`, viền `--vien`.
  - Đã đóng dấu Minh (ấn tròn đỏ son `--do-son`, xoay `-9deg`): nền `--do-nhat`, viền `--do-son`.
  - Đã đóng dấu An (ấn vuông lam `--lam`, xoay `+7deg`): nền `--lam-nhat`, viền `--lam`.
  - Luôn hiện tên chủ ô (`Minh`/`An`), không thay bằng chữ `"Bingo"`.
  - Ô kế tiếp: nền `--lam-nhat`, viền `3px solid var(--lam)`.
  - Ô khóa: nền `--khoa`, chữ `--khoa-chu`, gạch chéo mờ (`repeating-linear-gradient`) và dấu X.
  - Hàng Bingo: khung viền dày `3px solid var(--muc)` bao quanh cả hàng, dải tiêu đề `"BINGO · HÀNG 1"` khối đặc `--muc` chữ trắng; giữ nguyên nền ô, bỏ đường gạch ngang cắt qua chữ.
  - Icon nhỏ góc ô tô đậm bằng `--muc-phu`.

## 3. Luồng Gameplay cốt lõi (2-Player A/B/C/D Auto-Check → Seal / Fail-Lock Bingo)

Mỗi trạm (toàn bộ 97/97 trạm) đi qua thử thách trắc nghiệm 4 đáp án A/B/C/D do app/server tự chấm:

1. **`Quan sát & Thử thách`:**
   - Hỏi **1 chi tiết vật lý quan sát được tại chỗ** kèm 4 lựa chọn A/B/C/D cố định (không xáo trộn giữa 2 máy).
   - Cơ chế **2 chạm** chống bấm nhầm: chạm chọn 1 phương án → bấm **`Chốt đáp án <A–D> · Đóng ấn (<Tên>)`** (hoặc **`Cứu ô (<Tên>)`**). Ghi chú cá nhân là tùy chọn.
   - **Chống lộ (Anti-spoiler):** Khi ô chưa kết thúc (chưa có người đóng ấn và chưa đủ 2/2 sai), **tuyệt đối không render** `answerIndex` đúng, `answerKey` hay `decode` trong DOM trên cả 2 máy.
2. **Tự chấm & Đóng ấn:**
   - Chọn đúng → `stampedBy = cur`, `playerStatus[cur] = "passed"`, `choices[cur] = idx`, đóng ấn ngay, tính vào đường Bingo và mở `Kết quả & Đáp án` + `Giải mã câu chuyện`.
   - Chọn sai → `playerStatus[cur] = "failed"`, `choices[cur] = idx` (không đóng ấn). Server chấm độc lập dựa trên `challenge.answerIndex` trong `data/hue-stations.json`.
3. **Cơ chế cứu ô & khóa đường Bingo (giữ nguyên 4 đáp án):**
   - **1 người `failed`, người kia đang `pending`:** Ô chuyển trạng thái `Lượt cứu ô · Chờ <Tên>`. **Giữ nguyên đủ 4 đáp án A/B/C/D (không tự gạch loại phương án người kia chọn sai)**, chỉ báo rõ người kia đã chọn chưa đúng để 2 người cùng bàn và hợp lực cứu ô. API không trả `choices[other]` khi ô chưa kết thúc.
   - **Cả 2 cùng `failed` (`2/2`):** Ô bị khóa (`Không hoàn thành · Khóa ô`, nền gạch chéo + dấu `✕` xám than), **mọi hàng/cột/đường chéo Bingo đi qua ô đó bị tính là đường bị khóa**, và lúc này mở đáp án đúng + `answerKey` + `decode`.
   - **`Trạm kế tiếp`:** Bỏ qua ô đã đóng ấn và ô cả 2 đã trượt, nhưng vẫn trỏ vào ô mới trượt 1 người để nhắc người còn lại cứu ô.

## 4. Chất lượng dữ liệu & lộ trình phát triển tiếp trên Mac

- **v0.4.0** có 97/97 trạm verified, gồm 7 mục có giai thoại. Giữ nguyên nguồn và nhãn. Dùng skill `.agents/skills/hue-fact-check/SKILL.md` khi cập nhật sử liệu.
- Chỉ sửa trạm tại `data/hue-stations.json`. Sáu file cụm (`data/cum-1..6.json`) lưu hồ sơ kiểm chứng. Tiến độ giả lập nằm trong `fixtures/demo-progress.json`.
- Chạy `npm run sync:data` rồi `npm test`. Không chỉnh trực tiếp vùng BEGIN STATIONS đến END STATIONS trong HTML.
- Prototype cho phép mở file trực tiếp và giả lập hai người. Font và Tailwind vẫn dùng CDN. Giữ nguyên các bản mẫu trong `prototypes/` và ảnh tham khảo trong `docs/references/`.
- Phase 1 chuyển sang React, Vite, TypeScript và Tailwind. Phase 2 dùng Vercel Functions và Neon Postgres cho hai máy. Phase 3 bổ sung cache offline. Xem `docs/ke-hoach-trien-khai.md`.
