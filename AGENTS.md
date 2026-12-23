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

## 2. Ngôn ngữ thiết kế đã chốt ("Modern Imperial Huế Editorial × Goshuin Stamp Book")

Mọi thay đổi UI (prototype HTML hiện tại lẫn bản React/PWA sau này) phải tuân thủ nghiêm ngặt:

- **Typography (hỗ trợ đầy đủ dấu tiếng Việt):**
  - Tiêu đề editorial: Google Fonts **`Spectral`** (`500, 600, 700`, `subset=vietnamese`, `line-height >= 1.28`).
  - Nhãn UI, tab, nút bấm, nội dung: Google Fonts **`Be Vietnam Pro`** (`400, 500, 600`, `subset=vietnamese`; nhãn in hoa giãn chữ `0.04em–0.08em`).
  - **Cấm** dùng font `monospace` cho chữ tiếng Việt có dấu chồng (`Ế, Ấ, Ổ, Ữ, Đ`).
  - **Cấm** cỡ chữ dưới `12px`.
- **Bảng màu Cố đô sáng hiện đại:**
  - Nền giấy Dó sáng: `#F6F4EE` (kèm vân giấy SVG mảnh 3–4% opacity)
  - Bề mặt thẻ / bottom sheet: `#FDFBF7`
  - Mực chính (chàm than): `#16212B`
  - Chữ phụ: `#5A646E`
  - Đường kẻ mảnh (hairline): `#DDD7C8`
  - Xanh Pháp lam Huế (UI chính & Người chơi 2): `#1B4965`
  - Đỏ son ấn triện (CTA đóng ấn & Người chơi 1): `#A42423`
  - Vàng đồng cổ (đường thắng Bingo & họa tiết hồi văn): `#B38B3F`
- **Hình khối & cấu trúc:**
  - Góc sắc kiến trúc `0px–4px`, chia tách bằng kẻ ngang `1px` và họa tiết hồi văn góc mảnh.
  - **Cấm** phong cách SaaS bo tròn (`rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full`).
  - **Cấm** thẻ lồng thẻ (card-inside-card) rườm rà; form ghi chú kiểu gạch chân phẳng như viết vào sổ tay du hành.
- **Ấn triện & đường thắng Bingo:**
  - **Cấm** icon dấu chân thú hoặc avatar hoạt hình bên trong nút đóng ấn.
  - Người chơi 1 (Minh): **ấn tròn đỏ son** `#A42423`, xoay nghiêng `-9deg` đè nhẹ góc ô.
  - Người chơi 2 (An): **ấn vuông Pháp lam** `#1B4965`, xoay nghiêng `+7deg` đè nhẹ góc ô.
  - Đường Bingo hoàn thành phải **nổi bật ngay lập tức**: nền vàng đồng nhẹ `#F5EBD6` + **đường nối SVG liên tục** (`vector-effect="non-scaling-stroke"`).
- **Kỹ năng thiết kế local:** Nếu trên máy Mac của người dùng có cài thêm skill thiết kế cá nhân (ví dụ `kiwiapp`), hãy kiểm tra và vận dụng phần bố cục/tương tác phù hợp nhưng **không phá vỡ** bảng màu, typography tiếng Việt và tinh thần góc cạnh Cố đô nêu trên.

## 3. Luồng Gameplay cốt lõi (2-Player Compare → Seal / Fail-Lock Bingo)

Mỗi trạm đi qua đúng 3 bước chặt chẽ:

1. **`01 / Nhiệm vụ quan sát`:**
   - Hỏi **1 chi tiết vật lý cụ thể** quan sát được ngay tại hiện trường (đếm gian, so màu ngói, nhận diện chi tiết kiến trúc/món ăn).
   - Ô ghi chú gạch chân mang tính tùy chọn (có thể giữ đáp án trong đầu) → bấm **`Mở đáp án để đối chiếu (<Tên>)`**.
   - **Chống lộ (Anti-spoiler):** Khi trạng thái của người đang cầm máy là `pending`, **tuyệt đối không render** `answerKey` hay `decode` trong DOM.
2. **`02 / Đối chiếu đáp án & Xác nhận`:**
   - Mở khung **`Đáp án chuẩn tại hiện trường`** (các cặp `[Nhãn, Giá trị]` gạch đầu dòng). Chưa mở phần giải mã lịch sử ở bước `reviewing`.
   - Hai nút quyết định:
     - **`Đúng rồi · Đóng ấn (<Tên>)`** → `stampedBy = cur`, `playerStatus[cur] = "passed"`, tính vào đường Bingo và mở khóa `03 / Giải mã lịch sử`.
     - **`✕ Sai rồi · Hủy đóng ấn (Không hoàn thành)`** → **bắt buộc** hiện hộp xác nhận cảnh báo rõ (còn lượt cứu ô hay sẽ khóa đường Bingo) → bấm **`Xác nhận không hoàn thành`** để ghi nhận `playerStatus[cur] = "failed"` (không đóng ấn) và mở giải mã cho riêng người vừa thử.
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
