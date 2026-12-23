# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Tài liệu quy tắc dự án được Antigravity (App, IDE, CLI) tự động nạp khi mở thư mục này.

## 1. Bối cảnh & cấu trúc sản phẩm

- **Mục tiêu:** Web app mobile-first khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong **4 ngày 3 đêm**, dành cho **2 người đi cùng nhau trên 2 điện thoại đồng bộ**.
- **Không giới hạn 5×5 cứng nhắc:** Chia thành 4 mục ngay từ đầu; riêng mục **01 / Di tích & Lịch sử** tách thành **5 di tích**, mỗi di tích là 1 bảng Bingo riêng đi theo **trình tự tham quan thực tế từ cổng vào**:
  - `Đại Nội Huế` — 4×4 (16 trạm: Kỳ Đài → Ngọ Môn → … → Cửa Hiển Nhơn)
  - `Lăng Minh Mạng` — 3×3 (9 trạm)
  - `Lăng Tự Đức` — 3×3 (9 trạm)
  - `Lăng Khải Định` — 3×3 (9 trạm)
  - `Chùa Thiên Mụ` — 2×3 (6 trạm)
  - `Kiến trúc` — 3×4 (12 mục)
  - `Ẩm thực` — 3×4 (12 món, chấm sao độc lập cho từng người)
  - `Nhịp sống` — 2×3 (6 trải nghiệm)
  - Tổng cộng: **79 trạm/mục** (lưu chuẩn hóa ở `data/hue-stations.json`).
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

## 3. Luồng Gameplay cốt lõi (2-Player Compare → Seal / Fail-Lock Bingo)

Mỗi trạm đi qua đúng 3 bước chặt chẽ:

1. **`Quan sát tại chỗ`:**
   - Hỏi **1 chi tiết vật lý cụ thể** quan sát được ngay tại hiện trường (đếm gian, so màu ngói, nhận diện chi tiết kiến trúc/món ăn).
   - Ô ghi chú gạch chân mang tính tùy chọn (có thể giữ đáp án trong đầu) → bấm **`Mở đáp án để đối chiếu (<Tên>)`**.
   - **Chống lộ (Anti-spoiler):** Khi trạng thái của người đang cầm máy là `pending`, **tuyệt đối không render** `answerKey` hay `decode` trong DOM.
2. **`Đối chiếu đáp án`:**
   - Mở khung **`Đáp án chuẩn tại hiện trường`** (các cặp `[Nhãn, Giá trị]` gạch đầu dòng). Chưa mở phần giải mã lịch sử ở bước `reviewing`.
   - Hai nút quyết định:
     - **`Đúng rồi · Đóng ấn (<Tên>)`** → `stampedBy = cur`, `playerStatus[cur] = "passed"`, tính vào đường Bingo và mở khóa `Giải mã câu chuyện`.
     - **`✕ Chưa đúng · Không đóng ấn`** → **bắt buộc** hiện hộp xác nhận cảnh báo rõ (còn lượt cứu ô hay sẽ khóa đường Bingo) → bấm **`Xác nhận không hoàn thành`** để ghi nhận `playerStatus[cur] = "failed"` (không đóng ấn) và mở giải mã cho riêng người vừa thử.
3. **Cơ chế cứu ô & khóa đường Bingo:**
   - **1 người `failed`, người kia đang `pending`:** Ô chuyển trạng thái `Chờ <Tên>` (còn 1 lượt cứu ô). Khi chuyển sang người thứ 2, đáp án & giải mã **tự khóa lại chống lộ** để người thứ 2 tự quan sát và cứu ô.
   - **Cả 2 cùng `failed` (`2/2`):** Ô bị khóa (`Không đạt`, nền gạch chéo + dấu `✕` xám than), **không tính hoàn thành**, và **mọi hàng/cột/đường chéo Bingo đi qua ô đó bị tính là đường bị khóa (không thể hoàn thành)**.
   - **`Trạm kế tiếp`:** Bỏ qua ô đã đóng ấn và ô cả 2 đã trượt, nhưng vẫn trỏ vào ô mới trượt 1 người để nhắc người còn lại cứu ô.

## 4. Chất lượng dữ liệu & lộ trình phát triển tiếp trên Mac

- **Lưu ý dữ liệu hiện tại:** Toàn bộ 79 trạm trong `data/hue-stations.json` đang gắn `factCheckStatus: "needs_verification"` (nội dung nháp phục vụ dựng giao diện). Trước khi mang đi thực địa Huế, hãy dùng workspace skill `.agents/skills/hue-fact-check/SKILL.md` để kiểm chứng từng trạm với nguồn chính thống (`hueworldheritage.org.vn`, hồ sơ UNESCO, sách khảo cứu Huế học). 4 trạm đã được gắn sẵn `factCheckTodo`: `mm-09`, `dn-03`, `dn-04`, `td-09`.
- **File chính trong repo:**
  - `index.html`: Prototype v3 hoàn chỉnh (tự chạy offline, có bảng điều khiển giả lập 2 máy).
  - `data/hue-stations.json`: Dữ liệu 79 trạm đã tách cấu trúc để dễ fact-check & nạp vào app thật.
  - `scripts/extract-data.mjs`: Trích xuất dữ liệu từ `index.html` ra JSON.
  - `scripts/verify.mjs`: Kiểm tra schema JSON, luật thiết kế tĩnh và luồng 2 người (`npm test`).
  - `prototypes/`: Lịch sử các bản thiết kế (`hue_ui_options.html`, `hue_ui_v2.html`, `hue_ui_v3.html`).
  - `docs/references/`: Ảnh tham khảo gốc (`photo-1.jpg`, `photo-2.jpg`).
- **Lộ trình gợi ý khi làm tiếp ở local:**
  1. Fact-check & cập nhật `data/hue-stations.json` theo hiện trạng trùng tu mới nhất.
  2. Chuyển prototype `index.html` thành **PWA mobile-first** (Vite + React + TypeScript + Tailwind) đọc trực tiếp từ `data/hue-stations.json`.
  3. Gắn đồng bộ 2 máy thời gian thực (Firestore hoặc Supabase), upload ảnh kỷ niệm thật và chế độ **offline cache** cho khu vực lăng tẩm sóng yếu.
