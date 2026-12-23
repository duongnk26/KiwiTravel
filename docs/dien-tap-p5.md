# P5 · Diễn tập trước chuyến Huế

Dùng hai điện thoại sẽ mang đi, một chuyến thử trên Preview và đúng trình duyệt sẽ dùng khi đi. Mở liên kết chia sẻ Preview trên cả hai máy trước khi quét QR. Nếu cài PWA, ghép trong PWA bằng cách dán liên kết mời. Không mang dữ liệu thử sang production.

## Kiểm tra tại chỗ

- [ ] Lưu riêng mã khôi phục từng người. Tại **Đổi**, cả hai máy hiện **Sẵn sàng ngoại tuyến**, cùng mã bản, phiên bản nội dung và số tiến độ. Khi còn bản cập nhật, kết nối Wi-Fi, đóng mọi cửa sổ ứng dụng, mở lại và kiểm tra lần nữa.
- [ ] Sau một thời gian không dùng, mở lại cả hai máy bằng mạng di động, đợi kết nối Neon. Khóa màn hình, chuyển ứng dụng, quay lại. Nếu báo gián đoạn, thử lại và kiểm tra lần đồng bộ cuối trước khi chơi.
- [ ] Bật máy bay 30 phút, đóng và mở lại từ biểu tượng hoặc URL gốc. Mỗi người ghi một câu khác nhau, chấm cùng món và thử cùng một ô. Xuất bản sao trên từng máy trước khi nối mạng. Bật mạng máy A trước, B sau. Kiểm tra chủ ấn, cảnh báo xung đột, điểm và ghi chú riêng. Đổi thứ tự với ô khác.
- [ ] Vào **Đổi → Sao lưu và phục hồi → Xuất bản sao cá nhân** mỗi tối. Tệp JSON có ghi chú dạng văn bản, lưu ở nơi riêng tư. Chọn **Đọc bản sao JSON → Mở bản sao riêng** để xem độc lập. Nhấn **Đóng** trên thanh đầu để quay về chuyến.
- [ ] Dùng trình duyệt khác khôi phục bằng mã cá nhân trên chuyến thử. Lưu mã mới, kiểm tra máy cũ bị thu hồi. Tệp JSON không cấp quyền đăng nhập. Chỉ chọn **Phục hồi thao tác chờ** từ tệp chính mình xuất khi đúng chuyến, người, phiên bản nội dung và số tiến độ. Nếu tiến độ đã thay đổi, đối chiếu bản sao riêng. Không xóa dữ liệu cũ khi còn thao tác chờ.
- [ ] Kiểm tra hạn mức Vercel và Neon sau diễn tập. Chốt phiên bản ít nhất 48 giờ trước khi đi. Sau khi phát hành, tạo **chuyến mới** trên soankinhky.vercel.app, ghép lại, lưu hai mã mới và kiểm tra hai máy có 0/79 ấn.

## Khi có lỗi

Dừng nhập trên máy thứ hai nếu mất đồng bộ kéo dài. Xuất hai bản sao và ghi rõ người chơi từng lượt trên một máy tạm. Không gửi mã khôi phục hoặc tệp riêng vào báo lỗi.

Mốc production trước P5 là v0.6.0, commit 6682a5e, deployment dpl_7zsP7b4x8pdj8cRr6QZdvxgd97cw. P4 và P5 giữ nguyên schema Neon, IndexedDB và phiên bản nội dung. Nếu cần quay lại sau phát hành, xuất bản sao trước rồi dùng Instant Rollback của dự án soankinhky về deployment ổn định. Giữ nguyên DB. Đóng mọi tab khi có mạng rồi mở lại hai lần để service worker mới kích hoạt. Bản v0.6.0 chỉ xuất hàng đợi, không mở tệp P5. Kiểm tra chủ ấn, số thao tác chờ và hai máy nhận cùng tiến độ trước khi tiếp tục.

### Diễn tập rollback ở localhost

Build bản đang kiểm thử bằng `npm run build`. Trong một thư mục khác, build tag ổn định với cùng phiên bản Node. Chạy `node scripts/rehearse-rollback.mjs /duong-dan/ban-on-dinh/dist` từ repo đang kiểm thử. Kịch bản dùng phiên giả, ngắt mạng, tạo ghi chú, đổi service worker về bản cũ và mở lại ngoại tuyến trên Chromium và WebKit. Kịch bản kiểm tra đúng tệp JS cũ, số thao tác chờ và nội dung ghi chú, không gọi Neon hay chuyển domain thật.
