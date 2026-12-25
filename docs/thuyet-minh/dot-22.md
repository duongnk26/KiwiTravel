# Sản xuất MP3 cho 79 trạm

Dùng VieNeu v4, Diệu Ly, tốc độ 1.0x. Nguồn là CSV 79 trạm đã khóa ở Đợt 20, riêng Nhã nhạc dùng bản hai đã duyệt.

- `npm run voice:check` kiểm tra giọng và hạn mức dùng ngay.
- `npm run voice:batch` chạy tuần tự theo thứ tự CSV. Khi hạn mức gần hết, bài nào còn đủ token sẽ được xử lý trước. Chạy lại cùng lệnh sau khi hạn mức làm mới để hoàn tất.
- `npm run voice:verify -- --all` kiểm tra đủ 79 MP3, mã SHA-256 và khả năng giải mã trên macOS.

Giữ cả MP3 và JSON trong `.voice/audio/`. Lệnh chạy tiếp kiểm tra cấu hình và mã SHA-256 trước khi bỏ qua file đã có. Nếu mất kết nối, lệnh dùng lại mã công việc đã lưu. Khi gặp lỗi cấu hình hoặc sai mã SHA-256, đối chiếu Studio trước khi xử lý. Không xóa JSON để chạy lại.

Kết quả kiểm tra kỹ thuật chưa xác nhận phát âm hoặc nhịp đọc. Ghi nhận sau khi nghe vào phiếu duyệt Đợt 20.

## Đợt 22A

Xem [báo cáo 48 bài](dot-22a.md). Trên macOS, chạy `npm run voice:audit` để đo lại các MP3 hiện có. Kết quả mới nằm trong `.voice/audit.md` và `.voice/audit.json`. Lệnh không gọi VieNeu, không sửa MP3 hay phiếu duyệt.

## Đợt 26/12/2026

Chạy `npm run voice:batch -- --retakes` để tạo riêng bản hai của dn-06 và td-05 trong `.voice/take2/audio/`. Hai bài chưa hoàn thành cho đến khi nghe duyệt lại. Giữ nguyên bản đầu để so sánh. Sau đó chạy `npm run voice:batch` cho 31 bài còn thiếu. Năm bài còn lại trong nhóm ưu tiên Đợt 22A đã được duyệt.

## Đợt 22B · Nghe duyệt nội bộ

Chạy `npm run voice:review` và mở [trang nghe duyệt](http://127.0.0.1:5222) trên cùng máy. Tải lại trang sau mỗi đợt tạo file. Máy chủ chỉ nghe ở địa chỉ loopback, không gọi VieNeu.

- Chọn **Chờ nghe** để duyệt các bài mới. **Ưu tiên** gồm bản tạo lại, bài cần sửa và bài chờ nghe có lưu ý kỹ thuật từ lần chạy audit gần nhất.
- Bấm phát thủ công. Dùng nút tua và **Chèn mốc thời gian** khi cần đánh dấu một chỗ trong lời đọc. Chọn kết luận và bấm **Lưu phiếu** trước khi đổi bài.
- Với dn-06 và td-05, bản hai xuất hiện khi có MP3 tương ứng trong `.voice/take2`. Chuyển bản để so sánh lời và âm thanh. Trạng thái của bản mới nhất quyết định tiến độ, kể cả khi bản đầu vẫn cần sửa. Lưu kết luận không thay thế MP3 gốc.
- Phiếu CSV Đợt 20 cung cấp kết quả ban đầu. Các thay đổi được lưu riêng trong `.voice/reviews.json` theo mã trạm và SHA-256 của MP3, dùng chung giữa các trình duyệt trên máy. Sao lưu tệp này cùng thư mục audio. Phiếu CSV không tự cập nhật.

## Đợt 22C · Manifest audio

Sau mỗi lần tạo MP3 hoặc lưu kết quả duyệt, chạy `npm run voice:manifest` để tạo lại gói cục bộ trong `.voice/release/`. Chạy `npm run voice:manifest:check` để đối chiếu với dữ liệu hiện tại và kiểm tra từng tệp mà không ghi lại gói. Cả hai lệnh đều chạy ngoại tuyến. Nếu gói cũ bị hỏng, chuyển cả thư mục release sang nơi sao lưu trước khi tạo mới.

`audio-manifest.json` có `schemaVersion` bằng 1 và mảng `tracks` gồm 79 trạm. Mỗi trạm có `stationId`, `status`, `duration` tính bằng giây, `fileSize` tính bằng byte, `version` là số thứ tự bản thu, `checksum` là SHA-256 của MP3 và `audioUrl` tính từ gốc gói. Tên tệp chứa checksum để tránh dùng nhầm bản đã lưu trong bộ nhớ đệm.

| status | Ý nghĩa | audioUrl |
| --- | --- | --- |
| missing | Chưa tạo, các trường thông tin bản thu đều null | null |
| pending | Chờ nghe | null |
| needs_revision | Cần sửa | null |
| retake_pending | Đã tạo lại, chờ nghe bản mới | null |
| approved | Đã duyệt | /audio/… |

Gói chỉ sao chép MP3 đã duyệt của bản mới nhất. Nhã nhạc dùng bản hai. Với dn-06 và td-05, khi bản hai có mặt, trạng thái và thông số lấy từ bản hai dù bản đầu còn trên máy. Phiếu, kịch bản, khóa API và thông tin công việc VieNeu không nằm trong gói. Gói chưa được triển khai lên web.

Xem [Đợt 24 · Kiểm tra chất lượng và nghiệm thu](dot-24.md).
