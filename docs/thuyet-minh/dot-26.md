# Đợt 26 · Tải thuyết minh để nghe offline

Ngày 25/12/2026, chủ dự án duyệt thêm 36 bài theo nhóm. Phiếu duyệt giữ trống các tiêu chí chưa được đánh giá riêng. Tổng cộng có 46 bản được phát hành trong bản build cục bộ, 31 bài chưa thu và hai bài cần thu lại là dn-06 và td-05.

| Gói | Bài đã duyệt | Dung lượng MB |
| --- | ---: | ---: |
| Đại Nội Huế | 15 | 16,30 |
| Lăng Minh Mạng | 9 | 8,45 |
| Lăng Tự Đức | 8 | 8,29 |
| Lăng Khải Định | 9 | 8,87 |
| Chùa Thiên Mụ | 3 | 3,65 |
| Nhịp sống & Văn hóa | 2 | 1,78 |
| Tổng | 46 | 47,33 |

Tại màn hình đầu chuyến, chọn một nhóm hoặc tất cả và bấm **Tải thuyết minh**. Có thể chọn **Để sau** và quản lý gói khi mở cài đặt chuyến đi. Mỗi máy tải riêng. Thông báo đã tải đủ chỉ áp dụng cho các bài đã duyệt của gói đang chọn.

- App tiếp tục tải khi chuyển màn hình trong cùng phiên. Dừng tải hoặc đóng app giữ lại các bài đã lưu thành công. Bấm tải lần nữa để lấy phần còn thiếu.
- Khi tải mới, app kiểm tra dung lượng và SHA-256 của MP3. Đường dẫn đổi theo nội dung. Bản cũ được xóa sau khi bản mới lưu thành công.
- Xóa gói chỉ xóa audio trên máy đang dùng. Bộ nhớ trình duyệt có thể bị thu hồi khi thiết bị thiếu dung lượng. Cần HTTPS hoặc localhost để dùng Cache Storage.
- Khi thêm bài, chạy `npm run voice:manifest`, `npm run voice:manifest:check` và `npm run build` trên máy có dữ liệu .voice. Kiểm tra bằng `npm run test:e2e -- narration.spec.ts`. Gói mới tự xuất hiện khi có bài được duyệt.
