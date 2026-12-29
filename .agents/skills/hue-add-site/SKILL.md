---
name: hue-add-site
description: Thêm địa điểm Bingo Huế, lập nháp, kiểm tra hoặc sửa bản đồ (map), sơ đồ, mặt bằng và lộ trình tham quan cho khu mới hoặc hiện có trong KiwiTravel. Đối chiếu Google Maps và thực địa, xin duyệt, tích hợp và kiểm thử hai người.
---

# Địa điểm và bản đồ tham quan trong Sổ Ấn Kinh Kỳ

Chạy lệnh từ gốc KiwiTravel. Đọc AGENTS.md, kiểm tra git status và lấy số liệu hiện hành từ data/hue-stations.json. Nếu yêu cầu chỉ thêm một ô vào bảng có sẵn, giữ ID các ô cũ và xử lý kích thước bảng riêng. Nếu chỉ sửa sử liệu, dùng [hue-fact-check](../hue-fact-check/SKILL.md).

## 1. Kiểm chứng mặt bằng trước khi chọn trạm hoặc sửa sơ đồ

Bắt buộc đọc và áp dụng [quy trình Phase 2](../../../docs/bao-tang-phase-2.md) mục 2–5 cho từng khu, kể cả khi chỉ sửa một đoạn. Nếu chỉ kiểm tra, trả danh sách sai lệch theo ID, căn cứ, ảnh hưởng và câu hỏi. Nếu lập phương án, thêm nháp đánh dấu khoảng trống. Chỉ sửa app khi được yêu cầu và trong phạm vi bản đã duyệt.

### Lập bản đối chiếu độc lập

1. Ghi phiên bản, ngày, phạm vi và nguồn được phép dùng. Lưu ảnh app cũ để so sau. Dựng riêng mặt bằng từ cổng khách vào, hướng nhìn, trục chính, lối ra, sân, khối nhà, cửa, tầng, vật cản và khu hạn chế. Phân biệt điểm đứng với vật cần nhìn. Quy đổi trái/phải của ảnh nhìn ngược.
2. Bắt buộc mở Google Maps đúng địa chỉ, xem lớp bản đồ và vệ tinh ở mức toàn khu và cụm cần rà. Ghi URL khung nhìn, ngày xem, ngày ảnh nếu biết, hướng Bắc, thước tỷ lệ và vùng khuất. Căn trục bằng hai mốc chung với sơ đồ tại chỗ hoặc ảnh thực địa, kiểm tra lật trái/phải bằng mốc thứ ba lệch trục. Xoay cả khu cho cổng ở dưới, co giãn đều. So đường bao, tỷ lệ, khoảng trống, trước/sau và hai bên rồi mới so với app.
3. Ghim tên, bài viết, nhãn `verified`, tọa độ app và ảnh chuẩn không chứng minh lối đi. Với mỗi quan hệ quyết định hướng đi, cần bằng chứng trực tiếp đúng góc nhìn và đối chiếu độc lập. Xác minh riêng từng cửa, lần rẽ, đổi tầng, đường quay lại và chỗ gửi/lấy đồ bằng biển, chuỗi ảnh hoặc ghi nhận tại chỗ. Tách lối có thể đi khỏi tuyến đề xuất. Không suy ra cửa mở hay vị trí tủ từ mái nhà.
4. Theo mẫu mục 3 Phase 2, ghi từng nhận định, ID, nguồn, ngày, hướng, mốc chung, giới hạn, mâu thuẫn, trạng thái và phần bị dừng. Khi triển khai, bổ sung vào [nhật ký tuyến](../../../docs/doi-chieu-lo-trinh.md) theo ngày, giữ lịch sử. Mở lại nhận định liên quan khi đổi trưng bày, cửa hoặc trùng tu. Rà thông báo tiếp cận trong 48 giờ trước chuyến đi.

### Dừng và hỏi chủ dự án

- Nếu không xem được Google Maps, thiếu mốc hoặc mái bị che, ghi “chưa đối chiếu được” cho phần đó. Xin ảnh màn hình có hướng và mốc hoặc xin duyệt nguồn thay thế. Nếu nguồn trái nhau, kiểm tra ngày, góc nhìn, thay đổi hiện trạng và giữ cả hai nguồn.
- Thiếu hoặc còn mâu thuẫn thì dừng phần phụ thuộc. Chưa rõ cổng hay trục thì dừng cả mặt bằng. Chỉ biết tương đối thì đề xuất vùng quan sát hoặc danh sách để duyệt. Không tự nối nét, đoán tọa độ hay dùng `field-check` để cho qua.
- Gom câu hỏi theo khu. Nêu ID, điều đã biết, phần thiếu, tác động và ảnh cần xin (điểm đứng, hướng, mốc, ngày). **Hỏi và chờ đồng ý trước khi mở rộng** sang ảnh cộng đồng Google Maps, ảnh 360°, video, bài cá nhân hoặc nguồn ngoài phạm vi. Nếu được phép, kiểm tra biển tên, ngày, ảnh lật và mốc chung giữa từng cặp ảnh. Loại ảnh trùng nguồn, nhầm nơi hoặc lỗi thời. Không tự đăng lại ảnh. Nếu vẫn thiếu, giữ trống và hỏi lại.
- Trình mặt bằng cùng hướng với ảnh app, bảng sai lệch và phần chưa rõ. Ghi người duyệt, ngày, phiên bản và quyết định. Duyệt tìm nguồn không thay cho duyệt mặt bằng hay yêu cầu tích hợp. Không suy ra đồng ý từ im lặng.

### Tạo nháp cho khu mới

Nếu sửa bản đồ cũ, giữ ID và bỏ qua bước tạo bảng mới. Chỉ làm các bước nội dung và tích hợp liên quan đến thay đổi đã duyệt.

- Tra cả tên khác, ID và vị trí trong các bảng hiện có để tránh trùng địa điểm. Chọn các điểm quan sát thực sự tiếp cận được từ cổng vào đến lối ra. Kiểm tra nguồn hiện hành về trùng tu và khu vực hạn chế.
- Chọn kích thước theo số chi tiết có thể kiểm chứng. Mẫu hỗ trợ 2×3, 3×3, 4×4 (cột × hàng). Dùng slug không dấu và tiền tố hai chữ cái chưa dùng. Với kích thước khác, kiểm tra thêm bố cục và luật Bingo.
- Tạo tệp mới trong thư mục tạm. Ví dụ dưới đây chỉ minh họa cú pháp.

```sh
dir=$(mktemp -d)
node .agents/skills/hue-add-site/scripts/draft.mjs diem-mau xy 2x3 "Điểm mẫu" "$dir/site.json"
```

Script tạo ba phần liên kết theo ID và từ chối ghi đè. Nếu chỉ cần nháp, giao tệp ở vị trí người dùng có thể mở, ghi rõ phần chưa xác minh và dừng trước bước tích hợp.

## 2. Soạn nội dung và sơ đồ

- Áp dụng [hue-fact-check](../hue-fact-check/SKILL.md) cho các trạm mới. Đối chiếu nguồn chính thống, ảnh hiện trạng và tuyến đi. Lưu nguồn cụ thể theo trạm, lập hồ sơ cụm mới theo data/cum-6.json khi có đợt kiểm chứng mới. Giữ nguyên hồ sơ cũ.
- Điền tên ngắn, mô tả tuyến, tên trạm, phụ đề, icon có trong app/src/views.js và vị trí. Viết `spot` hướng mắt người chơi tới một chi tiết. Câu hỏi có đúng một đáp án, bốn lựa chọn cố định khác nhau, không thêm tiền tố A–D. Đặt `answerIndex` từ 0 đến 3. Đọc lại lựa chọn đúng cùng 2–3 cặp `answerKey` và `decode`. Tránh tiết lộ qua tên, mô tả hay lời đọc trước khi chốt. Gắn `giai_thoai` và [Giai thoại] khi phù hợp.
- Chỉ đánh dấu `verified` và bỏ `factCheckTodo` khi có đủ bằng chứng. Nếu thiếu, thay bằng chi tiết có nguồn hoặc giữ nháp ngoài dữ liệu phát hành và báo rõ điểm cần xác minh.
- Điền `route.note`, nguồn tuyến và từng `anchorId`. Mỗi ID xuất hiện đúng một lần trong `stops` theo thứ tự đi bộ. `point` và từng điểm trong `via` là tọa độ sơ đồ [x,y] trong 0–(route.width ?? 360) và 0–route.height. Giữ `field-check` khi cần khảo sát. Kiểm tra thứ tự và khoảng cách nhãn ở màn hình hẹp.

### Chuyển mặt bằng đã duyệt thành sơ đồ

- Ghi URL công khai vào `route.sources`, chỉ ghi mã ảnh riêng trong nhật ký. Đặt `point` ở chỗ đứng, dùng chung `anchorId` cho một vùng quan sát. Vẽ khối nhà trong `plans`, giữ biểu tượng trong đường bao. Nới vùng kéo hoặc dời nhãn thay vì bóp méo mặt bằng.
- Đặt `via` trên trạm đích cho từng góc rẽ đã kiểm chứng. Rà đường cắt tường, hồ và khu cấm. Bỏ `via` có thể tạo đường thẳng giả. Đoạn lấy giày còn phụ thuộc thứ tự `bt-06.via`. Nếu chưa thể ngắt nét hoặc dùng danh sách như đã duyệt, giữ nháp ngoài dữ liệu phát hành và trình phương án riêng.
- So chỉ dẫn, ghi chú, câu hỏi và lời đọc. Ghi mâu thuẫn audio để xử lý riêng. Không để lộ đáp án trạm liền kề.

## 3. Tích hợp

1. Nối `board` vào `historicalSites` trong data/hue-stations.json, gán `route` vào `sites[board.id]` trong data/hue-routes.json, ghép các khóa `progress` vào fixtures/demo-progress.json. Giữ nguyên dữ liệu cũ. Tính lại meta.counts, factCheckNote và tăng meta.version. Không sửa tay vùng STATIONS trong index.html.
2. Bổ sung nền sơ đồ theo ID vào `plans` ở app/src/routeMap.js. Kiểm tra `planFor` trong shared/routes.ts trả về tuyến hợp lệ vì app có thể âm thầm chuyển sang danh sách. Rà mục tiêu trong app/src/SealsView.tsx, các bộ đếm và nhãn trên cả app lẫn prototype.
3. Cập nhật shared/vision.ts và VISION_SITE_OPTIONS trong app/src/siteGeo.ts. Chỉ thêm geofence khi có tọa độ địa lý đáng tin cậy, xếp bán kính nhỏ trước. Rà knowledge/ và chạy npm run kb:verify nếu bổ sung kho tri thức.
4. Trong app/src/storage.ts, hỗ trợ bản ngay trước khi tăng phiên bản và kiểm tra các bản cũ theo tập ID của từng bản. Ghép tiến độ cũ lên trạng thái trống. Kiểm thử giữ ấn, lựa chọn, ghi chú và sao. server/handler.ts trả 409 khi trips.content lệch phiên bản. Chuẩn bị và kiểm thử đường nâng cấp chuyến cũ trên dữ liệu thử, giữ nguyên kiểm tra phiên bản. Không tự chạy migration trên production.
5. Rà scripts/tts.mjs và scripts/tts.test.mjs. Với trạm có thuyết minh, cập nhật docs/thuyet-minh/{ban-nhap/,tien-do.md,tts.json} theo mẫu, kiểm tra phiên bản và chạy npm run tts:check:all. Nếu chưa có lời đọc, tách rõ phạm vi danh mục đã duyệt và kiểm thử trạm thiếu audio. Giữ nguyên các đợt xuất đã chốt như dot-27 và checksum. Không tạo bản thu giả, tự gọi dịch vụ tính phí hay phát hành audio.
6. Thêm bảng vào layout trước nhóm phụ trong scripts/verify-data.mjs. Rà cả mốc slice, tổng trạm, giai thoại, phân bố đáp án và thông báo sync. Điều chỉnh kỳ vọng theo số liệu mới trong scripts/verify-gameplay.mjs và tests/{game,ui,api}.test.*, tests/e2e/. Mỗi bảng thêm cols + rows đường, cộng hai nếu vuông. Giữ kiểm tra độc lập cho ID, kích thước và phiên bản cũ. Không thay hàng loạt số trong tài liệu lịch sử hay dữ liệu đóng băng.

## 4. Nghiệm thu

Viết kỳ vọng theo mã bằng chứng đã duyệt trước khi so tọa độ trong `tests/game.test.ts`. Thử trên bản tạm các lỗi đảo bên, gộp nhà, bỏ lượt lấy giày hoặc thêm mũi tên chưa xác minh. Không cố định đường chữ U 8 → 9 chỉ vì ảnh cũ có nét đó. So chế độ kéo và toàn cảnh với bản duyệt ở 320, 390 và 430 px. Rà tỷ lệ, chiều mũi tên, số, nhãn, vùng chạm và trạm kế tiếp. Giải thích từng thay đổi trước khi cập nhật ảnh chuẩn.

```sh
npm run sync:data && npm run check:sync && npm test
npm run build
npm run test:e2e
```

Chạy npm run test:api với cơ sở dữ liệu thử khi kiểm tra luồng hai máy. Kiểm tra trên màn hình di động từ danh sách di tích đến sơ đồ, bảng và từng trạm. Thử đúng ngay, sai rồi cứu đúng, sai cả hai, tải lại và khôi phục chuyến cũ. Khi chờ cứu, giữ đủ bốn lựa chọn, ẩn lựa chọn của người kia trên API và ẩn đáp án, giải mã, bản chép lời trong DOM. Kiểm tra khóa các đường qua ô trượt, chủ ấn và trạm kế tiếp.

Xem lại diff. Báo tên, ID, số trạm trước và sau, nguồn, kết quả kiểm thử, trạng thái audio, phần cần khảo sát và tình trạng nâng cấp chuyến cũ. Phân biệt tích hợp cục bộ với triển khai thực tế.
