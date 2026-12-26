# Đợt 3 · Sắc phong

Kế hoạch dành cho nhánh `feat/seals-progression` sau khi phát hành Hồi ký. Đợt này chỉ thay đổi cách tính và trình bày thành tích. Giữ nguyên 97 trạm, nội dung 0.5.0, API, cơ sở dữ liệu, IndexedDB và bản sao P5.

## 1. Mười danh hiệu áp dụng cho mọi chuyến

Tính lại từ tiến độ hiện có mỗi khi dữ liệu thay đổi. Giữ mã sáu danh hiệu cũ. Năm danh hiệu tăng ngưỡng, riêng Khai Mở Cố Đô giữ nguyên như tài liệu gốc. Chuyến cũ có thể mất trạng thái đạt nhưng giữ toàn bộ ấn, điểm sao, ảnh và ghi chú. Hiện chú thích trong tab “Danh hiệu được tính lại theo mốc mới cho mọi chuyến. Các ấn đã đóng vẫn được giữ nguyên.”

| Nhóm | Mã | Danh hiệu | Điều kiện |
|---|---|---|---|
| Nhập môn | `khai-mo` | Khai Mở Cố Đô | 1 đường Bingo hoặc 5 ấn |
| Chuyên sâu | `noi-cung` | Quốc Sử Biên Tu | 8/16 ấn Đại Nội |
| Chuyên sâu | `tam-lang` | Thông Hiểu Tam Lăng | Ít nhất 4 ấn tại mỗi nơi trong 2/3 lăng Minh Mạng, Tự Đức, Khải Định |
| Chuyên sâu | `di-san-moi` | Hương Giang Cổ Tự & Học Phủ | Ít nhất 3 ấn tại mỗi nơi trong 2/4 khu Thiên Mụ, An Định, Quốc Học, Bảo tàng Cổ vật |
| Chuyên sâu | `cong-bo` | Công Bộ Thị Lang | 5/12 ấn Kiến trúc |
| Chuyên sâu | `ngu-thien` | Tinh Hoa Thượng Thiện | 5/12 ấn Ẩm thực và đã chấm sao ít nhất 3 món khác nhau |
| Song hành | `dong-tam` | Đồng Tâm Cứu Ấn | Tổng cộng 2 lần cứu ô thành công, có thể do cùng một người cứu |
| Song hành | `tri-ky` | Tri Kỷ Cố Đô | 25/97 ấn và 3/6 ấn Nhịp sống |
| Kết chuyến | `tam-hoi` | Tam Hội Kinh Kỳ | Có ít nhất một đường Bingo trên mỗi bảng trong 3 bảng khác nhau |
| Kết chuyến | `toan-thu` | Kinh Kỳ Toàn Thư | 50/97 ấn |

Các mốc là mức tối thiểu. Một món có ít nhất một người chấm sao được tính một lần dù cả hai cùng chấm. Hai điều kiện của Tinh Hoa Thượng Thiện được đếm độc lập. Bảng nhỏ có nhiều đường Bingo chỉ đóng góp một bảng cho Tam Hội. Hai bảng đủ ấn không thay thế mốc 50.

## 2. Tính toán và giao diện

1. Trong `shared/seals.ts`, nhận tiến độ 97 trạm gồm điểm sao tùy chọn theo người và dùng kết quả thống kê 11 bảng của `getBoardStats`. Trả về danh sách theo thứ tự bảng trên với nhóm, điều kiện, trạng thái đạt, các chỉ số có nhãn, giá trị và mục tiêu. Dùng chung cho tab Sắc phong, Hồi ký và bưu thiếp. Danh hiệu cao nhất là mục đạt cuối cùng trong thứ tự trên. Không có mục đạt thì ẩn dòng danh hiệu.
2. Thay phần HTML Sắc phong và hộp thoại cũ bằng React `SealsView` và hộp thoại có thể mở từ mọi màn hình. Hiện tên, chân dung, ấn riêng, số trạm đóng ấn và số lần cứu của từng người. Một lần cứu yêu cầu người đó đóng ấn và người kia đã sai. Chỉ tính ô khóa khi cả hai cùng sai. Tổng đường Bingo vẫn đếm mọi đường thắng.
3. Giữ tiến độ 4 mảng. Mở rộng Di tích để xem 8 nơi, số ấn từng nơi và nút vào đúng bảng Bingo. Mỗi thẻ khóa có thanh 4px và số hiện tại/mục tiêu. Tách các điều kiện “và”, “hoặc” thành từng dòng, hiển thị số nơi đủ mốc và chi tiết từng nơi cho hai danh hiệu nhiều di tích. Giới hạn độ dài thanh ở 100%. Dùng hệ men lam Huế, chữ từ 12px, hỗ trợ tên dài và màn hình 320px.
4. Hộp thoại hiển thị điều kiện còn thiếu hoặc chứng nhận có tên hai người và dấu ĐẠT. Cho đóng bằng nút, nền ngoài và Escape, trả tiêu điểm về nút mở. Không đọc hoặc hiển thị đáp án, giải mã và lựa chọn riêng trong tab này.

## 3. Thông báo và ảnh chia sẻ

- Chơi thử một máy dùng trạng thái cục bộ. Chuyến hai máy hiển thị tiến độ dự kiến từ dữ liệu hiện trên máy. Với việc chúc mừng và cấp ảnh chứng nhận, dùng dữ liệu máy chủ gần nhất kèm điểm sao của cả hai người, qua `project({ ...journal, pending: [] })`. Truyền dữ liệu đã xác nhận từ Pair xuống Phone. Nếu chỉ đạt nhờ thao tác đang chờ, ghi “Chờ đồng bộ” và chưa cho lưu chứng nhận. Khi có xung đột, cập nhật theo kết quả máy chủ.
- Khởi tạo tập mã đã đạt cho từng chuyến ở lần hiển thị đầu tiên. So sánh các lần cập nhật tiếp theo, chỉ báo những mã mới đạt. Không báo lại khi đổi tab, đổi người chơi, khôi phục chuyến, mở bản sao chỉ xem hoặc tải lại. Khi đổi chuyến, xóa hàng đợi và lập mốc mới. Không lưu lịch sử thưởng vào dữ liệu chuyến.
- Xếp hàng thông báo theo thứ tự danh hiệu. Đợi đóng hộp thoại trạm, album, Soi ảnh hoặc thông báo đang có. Hiện tên danh hiệu và nút “Xem Sắc phong” trong 6 giây, tạm dừng khi đang focus. Mở đúng chứng nhận và giữ màn hình trước đó khi đóng.
- Dùng Canvas và font nội bộ để xuất PNG 1080 × 1080 khi bấm “Lưu ảnh Sắc phong”. Viền kép lam, tên danh hiệu bằng Source Serif 4, hai tên người chơi bằng Be Vietnam Pro, dấu vuông đỏ son ĐẠT. Tự ngắt dòng cho tên dài, chờ font sẵn sàng. Không chụp DOM, không lấy ảnh, ghi chú, đáp án hoặc mã chuyến. Chặn bấm lặp và cho thử lại nếu lỗi. Bản sao chỉ xem không cấp chứng nhận mới. Giữ nguyên ba mẫu bưu thiếp Hồi ký 1080 × 1440.

## 4. Nghiệm thu trước khi đề nghị phát hành

- Unit test dưới, đúng và trên từng mốc, cả hai nhánh Khai Mở, điều kiện kép, chấm trùng một món, cứu ô một phía, trượt một người, khóa cả hai, nhiều Bingo cùng bảng. 97 ấn không cứu và không chấm sao đạt 8/10. Thêm sao cho 3 món đạt 9/10. Với 2 lần cứu hợp lệ và 3 món có sao đạt 10/10.
- Chuyến cũ có 6 ấn Đại Nội chưa đủ Quốc Sử Biên Tu. Đảm bảo dữ liệu trước và sau khi xem giữ nguyên, mở được bản sao P5 và chuyến 0.5.0. Hồi ký và bưu thiếp chọn đúng danh hiệu cao nhất sau khi đổi ngưỡng.
- Kiểm tra thông báo một lần, nhiều danh hiệu cùng lượt, thay đổi từ máy kia, mất mạng và xung đột. Kiểm tra đóng mở bằng bàn phím, ghi chú riêng, nội dung trạm chưa kết thúc và sau một lượt sai. Thử tải PNG có tên dài khi offline và kiểm tra kích thước tệp ảnh.
- Chạy Chromium và WebKit ở 320, 390 và 430px, không cuộn ngang. Thay riêng so khớp pixel tab Sắc phong với prototype P0 bằng bài kiểm thử giao diện mới. Giữ kiểm tra P0 cho trang chính, bảng và hộp thoại trạm.
- Chạy `npm run check:sync`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` và `npm run test:api` với PostgreSQL tạm. Xác minh Preview có đủ audio trước khi đề nghị phát hành riêng đợt 3.
