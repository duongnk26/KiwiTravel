# P6 · Nhật ký ảnh Kinh Kỳ

Đề xuất nâng cấp **Hồi ký → Ảnh kỷ niệm** cho chuyến hai máy. Giữ thao tác **Xem và ghim ảnh** tại trạm. Phạm vi bắt đầu từ [P6 hiện có](../README.md#p6--ảnh-kỷ-niệm). Ước tính dưới đây tính thêm cho một người phát triển, đã gồm kiểm thử từng phần, giả định có kho thử riêng.

| Đợt | Kết quả | Phụ thuộc | Công dự kiến |
|---|---|---|---:|
| P6.1 | Bản xem trước với dữ liệu mẫu | P6 | 0,5 ngày |
| P6.2 | Lưới ảnh thật, ghép cặp theo trạm | P6.1 | 1,5–2,5 ngày |
| P6.3 | Xem toàn màn hình, vuốt chuyển ảnh | P6.2 | 1 ngày |
| P6.4 | Nhật ký theo ngày 1–4 | P6.2 | 2–3 ngày |
| P6.5 | Diễn tập hai máy cho phạm vi đã chọn | Các đợt sẽ phát hành | 0,5–1 ngày |

**Mốc nên phát hành đầu tiên** là P6.1 + P6.2 + P6.5, khoảng 2,5–4 ngày công. Chạm ảnh để mở lớn ngay trong hộp thoại hiện có. Có thể thêm P6.3 hoặc P6.4 độc lập rồi diễn tập lại trước mỗi lần phát hành. Làm cả năm đợt trong một lượt dự kiến 5,5–8 ngày công. Giữ mốc khóa phiên bản 48 giờ trước chuyến đi theo [kế hoạch chung](ke-hoach-trien-khai.md).

## P6.1 · Kiểm tra bố cục trên điện thoại

- Dựng giao diện React với dữ liệu mẫu tách khỏi chuyến thật. Thử hai màn hình gồm hộp ghim tại trạm và album mở từ Hồi ký. Giữ tiêu đề Source Serif 4, nội dung Be Vietnam Pro, nền trắng, viền 2 px, góc 6 px theo hệ men lam.
- Album có hai cột. Hai ảnh cùng trạm nằm cạnh nhau theo thứ tự người chơi. Nếu trạm chỉ có một ảnh, xếp chung hàng với ảnh đơn kế tiếp khi có thể. Giữ cặp trọn hàng. Bên dưới từng ảnh có tên trạm và tên người ghim. Góc ảnh có ấn tròn đỏ hoặc vuông lam theo hồ sơ, phân biệt với kết quả đóng ấn Bingo.
- Tại trạm, ưu tiên nút chọn ảnh nếu còn chỗ. Sau khi chọn, hiện ảnh chờ và nút bỏ ảnh chờ. Giữ xác nhận xóa và thao tác làm mới.
- **Đạt khi** màn hình rộng 320, 390 và 430 px không cuộn ngang, tên dài xuống dòng, ảnh dọc và ngang không méo. Có mẫu cho album trống, một ảnh, đủ cặp, chờ gửi và lỗi tải.

## P6.2 · Lưới ảnh thật và quyền xem

- Trong `server/photos.ts`, giữ `list` chỉ trả thông tin ảnh được phép xem. Thêm thao tác lấy ảnh nhỏ theo ID với cùng điều kiện quyền như `get`. Dùng Sharp tạo JPEG cạnh dài tối đa 400 px từ ảnh đã xử lý, lưu riêng trong kho private. Ảnh cũ hoặc thiếu bản nhỏ được tạo khi cần. Nếu lỗi, hiện nút thử lại và vẫn cho mở ảnh lớn. Xóa cả hai kích thước và kiểm tra tệp còn sót khi thao tác bị gián đoạn.
- Trong `app/src/Photos.tsx`, gộp ảnh chờ của đúng người và chuyến với danh sách máy chủ, loại trùng theo ID. Sắp theo thứ tự bảng, trạm và người chơi. Chỉ tải ảnh nhỏ gần vùng nhìn, tối đa 3 yêu cầu cùng lúc. Xóa bộ nhớ tạm khi đổi phiên hoặc ảnh mất quyền xem. Giữ hàng đợi IndexedDB hiện tại.
- **Đạt khi** với 79 trạm × 2 người, mở album không gọi `get` ảnh lớn và không tải cả 158 ảnh nhỏ ngay. Đo lưu lượng lần mở đầu và dung lượng kho có thêm bản nhỏ. Người còn lượt cứu chưa được xem ảnh, kể cả qua số đếm, ô giữ chỗ hoặc yêu cầu trực tiếp. Chỉ chủ ảnh xóa được. Máy kia làm mới thấy đúng thay đổi.

## P6.3 · Xem toàn màn hình

- Mở đúng ảnh được chạm, hiển thị trọn khung, tên trạm, người ghim và vị trí trong danh sách đang xem. Vuốt ngang hoặc dùng nút trước và sau. Chỉ tải ảnh lớn khi mở. Bỏ qua phản hồi cũ khi chuyển ảnh nhanh.
- **Đạt khi** vuốt nhanh trên mạng chậm không ghép sai tên với ảnh. Đóng bằng nút hoặc phím Escape trả về đúng vị trí cuộn và tiêu điểm. Khi ảnh đang xem bị xóa, làm mới sẽ chuyển sang ảnh hợp lệ hoặc về album trống.

## P6.4 · Tự nhận diện và chỉnh ngày hành trình

- Đề xuất nhãn **Tất cả · Ngày 1 · Ngày 2 · Ngày 3 · Ngày 4 · Chưa phân ngày**. Chỉ hiện nhóm cuối khi cần. Bảng `photos` hiện chưa có ngày tham quan. Chuyến có thể tạo từ trước và ảnh có thể gửi sau khi nối mạng.
- Lưới ảnh và Sổ hành trình dùng chung ảnh được phép xem từ cả 79 mục thuộc Di tích & Lịch sử, Kiến trúc, Ẩm thực và Nhịp sống. Sổ chỉ đưa vào các mục có ảnh, xen kẽ theo ngày. Có thể kèm điểm sao từng người nếu đã chấm món.
- Đặt ngày khởi hành chung cho hai máy khi tạo chuyến hoặc bổ sung cho chuyến cũ. Tính ngày 1–4 theo lịch Việt Nam, ngày khởi hành là ngày 1. Ưu tiên ngày chủ ảnh chọn, sau đó đến ngày chụp EXIF đọc trên máy trước khi nén, thời điểm hoàn thành trạm nếu có, cuối cùng là lúc ghim. Nếu thiếu ngày khởi hành hoặc ngày nhận diện ngoài chuyến, để Chưa phân ngày và mời chọn tay. Không gửi EXIF lên máy chủ.
- Hiển thị ngày gợi ý khi ghim. Chủ ảnh có thể sửa hoặc bỏ ngày trước và sau khi gửi. Lưu lựa chọn trong hàng đợi và cột tùy chọn `visit_day` giới hạn 1–4. Không tự tính lại khi gửi lại. Triển khai migration và API trước giao diện, hỗ trợ ứng dụng cũ gửi thiếu trường này.
- Kiểm thử ảnh thiếu EXIF, ảnh ngoài chuyến, thời điểm sát nửa đêm và đồng bộ sau khi sửa ngày.
- **Đạt khi** ảnh ghim ngày 2 gửi ngày 3 vẫn thuộc ngày 2 trên cả hai máy sau làm mới. Ảnh cũ và ảnh chờ cũ vẫn mở được trong nhóm chưa phân ngày. Hai ảnh khác ngày ở cùng trạm vẫn ghép đôi trong Tất cả. Khi lọc ngày, chỉ hiện ảnh khớp và vuốt trong tập đã lọc.

## P6.5 · Diễn tập và phát hành

- Chạy `npm run sync:data`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e` và `npm run test:api` với DB và kho ảnh thử riêng. Bổ sung ca kiểm thử theo tiêu chí từng đợt.
- Trên hai điện thoại, thử một người trượt và người kia cứu ô, hai người cùng ghim, mất mạng qua đêm, mở lại, gửi lại, xóa, làm mới và đổi phiên. Kiểm tra ảnh chờ không mất, không nhân đôi, không lộ giữa các chuyến. Ảnh đã gửi vẫn cần mạng để tải. Lỗi kho ảnh không được cản lượt chơi.
- Nếu lưới chậm hoặc vượt ngân sách, quay về danh sách P6 với API tương thích và giữ hàng đợi. Nếu sai quyền xem, dừng phát hành tính năng ảnh cho đến khi sửa và kiểm thử lại. Không đưa ảnh vào gói cache PWA, bản sao tiến độ hoặc bưu thiếp.
