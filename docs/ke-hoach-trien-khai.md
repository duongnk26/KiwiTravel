# Sổ Ấn Kinh Kỳ · Kế hoạch triển khai 4N3Đ

**Quyết định đề xuất** — Dùng Vercel Hobby và Neon Free cho chuyến đi cá nhân của hai người. Ưu tiên chơi được khi mất sóng, giữ đúng chủ ấn và bảo toàn tiến độ khi hai máy kết nối lại. Mốc đầu tiên cần chứng minh là hai máy cùng chơi được một bảng 3×3 ở Lăng Minh Mạng.

Dự toán cho một lập trình viên toàn thời gian là **12–17 ngày công kỹ thuật**. Dành thêm **3–5 ngày công biên tập** cho 18 trạm và rà soát lộ trình, tùy khả năng tìm nguồn. Một người làm cả hai cần khoảng **15–22 ngày công**, chưa tính thời gian chờ xác minh thực địa. Nếu có người biên tập riêng, bắt đầu ngay sau P0 và chạy song song. Chốt bản đi Huế trước ngày khởi hành ít nhất 48 giờ.

## Hiện trạng cần tính vào kế hoạch

- Prototype v0.3.0 trong `index.html` có giả lập hai người trên cùng giao diện. Bộ kiểm thử dùng mã JavaScript nhúng trong HTML. Chưa có API đồng bộ hai thiết bị.
- `data/hue-stations.json` đủ 79 mục, 61 mục có nhãn `verified` kèm nguồn và 18 mục còn `needs_verification`. Đây là thống kê nhãn trong kho mã. Cần kiểm tra riêng khả năng nhìn thấy chi tiết tại điểm đứng.
- `scripts/extract-data.mjs` có thể ghi đè JSON từ HTML và đặt lại trạng thái kiểm chứng. Giữ nguyên dữ liệu hiện có cho đến khi thay đổi quy trình xuất.
- `npm test` dừng ở `scripts/verify.mjs:46` vì cấm khai báo `:root` trong khi quy chuẩn men lam yêu cầu biến màu. Các kiểm thử phía sau chưa chạy hết.

## Lộ trình và tiêu chí nghiệm thu

| Phase | Công | Công việc chính | Điều kiện chuyển phase |
|---|---:|---|---|
| P0 · Ổn định dữ liệu và kiểm thử | 1–2 ngày | Chọn JSON làm nguồn chuẩn, chuyển lệnh trích xuất cũ sang tệp tạm có diff. Kiểm tra đúng token men lam thay cho lệnh cấm `:root`. Tách kiểm thử dữ liệu, giao diện và luật chơi. | Chạy đủ bộ test, xử lý các lỗi phát hiện. ID và thứ tự 79 trạm ổn định, không mất nguồn hay nhãn kiểm chứng. |
| P1 · Chơi trên một máy | 2–3 ngày | Dựng Vite + React + TypeScript + Tailwind. Tách luật chơi thành hàm thuần dùng chung giữa giao diện và API. Dựng bảng Minh Mạng, chọn nhân vật, đóng ấn, xác nhận trượt, cứu ô và lưu cục bộ. Giữ giả lập đổi người ở môi trường dev. | Tải lại giữa lượt vẫn đúng trạng thái. Kiểm thử DOM và các đường Bingo cho cả bốn kích thước bảng. Có bản Vercel Preview để thử trên điện thoại. |
| P2 · Ghép và đồng bộ hai máy | 3–4 ngày | Thêm Vercel Functions, migration Neon, phòng riêng hai chỗ, QR mời một lần, khôi phục phiên, ghi theo giao dịch và đọc thay đổi theo phiên bản. | Hai máy thật chơi hết Minh Mạng. Máy thứ ba bị từ chối. Gửi trùng, tranh ấn, trượt đồng thời đều cho kết quả hợp lệ. Đo 95% thay đổi hiện trên máy kia trong 5 giây khi cả hai đang chơi, mạng ổn định và DB đã hoạt động. |
| P3 · Chơi ngoại tuyến | 2–3 ngày | Cài PWA, lưu giao diện, font, biểu tượng và gói nội dung theo phiên bản. Lưu trạng thái cùng hàng đợi trong IndexedDB. Hiện số thao tác chờ, lần đồng bộ cuối và nút thử lại. | Bật chế độ máy bay 30 phút, đóng và mở lại cả hai máy, tiếp tục chơi, nối mạng theo hai thứ tự. Hai máy khớp với máy chủ, mọi thao tác được xác nhận hoặc báo xung đột rõ ràng. |
| P4 · Hoàn thiện toàn bộ sổ | 2–3 ngày | Nạp đủ 5 di tích và 3 bảng chủ đề, 4 chân dung, ấn theo người, 12 món chấm sao độc lập, ghi chú và tổng kết. Rà lại giao diện men lam trên màn hình nhỏ. | Đủ 8 bảng, 49 trạm di tích và 30 mục chủ đề. Đúng thứ tự tham quan. Mỗi người chấm cùng một món mà vẫn giữ hai điểm riêng. Nội dung vượt qua kiểm duyệt bên dưới. |
| P5 · Diễn tập và phát hành | 2 ngày | Thử trên đúng hai điện thoại sẽ mang đi. Kiểm tra mạng yếu, mở lại sau khi DB ngủ, khôi phục thiết bị, xuất và phục hồi bản sao, rollback. Tạo chuyến thật tách khỏi dữ liệu diễn tập. | Đạt toàn bộ checklist xuất phát. Cả hai máy báo sẵn sàng ngoại tuyến trên cùng phiên bản. |
| P6 · Ảnh kỷ niệm, tùy chọn | +2–3 ngày | Nếu cần ảnh trong chuyến đi, làm trước P5 và kiểm tra lại lịch. Nén ảnh, bỏ vị trí EXIF, lưu kho riêng tư, chỉ ghi khóa tệp vào Neon Postgres. Hàng đợi ảnh độc lập với lượt chơi. | Kiểm tra quyền xem, xóa, tải lại sau lỗi và hạn mức kho ảnh. Nếu chưa đạt, dùng album trên điện thoại trong chuyến đi. |

### Kiểm duyệt nội dung · Chạy từ P0 đến P4

Dùng quy trình trong `.agents/skills/hue-fact-check/SKILL.md`. Biên tập viên kiểm tra nguồn, câu hỏi quan sát, đáp án, vị trí đứng và tình trạng tiếp cận. Ưu tiên trạm có thể ảnh hưởng lộ trình. Giữ nhãn giai thoại khi trình bày và tránh lấy giai thoại làm tiêu chí đúng sai.

| Nhóm | ID còn cần kiểm chứng |
|---|---|
| Di tích | dn-03, dn-06, dn-12, dn-13, mm-04, td-08, kd-05 |
| Kiến trúc | ar-02, ar-05, ar-09, ar-10, ar-11, ar-12 |
| Ẩm thực | cu-08, cu-10, cu-11 |
| Nhịp sống | ls-04, ls-05 |

Trước khi phát hành, thay câu hỏi thiếu căn cứ bằng một chi tiết đã xác minh tại cùng trạm, giữ nguyên ID và thứ tự. Nếu chưa có phương án đáng tin cậy, đánh dấu bản thử nghiệm. Tại hiện trường, nếu một khu vực đóng cửa, cho phép rời trạm và quay lại, giữ nguyên lượt, không tự tính trượt hay cấp ấn.

## Kiến trúc triển khai

- **Vercel** phục vụ bản build tĩnh của PWA và các hàm Node.js dưới `/api` cùng tên miền. Dùng một repo, dùng chung kiểu dữ liệu và bộ luật. Chỉ triển khai thư mục build và API, giữ prototype cùng tài liệu ngoài thư mục công khai.
- **Neon Postgres** lưu chuyến đi, thành viên, tiến độ và các thao tác đã xử lý. Dùng `pg` với kết nối pooled cho API, kết nối trực tiếp cho migration. Đặt hai dịch vụ gần nhau nếu có thể. Tách nhánh dữ liệu thử nghiệm khỏi production, tách biến môi trường. Chỉ phía máy chủ giữ chuỗi kết nối. [Hướng dẫn kết nối Neon](https://neon.com/docs/connect/connection-pooling)
- **Nội dung** đóng gói JSON tĩnh theo `contentVersion` và ghim phiên bản khi tạo chuyến. Giữ tệp phiên bản cũ trong thời gian chuyến đi. Chỉ cache tài nguyên tĩnh qua service worker. Dữ liệu riêng trong IndexedDB tách theo chuyến và người chơi.
- **Phiên cá nhân** dùng hai chỗ cố định. Chủ chuyến tạo phòng bằng quyền riêng của chủ app. QR chứa mã mời ngẫu nhiên dùng một lần, hết hạn sau 10 phút. Mỗi máy có cookie phiên HttpOnly, Secure, SameSite. API kiểm tra nguồn yêu cầu, thành viên và quyền từng hành động, suy ra người chơi từ phiên. Giới hạn thử mã. Giữ mã phục hồi riêng để cấp lại phiên và thu hồi máy cũ. Không ghi mã mời hay nội dung ghi chú vào log.

### Mô hình dữ liệu tối thiểu

| Bảng | Ràng buộc quan trọng |
|---|---|
| `trips` | ID, phiên bản nội dung, số phiên bản tiến độ tăng dần, thời gian tạo và kết thúc |
| `members`, `sessions`, `invites` | Hai vị trí duy nhất mỗi chuyến, nhân vật và tên, mã phiên và mã mời lưu dạng băm, hạn dùng, trạng thái thu hồi |
| `station_progress` | Một dòng mỗi chuyến và trạm, hai trạng thái cá nhân, tối đa một chủ ấn. Tính Bingo từ trạng thái này. |
| `player_entries` | Một dòng mỗi chuyến, trạm và người cho ghi chú, điểm món ăn và phiên bản chỉnh sửa. Chỉ trả ghi chú của chính người đang xem. |
| `operations` | Khóa duy nhất theo chuyến, thành viên và UUID thao tác. Lưu kết quả và phiên bản đã áp dụng để gửi lại an toàn. |

### Đồng bộ khi có sóng và mất sóng

1. Máy lưu thao tác và trạng thái tạm trong cùng giao dịch IndexedDB trước khi phản hồi thành công cục bộ. Khi có mạng gửi ngay `POST /api/actions`. Khi mất sóng hiện “Chờ đồng bộ”.
2. Máy chủ khóa dòng chuyến trong giao dịch ngắn, kiểm tra mã thao tác, đọc trạng thái mới nhất, áp dụng luật và tăng phiên bản nếu có thay đổi. Gửi lại cùng UUID nhận lại kết quả đã ghi. Với hai người, tuần tự hóa theo chuyến giúp tránh tranh chấp.
3. `GET /api/state?since=…` mỗi 4 giây khi mở bảng hoặc trạm và đang hoạt động. Nếu chưa đổi, trả phản hồi rỗng. Nếu đổi, trả trạng thái gọn của 79 trạm đã lọc quyền. Bỏ qua phản hồi cũ. Giãn lên 30 giây khi không tương tác, dừng khi ẩn hoặc mất mạng. Đồng bộ ngay khi mở lại.
4. Khi kết nối lại, tải trạng thái mới, phát lại theo thứ tự từng máy, giữ UUID cũ. Máy chủ nhận lượt đóng ấn hợp lệ đầu tiên giữ chủ ấn. Máy còn lại nhận thông báo và giữ ghi chú riêng. Hai lượt trượt của hai người được gộp nếu ô chưa có ấn. Không dùng đồng hồ điện thoại để phân xử. Không làm mất thao tác đang chờ khi tải trạng thái mới.
5. Nếu hết hạn phiên, dừng gửi đến khi khôi phục đúng người. Nếu lỗi mạng lặp lại, tăng thời gian thử lại. Nếu máy chủ ngừng hoạt động, tiếp tục chơi cục bộ và cho phép xuất hàng đợi để khôi phục.

### Những ca kiểm thử có quyền chặn phát hành

- `pending` không có `answerKey` hay `decode` trong DOM, kể cả khi người kia đã chơi. `reviewing` chỉ mở đáp án. Chỉ người hoàn tất lượt được xem giải mã. Khi đồng đội đã đóng ấn, người còn lại thấy chủ ấn và ô đã hoàn thành. Gói ngoại tuyến chứa nội dung nên mức chống lộ này chỉ áp dụng cho giao diện.
- Hủy xác nhận trượt giữ nguyên lượt. Một người trượt thì “Trạm kế tiếp” nhắc người còn lại cứu. Hai người trượt khóa mọi đường đi qua ô. Bỏ qua ô đã khóa hoặc đã có ấn. Theo prototype, chỉ bảng vuông có hai đường chéo.
- Mất phản hồi sau khi máy chủ đã ghi, gửi lại nhiều lần vẫn chỉ tính một lượt. Đóng ấn đồng thời chỉ có một chủ. Điểm món ăn, ghi chú và lượt thử của mỗi người độc lập.
- Chặn người ngoài phòng, mã mời dùng lại, giả mạo người chơi và hành động sai thứ tự. Dữ liệu Preview không thể ghi vào chuyến thật.

## Ngân sách vận hành

Theo [Vercel Hobby](https://vercel.com/docs/plans/hobby) và [điều khoản Hobby](https://vercel.com/legal/terms), dự án cá nhân này phù hợp với phạm vi sử dụng cá nhân hoặc phi thương mại. Gói gồm 1 triệu lượt gọi hàm và 100 GB Fast Data Transfer mỗi tháng. [Neon Free](https://neon.com/docs/introduction/plans) công bố 100 CU-giờ và 5 GB truyền dữ liệu ra mỗi dự án mỗi tháng, 1 GB lưu trữ Postgres mỗi dự án, tự ngủ sau 5 phút không hoạt động.

| Kịch bản dự toán | Mức sử dụng |
|---|---:|
| Hai máy mở liên tục 8 giờ/ngày × 4 ngày, đọc mỗi 4 giây | 57.600 lượt đọc, 5,76% hạn mức gọi hàm |
| Nếu trung bình mỗi lần đọc trả 5 KB từ DB | Khoảng 288 MB dữ liệu, chưa tính giao thức |
| DB hoạt động chung 32 giờ, trung bình 0,25–1 CU | 8–32 CU-giờ, chưa tính thời gian chờ ngủ và môi trường thử |

Đây là ước tính tải, chưa gồm ghi, lần thử lại, ảnh, tài nguyên tĩnh hay dự án khác dùng chung hạn mức. Kiểm tra dashboard sau diễn tập và mỗi tối. Nếu còn ít hạn mức, chuyển sang đồng bộ khi mở app, khi thao tác và khi bấm làm mới. Không chạy cron giữ DB thức. Mục tiêu chi phí hạ tầng là **0 USD** trong phạm vi miễn phí. Trước P6 kiểm tra khả dụng theo vùng và hạn mức thực tế của [Neon Object Storage](https://neon.com/pricing).

## Checklist xuất phát và khôi phục

- [ ] CI chạy kiểm tra schema, luật chơi, build, test DOM, test API trên DB thử và E2E hai phiên trình duyệt.
- [ ] Thử hai máy thật ở ngoài trời, mạng di động, khóa màn hình, chuyển app và chế độ máy bay. Tải trước trên Wi-Fi, ghép máy trong đúng bản PWA sẽ dùng.
- [ ] Xuất bản sao tiến độ và thao tác chờ trên từng máy, loại bỏ bí mật phiên. Thử phục hồi vào môi trường thử. Lặp lại việc xuất mỗi tối khi đi.
- [ ] Ghi lại bản triển khai ổn định. Chỉ thêm cột tương thích trước chuyến đi. Khi lỗi, quay lại bản Vercel đã thử, giữ dữ liệu và hàng đợi. Kiểm tra cả hai máy nhận đúng bản sau khi mở lại.
- [ ] Nếu đồng bộ lỗi kéo dài, chọn một máy làm sổ chung tạm thời, ghi lại người chơi từng lượt để đối soát. Không xóa dữ liệu trình duyệt hoặc cài lại khi còn thao tác chờ.
- [ ] Khóa phiên bản trước chuyến đi 48 giờ. Nếu thiếu thời gian, hoãn ảnh và trang trí tổng kết. Giữ kiểm thử hai máy, bảo vệ lượt, kiểm duyệt nội dung và khả năng chơi ngoại tuyến.
