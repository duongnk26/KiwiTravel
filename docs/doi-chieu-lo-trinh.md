# Đối chiếu sơ đồ tham quan

## Xác nhận thực địa ngày 30/12/2026

Theo xác nhận của chủ dự án, Chùa Thiên Mụ (6 trạm) và Bảo tàng Cổ vật Cung đình Huế (9 trạm) đã được kiểm chứng thực tế. Ghi `access: field-verified` cho 15 trạm. Đại Nội, Minh Mạng, Tự Đức, Khải Định, An Định và Quốc Học còn 55 trạm `field-check`. Ngày ghi nhận khác với ngày đi thực tế chưa được cung cấp.

### Duyệt sửa & tích hợp 2 sơ đồ Lăng Khải Định và Lăng Tự Đức (30/12/2026)

- **Lăng Khải Định (`khai-dinh`, `360×670`):** Vẽ lại nền tách sân dưới và hai khối nhà hai bên, ba dải bậc, Bi Đình có rào trước bia, hai nhánh thang kẹp nhà bia tách khỏi thang trước mặt tiền. Gom `kd-02` và `kd-03` vào vùng quan sát chung đầu sân chầu. Thêm `gap: true` tại `kd-02`, `kd-03`, `kd-05`, `kd-07`, `kd-08`, `kd-09` (bỏ toàn bộ `via` suy đoán). Đổi `kd-06.spot` sang “theo biển chỉ lối vào khu tham quan”. Giữ `access: field-check` chờ xác nhận thực địa về cổng khách/lối ra, biển phân luồng sau Bi Đình, thềm `kd-05`, cửa vào/ra Cung Thiên Định và góc nhìn `kd-08..09`. Xem [khai-dinh-phase-2.md](khai-dinh-phase-2.md).
- **Lăng Tự Đức (`tu-duc`, `560×520`, mở rộng `3×4` · 12 trạm, bản `0.7.0`):** Vẽ lại mặt bằng ngang hai trục Đông–Tây, hồ Lưu Khiêm bên phải, đảo Tịnh Khiêm, cầu nối và tách riêng Dũ Khiêm Tạ / Xung Khiêm Tạ, mở rộng khu tẩm điện tách rõ Khiêm Cung Môn, Pháp/Lễ Khiêm Vu, Điện Hòa Khiêm, Minh Khiêm Đường và Lương Khiêm Điện, trục khu mộ Đông → Tây (Bái Đình → Nhà bia → Tiểu Khiêm Trì → Bửu Thành). Bổ sung 3 trạm `td-10` (Dũ Khiêm Tạ), `td-11` (Điện Hòa Khiêm), `td-12` (Lương Khiêm Điện) theo hồ sơ [cum-8.json](../data/cum-8.json); đổi tiêu đề `td-05` thành “Nhà hát cổ” để không trùng `td-11` và không lộ đáp án “Minh Khiêm Đường”. Thêm `gap: true` tại `td-04`, `td-11`, `td-05`, `td-12`, `td-06`, `td-08`, `td-09` (bỏ toàn bộ `via` cắt tường/hồ). Tổng app tăng `100 → 103` trạm (`75` đường Bingo). Chưa thu audio cho 3 trạm mới. Giữ `access: field-check` chờ xác nhận theo [cau-hoi-kiem-chung-lang.md](cau-hoi-kiem-chung-lang.md). Xem [tu-duc-phase-2.md](tu-duc-phase-2.md).
- **Cơ chế kỹ thuật:** Bổ sung cờ tùy chọn `gap: boolean` trong `shared/routes.ts` và `app/src/routeMap.js` để ngắt nét lộ trình mà không vẽ đường thẳng giả; chỉ giữ tô màu đỏ son cho đoạn lấy giày ở Bảo tàng.

## Hồ sơ ngày 29/12/2026

Bản 0.6.0 (8 di tích · 70 điểm). Mỗi điểm trong [dữ liệu tuyến](../data/hue-routes.json) có ID đối chiếu với câu hỏi tại trạm, khu vực quan sát và vị trí minh họa. Nguồn cấp khu chỉ hỗ trợ nhận diện bố cục. Nguồn riêng từng trạm nằm trong [danh mục](../data/hue-stations.json). Nhãn verified của nội dung không chứng nhận đường đi.

## So sánh với thứ tự gốc

Các số trong bảng là phần số của ID gốc. Số trên màn hình tính theo vị trí mới.

| Khu | Trước → sau | Căn cứ và phần cần kiểm tra |
|---|---|---|
| Đại Nội | 1–7, 8, 9, 10, 11–16 → 1–7, 9, 10, 8, 11–16 | [Cục Du lịch](https://vietnamtourism.vn/index.php/tourism/items/446/1) đặt Cửu Đỉnh trước sân Thế Miếu cạnh Hiển Lâm Các. Đề xuất tiếp cận cụm từ phía Hiển Lâm Các rồi đi về Diên Thọ để giảm quay đầu. Kiểm tra cửa thông từ Tả Hữu Vu, lối phía tây, đường ra Hiển Nhơn. |
| Minh Mạng | Giữ 1–9 | [Trung tâm Bảo tồn](https://vdt.hueworldheritage.org.vn/diem-den/lang-minh-mang) mô tả cổng phụ. Đường vòng bên sơ đồ chỉ minh họa, chọn bên theo biển hiện hành. Kiểm tra cầu, chân đồi và đường quay ra. |
| Tự Đức | Giữ 1–9 | [Mô tả khu lăng](https://eticket.hueworldheritage.org.vn/diem-den/lang-tu-duc) cho biết đường uốn quanh khu tẩm. Kiểm tra bờ hồ, lối từ thủy tạ về cổng và đoạn từ điện ra sân chầu. |
| Khải Định | Giữ 1–9 | [Tư liệu ảnh](https://artsandculture.google.com/story/the-unique-architecture-of-khai-dinh-tomb-quang-binh-tourism-department/bAWhhXL29g5ZIQ?hl=vi). Gom 7–9 cùng cung. Kiểm tra phía tiếp cận trụ biểu, chiều lên xuống và giới hạn trong điện. |
| Thiên Mụ | Giữ 1–6 | [Tư liệu về chùa](https://phatgiao.org.vn/chua-thien-mu--co-tu-xu-hue-d41668.html) mô tả đường vòng bên điện đến nhà trưng bày. Kiểm tra phía nhà chuông, nhà xe và lối ra vườn. |
| Cung An Định | Giữ 1–6 | Đi từ cổng bên sông An Cựu qua Đình Trung Lập vào Lầu Khải Tường (gom `ad-04..05` tầng 1–2; tầng 3 đóng bảo tồn), rồi vòng ra sân sau xem nền móng Cửu Tư Đài. Kiểm tra lối vòng ra sân sau và giờ mở cửa. |
| Trường Quốc Học Huế | Giữ 1–6 | Bắt đầu từ Bia Quốc Học bên bờ sông Hương qua đường Lê Lợi vào cổng chính, quan sát bình phong bên phải khi từ đường nhìn vào (`qh-03`) rồi vào sân giữa, dãy lớp và cánh phải Nhà truyền thống. Lưu ý lịch mở cửa cho khách tham quan: Chủ nhật cả ngày; thứ 2–7 chỉ vào ngoài giờ học (nếu cổng đóng, `qh-01..03` vẫn quan sát được từ ngoài phố). |
| Bảo tàng Cổ vật Cung đình Huế | 01 → 07 → 03 → 02 → 08 → 04 → 05 → 06 → 09 | Khảo sát 29/12/2026, nhìn từ sân vào. IMG_8087 và IMG_8088 ghi nhận hiện vật ngoài bậc cấp. Theo người đi, vạc ở hai bên, pháp lam bên trái trong điện, sứ bên phải, cột và thơ nhìn từ giữa, ngai chính giữa cuối điện. Kho Chàm là nhà riêng bên phải, ngang cuối điện, cách khoảng 10–20 m theo ước lượng của người đi, rộng ước chừng ¼–⅓ điện. Đi thêm về bên phải tới [Nhà Tế Tửu](https://checkin-hue.nomion.io/047fa9ba1e1e90). Theo biển chỉ dẫn khi ra ngoài. Rà lại lời đọc bt-06 “phía sau” ở đợt thu sau. |

## Điều kiện nghiệm thu thực địa

Cả 70 điểm còn ở trạng thái field-check. Các đoạn nét đứt biểu diễn thứ tự, không dùng để suy ra lối xuyên công trình. Chưa đo quãng đường, đoạn lặp hoặc số lần quay đầu vì thiếu mạng đường đi bộ có xác nhận. Không suy ra mét từ pixel.

1. Đối chiếu từng cặp điểm với sơ đồ tại cổng và ảnh hoặc video có ngày ghi nhận độc lập. Ghi lại đường vào, ra, hướng một chiều, cầu, bậc và điểm đứng nhìn thấy chi tiết. Không ghi đáp án vào sơ đồ.
2. Đo theo lối khách được đi, kể cả đường về. Loại các phương án bị chặn, so sánh tổng chiều dài rồi đến đoạn lặp và lần quay đầu. Chỉ đổi thứ tự khi không mất điểm quan sát. Giữ ID và thứ tự ô gốc.
3. Rà thông báo trùng tu trong 48 giờ trước khi đi. Khi lối đóng, rời thẻ mà không xác nhận trượt. Trên hai máy kiểm tra cùng bản đồ, thử mất mạng và đồng bộ lại.

## Thiên Mụ · bản thử 28/12/2026

[Ảnh màn hình 390 px](thien-mu-mobile.png). Giữ thứ tự 1–6. Đã duyệt làm mẫu cho bảy khu còn lại.

1. Đọc [bản đồ khoanh vùng, trang PDF 391](https://ewsdata.rightsindevelopment.org/files/documents/03/ADB-47274-003_Cy6io1Z.pdf#page=391). Lấy trục sân tháp – điện làm trục dọc, đặt phía bến ở dưới. Giữ hình sân trước thu hẹp về phía bến và vườn kéo dài sau điện. Nới ngang và rút ngắn chiều sâu để đọc trên điện thoại.
2. Đối chiếu [vị trí chuông bên trái tháp](https://govietnam.travel/destination/thien-mu-pagoda-perfume-river/) và [lối bên hông điện ra nhà xe](https://phatgiao.org.vn/chua-thien-mu--co-tu-xu-hue-d41668.html). Người đi thực địa xác nhận xe bên trái khi từ bến nhìn vào.
3. Đặt điểm dừng ở sân quan sát. Dùng các điểm rẽ trong via để đi qua cổng và vòng bên trái điện. Các đoạn rẽ là minh họa, chưa đo GPS hay xác nhận từng lối mở. Giữ field-check. Cần kiểm tra lối từ nhà chuông qua cổng và từ nhà xe ra vườn.
4. Kiểm tra chiều trái/phải bằng test và xem nhãn trên màn hình 320 và 390 px.

### Cách ưu tiên nguồn khi rà soát sân tháp

Dùng bản đồ khoanh vùng trang 391 làm căn cứ chính cho tương quan công trình. Căn trục tháp – Tam Quan – điện theo chiều từ bến vào. Hai nhà hai bên gần ngang tháp. [Phật giáo Việt Nam](https://phatgiao.org.vn/giai-ma-bi-an-loi-nguyen-o-chua-thien-mu-d38636.html) xác định nhà phía trái là nơi đặt Đại Hồng Chung năm 1710.

Hai ảnh Google Maps do người đi thực địa cung cấp giúp rà trục đường giữa sân và vị trí xe bên trái điện. Tán cây che nhà chuông nên không dùng ảnh vệ tinh để suy ra vị trí mái. Ưu tiên ghi nhận tại chỗ cho lối đang mở. Điểm 2 và 3 biểu diễn chỗ đứng quan sát, độ lệch nhỏ trên sơ đồ chỉ mang tính minh họa.

## Bảy tuyến áp dụng mẫu Thiên Mụ · 28/12/2026

Góc nhìn từ phía vào. Giữ ID, thứ tự chơi và 67 trạm. Sơ đồ rút gọn khoảng cách. Các đoạn vòng chỉ gợi ý cách tiếp cận. Giữ `field-check` khi chưa có xác nhận tại chỗ. Không dùng ghim vệ tinh để xác định mái bị cây che hay lối mở.

| Khu | Căn cứ và thay đổi | Cần kiểm tra tại chỗ |
|---|---|---|
| Đại Nội | [Điện Kiến Trung](https://scov.gov.vn/dat-nuoc-con-nguoi/dat-nuoc-viet-nam/dien-kien-trung-mot-di-san-hoi-sinh.html) ở cuối trục giữa. Đưa trạm 14 về giữa, tách lối vòng phía Thế Miếu và lối ra phía đông. | Cửa thông và lối ra Hiển Nhơn. |
| Minh Mạng | [Mặt bằng trang 380](https://ewsdata.rightsindevelopment.org/files/documents/03/ADB-47274-003_Cy6io1Z.pdf#page=380) xoay phía vào xuống dưới. Vẽ hai cửa phụ, hồ và cầu trên trục. | Bên mở cho khách và lối lên chân đồi. |
| Tự Đức | [Trang 379](https://ewsdata.rightsindevelopment.org/files/documents/03/ADB-47274-003_Cy6io1Z.pdf#page=379) và [ảnh thủy tạ](https://tuoitre.vn/trung-tu-lang-tu-duc-549671.htm). Đặt hồ bên phải, khu điện và khu mộ cùng hướng. | Lối nối từ Hòa Khiêm đến Bái Đình. |
| Khải Định | [Trang 384](https://ewsdata.rightsindevelopment.org/files/documents/03/ADB-47274-003_Cy6io1Z.pdf#page=384) cho trục toàn khu, [tư liệu ảnh](https://artsandculture.google.com/story/bAWhhXL29g5ZIQ?hl=vi) cho Bi Đình giữa hai trụ. | Bên đi vòng và phạm vi trong cung. |
| An Định | [Trung tâm Bảo tồn](https://eticket.hueworldheritage.org.vn/diem-den/cung-an-dinh). Tách sân trước, hai tầng trong lầu và nền nhà hát. | Cầu thang, tuyến ra sân sau. |
| Quốc Học | [Ảnh cổng trường](https://vnexpress.net/truong-quoc-hoc-hue-sau-130-nam-5134262.html). Phía phải từ đường nhìn vào tương ứng phía trái khi nhìn ra. | Kiểm tra hướng tại cổng và giờ đón khách. Lời đọc qh-03 cũ nói bên trái, cần làm rõ góc nhìn khi thu lại. |
| Bảo tàng | Cập nhật 29/12. Ảnh toàn cảnh xác nhận pháo ở hai bên lối lát gạch. Có lối cuối điện sang Kho Chàm. Tuyến 7 → 8 quay lại cửa chính lấy giày rồi vòng ngoài bên phải. | Khoảng cách chỉ ước lượng. Chưa xác định độ sâu của Nhà Tế Tửu và đường rẽ cụ thể. |
