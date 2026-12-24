# P6.5 · Diễn tập nhật ký ảnh

Phạm vi P6.1–P6.4. Làm cùng [diễn tập P5](dien-tap-p5.md). Ghi mã bản, hai thiết bị, hệ điều hành, trình duyệt, mạng và thời điểm thử. Dùng chuyến mới trên Preview với DB và bucket private riêng. Giữ ảnh gốc, dùng ảnh mẫu không có thông tin riêng tư.

## Kiểm tra tự động

Chạy từ thư mục gốc. Chỉ đặt `DATABASE_URL_UNPOOLED` của PostgreSQL thử. Để trống `PHOTO_ENDPOINT` để kiểm tra lỗi kho, ảnh sót và album 158 ảnh bằng kho S3 trong bộ nhớ. API tạo schema tạm và xóa sau khi chạy.

```sh
npm run sync:data
npm test
npm run lint
npm run build
npm run test:e2e
PHOTO_ENDPOINT='' npm run test:api
```

Chạy thêm `npm run test:api` với bộ `PHOTO_*` của kho thử riêng để kiểm chứng dịch vụ thật. Không dùng DB hay khóa production. Dòng `API failure photos AccessDenied` trong bài mô phỏng là lỗi cố ý khi từ chối ghi. Kiểm tra kết quả cuối của bài test.

Mốc đo trên Chromium 320 px với 158 bản sao ảnh mẫu, cùng một hình cho cả album. Lần mở đầu gọi 4 ảnh nhỏ, tối đa 3 đồng thời, 0 ảnh lớn, 132.454 byte nội dung phản hồi JSON. Bản lớn chiếm 13.232.500 byte và bản nhỏ thêm 3.061.882 byte. Đo lại với ảnh điện thoại thật trước khi dự toán dung lượng.

## Nghiệm thu trên hai điện thoại thật

- [ ] Ghép A và B, lưu riêng hai mã khôi phục. Đặt ngày khởi hành trên A, xác nhận B nhận cùng ngày. Kiểm tra **Sẵn sàng ngoại tuyến** trên cả hai.
- [ ] A trượt và ghim ảnh. Khi B còn lượt cứu, kiểm tra cả trạm lẫn Hồi ký trên B. Không được thấy ảnh, số đếm tăng, ô trống dành cho ảnh hay đáp án. B cứu thành công, làm mới thấy ảnh của A.
- [ ] Tại trạm khác đã đóng ấn, hai người cùng ghim, chọn hai ngày khác nhau. Làm mới hai bên. **Tất cả** có đúng một cặp A, B. Lọc ngày và vuốt nhanh cả hai chiều trên mạng chậm. Đối chiếu tên, ảnh, vị trí và Sổ hành trình.
- [ ] Ngày 2, bật chế độ máy bay trên A, ghim ảnh, xác nhận ngày rồi đóng ứng dụng. Ngày 3 mở lại khi còn ngoại tuyến. Ảnh chờ vẫn mở được, ảnh đã gửi cần mạng. Xuất bản sao tiến độ và bưu thiếp, kiểm tra cả hai không chứa ảnh ghim.
- [ ] Nối mạng, chờ đồng bộ lượt rồi chọn **Làm mới và gửi lại** hai lần. Cả hai máy chỉ thấy một ảnh ngày 2. A sửa ngày, B làm mới kiểm tra. B mở ảnh, A xóa, B làm mới thấy ảnh khác hợp lệ hoặc album trống.
- [ ] Trên môi trường thử, mô phỏng kho từ chối ghi. Kiểm tra ảnh còn chờ, cả hai vẫn chơi và đồng bộ lượt. Khôi phục kho rồi gửi lại. Đối chiếu tệp bằng `node scripts/audit-photos.mjs` khi ngừng ghi.
- [ ] Sau khi gửi hết ảnh thật, dùng ảnh mẫu chờ để thử đổi chuyến trên cùng trình duyệt. Kiểm tra ảnh cũ không hiện và không gửi sang chuyến mới. Khôi phục trên máy khác, kiểm tra phiên cũ bị thu hồi. Trở về đúng chuyến và người trên máy gốc để xử lý ảnh chờ. Không xóa dữ liệu trình duyệt.

## Quyết định phát hành

Chỉ đánh dấu các bước đã trực tiếp kiểm tra. Ghi riêng lỗi và số đo trên mạng di động. Khóa bản ít nhất 48 giờ trước chuyến đi.

- Sai quyền xem hoặc lộ ảnh giữa chuyến thì dừng phát hành ảnh, chặn API ảnh bị lỗi và kiểm thử lại cả hai phiên sau khi sửa.
- Nếu lưới chậm hoặc vượt ngân sách, dùng lại giao diện danh sách P6 với API tương thích. Giữ DB, kho và hàng đợi IndexedDB. Không hạ schema hay xóa ảnh chờ.
- Khi đạt, xác nhận migration đến `003.sql`, đưa API hỗ trợ ứng dụng cũ lên trước giao diện. Kiểm tra cả hai máy dùng cùng bản sau khi cập nhật PWA.
