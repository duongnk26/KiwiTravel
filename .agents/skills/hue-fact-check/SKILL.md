---
name: hue-fact-check
description: Verify and update historical, architectural, and culinary station data in data/hue-stations.json against authoritative Hue heritage sources while keeping observation prompts, answer keys, and historical decodes consistent.
---

# Huế Fact-Check Workflow

Dùng skill này khi người dùng yêu cầu kiểm chứng, sửa lỗi sử liệu, bổ sung nguồn tham khảo hoặc chuẩn hóa dữ liệu trong `data/hue-stations.json` trước khi mang đi thực địa Huế.

## Quy trình thực hiện

1. **Ưu tiên nguồn chính thống & học thuật:**
   - **Trung tâm Bảo tồn Di tích Cố đô Huế** (`hueworldheritage.org.vn`) — chuẩn nhất về tên công trình, quy chế kiến trúc, màu ngói, số gian và tình trạng trùng tu/mở cửa.
   - **Hồ sơ UNESCO** (Quần thể Di tích Cố đô Huế, Nhã nhạc cung đình Huế, Di sản Tư liệu thế giới Cửu Đỉnh).
   - **Tài liệu Huế học & chính sử** (sách khảo cứu của Phan Thuận An, Trần Đức Anh Sơn, tập san *Đô thành Hiếu cổ – BAVH*, *Đại Nam nhất thống chí*).
2. **Xử lý 4 trạm đã gắn cờ `factCheckTodo` trước tiên:**
   - `mm-09` (*Bửu Thành — Lăng Minh Mạng*): đối chiếu ngày giỗ vua Minh Mạng (28 tháng Chạp âm lịch / 20-01-1841 dương lịch; bản nháp ghi nhầm 20/8 âm lịch) và lệ mở cửa.
   - `dn-03` (*Trung Đạo*): kiểm tra cấu tạo 2 cổng/trụ đồng pháp lam hai đầu cầu theo hiện trạng mới nhất.
   - `dn-04` (*Sân Đại Triều*): kiểm tra cách bố trí 2 hàng bia phẩm quan (Chánh/Tòng Nhất đến Cửu phẩm).
   - `td-09` (*Bửu Thành — Lăng Tự Đức*): tách rõ phần truyền thuyết dân gian với sử liệu chính thống.
   - Sau đó rà soát theo từng cụm di tích (`dai-noi` → `minh-mang` → `tu-duc` → `khai-dinh` → `thien-mu`) và 3 mục còn lại (`architecture`, `cuisine`, `lifestyle`).
3. **Giữ liên kết chặt giữa 3 trường trên mỗi trạm:**
   - `spot`: hỏi 1 chi tiết vật lý người chơi tự nhìn thấy **theo hiện trạng thực địa hiện tại** (lưu ý các công trình mới phục dựng/trùng tu như Điện Kiến Trung, Điện Thái Hòa).
   - `answerKey`: 2–3 cặp `[label, value]` ngắn gọn, trả lời **trực tiếp** câu hỏi ở `spot`.
   - `decode`: giải thích *vì sao* công trình/món ăn lại như vậy kèm 1 chi tiết ít người biết. **Bắt buộc** gắn tiền tố `[Giai thoại]` cho các truyền thuyết dân gian chưa có sử liệu xác thực.
4. **Cập nhật metadata & kiểm thử:**
   - Điền URL/tên nguồn đã xác thực vào mảng `sources: [...]`.
   - Đổi `factCheckStatus` từ `"needs_verification"` sang `"verified"` và xóa `factCheckTodo` khi hoàn tất.
   - Nếu đồng thời chỉnh dữ liệu trong `index.html`, nhớ giữ đồng bộ với `data/hue-stations.json`.
   - Chạy `npm test` (`node scripts/verify.mjs`) và xác nhận toàn bộ kiểm tra schema, luật UI và luồng 2 người đều đạt.
