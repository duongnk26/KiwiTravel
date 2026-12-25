# Đợt 25 · Nghe tại trạm

Mở trạm có bản duyệt và bấm **Nghe thuyết minh** trước hoặc sau thử thách. Đóng thẻ để tiếp tục nghe trên bản đồ. Bấm tên bài ở thanh thu gọn để tua, đổi tốc độ hoặc xem thời lượng. Nút ✕ dừng và giữ vị trí. Nghe hết bài sẽ xóa vị trí, không chuyển trạm.

Vị trí lưu trong localStorage theo đường dẫn có mã SHA-256, dùng chung trên trình duyệt của máy này. Đổi bản thu sẽ nghe từ đầu. Không gửi sự kiện nghe vào tiến độ hai người. Phần đọc thử nghiệm vẫn dùng tài liệu riêng.

## Cập nhật bài

1. Lưu quyết định duyệt, chạy `npm run voice:manifest`.
2. Khởi động lại `npm run dev` hoặc chạy lại `npm run build`. Vite kiểm tra manifest và chỉ đóng gói bản approved vào dist/audio. Máy thiếu manifest vẫn build được với danh sách nghe trống. Thư mục .voice nằm ngoài Git.
3. Chạy `npm run test:e2e -- narration.spec.ts` sau build. Ca phát thật cần dn-01 đã duyệt. Không đưa MP3 vào danh sách tải tự động của service worker.

Gói tải hiện có chứa toàn bộ bài đã duyệt. Chọn nhóm và quản lý tải từng phần thuộc đợt 26.
