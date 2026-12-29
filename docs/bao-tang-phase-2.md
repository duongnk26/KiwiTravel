# Phase 2 · Kiểm chứng mặt bằng trước khi vẽ sơ đồ Huế

**Cập nhật 30/12/2026.** Skill `hue-add-site` đã áp dụng quy trình này. Chủ dự án xác nhận Thiên Mụ và Bảo tàng đã được kiểm chứng thực tế. Giữ mục 4 làm hồ sơ trước xác nhận. Xem [đánh giá Khải Định](khai-dinh-phase-2.md).

**Quy tắc dừng** — Nếu chưa chỉ ra được căn cứ cho vị trí một khối nhà, một cửa hoặc một lần rẽ, dừng phần phụ thuộc vào dữ kiện đó và hỏi chủ dự án. Không tự điền tọa độ cho đủ bảng, nối đường cho liền nét hoặc dùng nhãn `field-check` để cho qua. Chỉ tiếp tục phần có căn cứ độc lập.

- **Khi được yêu cầu kiểm tra**, giao danh sách sai lệch, căn cứ, ảnh hưởng và câu hỏi còn mở.
- **Khi được yêu cầu lập phương án**, thêm bản nháp có đánh dấu rõ phần bỏ trống để duyệt.
- **Khi được yêu cầu sửa**, chỉ tích hợp phần đã duyệt. Duyệt tìm nguồn, duyệt mặt bằng và cho phép sửa app là ba quyết định riêng.

## 1. Điểm cần sửa trong quy trình hiện tại

Theo [hồ sơ tuyến](doi-chieu-lo-trinh.md) và [dữ liệu ngày 29/12](../data/hue-routes.json), cả 70 điểm ban đầu mang `field-check`. Sau xác nhận ngày 30/12, còn 55 điểm thuộc 6 khu cần khảo sát. Nhãn `verified` của câu hỏi chỉ áp dụng cho nội dung. Một bài viết có thể xác nhận tên nơi trưng bày mà không cho biết khách đi vào từ cửa nào.

**Ví dụ 8 → 9 tại Bảo tàng.** Hồ sơ ghi chưa rõ đường rẽ từ Kho Chàm đến Nhà Tế Tửu. Trong khi đó, `bt-09.via` đã có hai điểm `[428,320]` và `[618,320]`. [App](../app/src/routeMap.js) vẽ đường chữ U với mũi tên đi lên ở đoạn cuối, [kiểm thử](../tests/game.test.ts) yêu cầu hai điểm rẽ cùng ở mức `y = 320`, [ảnh chuẩn 390 px](../tests/e2e/visual.spec.ts-snapshots/390-overview-chromium-darwin.png) lưu lại hình này. Cả ba cùng dựa trên một phương án vẽ. Chưa đủ căn cứ kết luận đường chữ U đúng hay sai ngoài thực địa.

| Khâu | Thay đổi đề xuất | Điều kiện để đi tiếp |
|---|---|---|
| Chọn trạm và thứ tự | Kiểm kê khu, cửa, điểm đứng và giới hạn tiếp cận trước khi chọn kích thước Bingo | Phân biệt nơi đứng, vật cần nhìn và lối nối |
| Dựng nền | Đối chiếu mặt bằng thực với Google Maps trước khi đặt số, nhãn và đường đi | Có bản đối chiếu cùng hướng, ghi cả phần không nhìn thấy |
| Vẽ tuyến | Kiểm chứng riêng từng đoạn, kể cả đường quay lại | Mỗi lần qua cửa, rẽ hoặc đổi tầng có căn cứ |
| Nghiệm thu | Viết kỳ vọng từ bằng chứng trước khi xem tọa độ và ảnh chuẩn | Chủ dự án duyệt đúng phiên bản, các điểm còn thiếu đã được loại khỏi phạm vi vẽ |

## 2. Lập mặt bằng độc lập với app

### A. Chốt phạm vi và hướng nhìn

1. Ghi khu, ngày khảo sát, phiên bản cần rà, nguồn đã được phép dùng và đầu ra cần giao. Với khu cũ, lưu ảnh app để so sau. Dựng bản đối chiếu từ nguồn thực địa trên một trang trống.
2. Xác định lối **khách thực sự vào**, chiều nhìn từ ngoài vào, lối ra và trục chính. Vẽ mũi tên Bắc trên bản đối chiếu nếu xác định được. Khi dùng ảnh nhìn ngược ra sân, ghi rõ chiều nhìn trước khi quy đổi trái/phải.
3. Lập danh mục công trình, sân, tường, hồ, bậc, cửa, tầng và khu hạn chế. Ghi riêng điểm đứng và hướng quan sát. Tách hiện vật khác khu, cho phép nhiều thử thách dùng chung một vùng đứng.

### B. Đối chiếu Google Maps bắt buộc cho từng khu

- Mở đúng khu trên **Google Maps**, kiểm tra địa chỉ, đường tiếp cận và cổng. Xem cả lớp bản đồ và vệ tinh ở hai mức, toàn khu và cụm cần rà. Ghi liên kết đến đúng khung nhìn, ngày xem, ngày ảnh nếu có, hướng Bắc, thước tỷ lệ nếu thấy và phần bị che. Ngày xem hoặc ngày đăng không thay cho ngày chụp.
- Chọn hai mốc nhận diện được ở cả hai bản để căn trục, chẳng hạn cổng và giữa mặt tiền. Dùng thêm một mốc lệch trục để kiểm tra có lật trái/phải hay không. Ghi tên từng mốc. Xoay cả khu cho lối vào ở dưới, co giãn đều hai chiều. Không kéo riêng từng khối để khớp app.
- Đặt cạnh nhau **ảnh vệ tinh đã căn hướng**, **sơ đồ tại cổng hoặc bản vẽ có nguồn** và **phác thảo theo ảnh thực địa** nếu có. Rà đường bao, khối tách rời, bề ngang so với chiều sâu, khoảng trống và vật cản. Ghi từng khác biệt trước khi mở lại ảnh app.
- Nếu không mở được ảnh, thiếu mốc, cây che mái hoặc ảnh có thể cũ hơn đợt cải tạo, ghi đúng giới hạn. Một liên kết tìm kiếm hay ghim tên chưa đủ để ghi “đã đối chiếu”. Xin chủ dự án gửi ảnh chụp màn hình có hướng và mốc hoặc duyệt nguồn thay thế. Giữ mục Google Maps là **chưa đối chiếu được** nếu chỉ có nguồn thay thế.
- Phạm vi mặc định của bước này chỉ gồm hai lớp bản đồ trên. **Phải hỏi trước** khi cần mở rộng sang ảnh cộng đồng trên Google Maps, ảnh 360°, video, bài đăng cá nhân hay nguồn ngoài phạm vi đã thống nhất.

### C. Chọn bằng chứng đúng với từng câu hỏi

| Câu hỏi | Căn cứ cần tìm | Không suy ra từ |
|---|---|---|
| Nhà nào nằm ở đâu, rộng và sâu tương đối thế nào? | Mặt bằng có hướng, ảnh vệ tinh nhìn rõ mái, ảnh toàn cảnh có mốc chung | Ghim địa điểm, thứ tự bài viết, ảnh cận cảnh |
| Cửa nào thông, khách được rẽ hướng nào? | Biển hiện hành, sơ đồ tuyến khách, chuỗi ảnh hoặc ghi nhận đi thực tế qua đúng cửa | Hai mái gần nhau, khoảng trống trên ảnh vệ tinh, cửa có thật nhưng chưa rõ quyền đi |
| Đứng đâu để nhìn hiện vật? | Ảnh từ điểm đứng có mốc trong phòng, sơ đồ trưng bày hoặc xác nhận tại chỗ có chiều nhìn | Danh mục hiện vật, ảnh chụp riêng một tủ, vị trí mái |
| Tên, sử liệu, nội dung trưng bày là gì? | Đơn vị quản lý, biển giới thiệu và hồ sơ kiểm chứng nội dung | Biểu tượng, tên ghim hoặc hình minh họa trên app |

Với quan hệ quyết định hướng đi, cần bằng chứng trực tiếp đúng góc nhìn và một đối chiếu độc lập. Hai bài đăng lại cùng một ảnh chỉ tính một nguồn. Nếu có mâu thuẫn, giữ cả hai, kiểm tra ngày, trùng tu, đổi trưng bày, chiều nhìn và khả năng nhầm cổng. Chưa giải thích được thì chuyển sang bước hỏi duyệt. Không lấy trung bình hai vị trí hoặc chọn theo số bài viết.

## 3. Khi thiếu dữ kiện, hỏi gì và dừng ở đâu?

Ghi một dòng cho **mỗi nhận định** trong [nhật ký đối chiếu](doi-chieu-lo-trinh.md) khi triển khai. Tách “nhà ở bên phải” và “đi vào nhà từ phía sân” thành hai dòng. Trạng thái dưới đây dùng trong hồ sơ duyệt, không tự đổi trường `access` trong JSON.

| Mã khu · ID hoặc đoạn | Nhận định cần kiểm | Nguồn và ngày chụp / xem | Điểm đứng, hướng, mốc chung | Thấy gì, bị che gì, nguồn trái nhau | Trạng thái · phần phải dừng | Người duyệt · ngày · phiên bản · quyết định |
|---|---|---|---|---|---|---|
| Bảo tàng · `bt-06` → `bt-09` | Khách đi vòng chữ U để vào Nhà Tế Tửu | Nhật ký tuyến 29/12/2026, chưa có ảnh lối nối trong hồ sơ đang rà | Cần góc nhìn từ cửa Kho Chàm ra lối nối | Nhật ký chỉ ghi đi tiếp sang phải. Hai góc rẽ lấy từ app | Thiếu · dừng vẽ đường và mũi tên | Chờ duyệt cách bổ sung ảnh |

- **Đủ căn cứ** — đưa đúng phần quan sát được vào nháp để duyệt. Chỉ ghi số đo khi có thước hoặc phép đo phù hợp.
- **Chỉ biết tương đối** — nêu quan hệ đã biết trong hồ sơ. Đề nghị dùng vùng quan sát hoặc danh sách, chờ duyệt trước khi thay cách hiển thị.
- **Thiếu / mâu thuẫn** — để trống phần chưa biết trên nháp, giữ nguyên bản đang chạy và báo nguy cơ chỉ sai đường. Nếu chưa rõ cổng hoặc trục chính, dừng cả mặt bằng. Nếu chỉ thiếu một lối rẽ, dừng đoạn đó và mọi chỉ dẫn phụ thuộc.

### Mẫu hỏi duyệt cho đoạn 8 → 9

> Hồ sơ ghi Nhà Tế Tửu ở bên phải Kho Chàm theo chiều từ sân nhìn vào. Mình chưa có bằng chứng khách phải vòng xuống sân rồi rẽ vào như nét chữ U trên app. Điều này ảnh hưởng đến hai điểm rẽ và chiều mũi tên cuối.
>
> Bạn có thể gửi ảnh từ cửa Kho Chàm nhìn sang Nhà Tế Tửu, kèm ảnh biển chỉ lối ở chỗ rẽ và ngày đi không? Nếu không có ảnh, bạn có đồng ý cho mình xem ảnh khách đăng trên Google Maps của hai nhà này để đối chiếu cửa và lối nối không? Nếu chưa tiện, mình sẽ để đoạn này trống trong bản nháp.

Gộp các câu hỏi cùng khu trong một lượt, nêu chính xác góc chụp và chi tiết cần thấy. Chờ trả lời rõ ràng. Nếu được duyệt tìm thêm, chỉ dùng nguồn trong phạm vi đó, ghi liên kết ảnh, thời điểm, góc chụp, mốc nhận diện và giới hạn. Xin duyệt lại khi cần mở rộng tiếp. **Được phép tìm ảnh không đồng nghĩa với xác nhận lối đi.** Nếu ảnh vẫn thiếu căn cứ, báo lại và tiếp tục giữ trống. Không tự đăng lại ảnh vào app.

Với ảnh cộng đồng đã được phép xem, kiểm tra đúng công trình qua biển tên và mốc kiến trúc chung. Loại ảnh gắn nhầm địa điểm, ảnh lật hoặc ảnh trước đợt thay đổi liên quan. Khi ghép nhiều góc, từng cặp ảnh liên tiếp phải có mốc chung để theo được đường đi. Hai ảnh chỉ thấy hai đầu tuyến vẫn để hở đoạn giữa.

## 4. Thử quy trình với Bảo tàng

**Phạm vi rà ngày 30/12/2026** — chỉ đọc hồ sơ dự án, dữ liệu, mã và ảnh chuẩn. Chưa đối chiếu trực tiếp Google Maps hay xem lại ảnh gốc của người đi trong đợt này. Các mô tả dưới đây là những điểm cần kiểm lại từ [ghi nhận 29/12](doi-chieu-lo-trinh.md) và [hồ sơ cụm 7](../data/cum-7.json). Số trên màn hình là thứ tự đi, mã `bt-xx` là ID cố định.

| Mốc | Hồ sơ hiện có | Cần đối chiếu trước khi chốt | Phần giữ lại để duyệt |
|---|---|---|---|
| Toàn khu | Phác thảo đặt Điện Long An rộng hơn sâu, Kho Chàm tách bên phải ngang cuối điện, Nhà Tế Tửu xa hơn về phải và thấp hơn trên sơ đồ | Căn trục sân – mặt tiền điện, nhận diện riêng từng mái và một mốc lệch trục trên vệ tinh, so với sơ đồ tại chỗ | Đường bao, độ sâu và khoảng cách giữa ba nhà. Không biến ước lượng thành số đo |
| 1 → 3 · sân và bậc | Hồ sơ dẫn ảnh toàn cảnh, IMG_8087 và IMG_8088 cho pháo và vạc ngoài điện | Xem lại ảnh cùng chiều từ sân vào, kiểm tra thứ tự pháo – vạc – bậc và chỗ đứng giữa hai dãy | Số lượng, khoảng cách và vị trí chính xác từng hiện vật |
| 4 → 7 · trong điện | Người đi ghi pháp lam bên trái, sứ bên phải, cột và thơ nhìn từ giữa, ngai cuối trục | Cần ảnh từ cửa nhìn vào và mốc chung trong điện nếu muốn định vị tủ | Giữ thứ tự quan sát trong một vùng. Chưa kết luận hai tủ ngang hàng chỉ vì app đặt cùng độ cao |
| 7 → 8 · `bt-05` → `bt-06` | Người đi ghi có lối cuối điện, tuyến lấy giày quay về cửa trước rồi vòng bên phải | Tách lối có thể đi với tuyến cần lấy giày. Kiểm tra điểm để giày, cửa ra, bên vòng và cửa vào Kho Chàm | Chưa chốt các góc rẽ bên trong điện. Rà cụm “phía sau” trong lời đọc `bt-06` |
| 8 → 9 · `bt-06` → `bt-09` | Có mô tả vị trí tương đối và tên nơi trưng bày | Hỏi theo mẫu ở mục 3. Phân biệt vị trí nhà với hướng tiếp cận cửa | Chưa duyệt đường chữ U, chiều mũi tên cuối hay hướng cửa. Kiểm tra riêng biển chuyên đề hiện tại |

**Gói trình duyệt lần đầu** gồm bản đối chiếu có hướng và mốc, ảnh app cùng chiều, bảng sai lệch theo ID và danh sách câu hỏi. Đánh dấu trên hai bản cùng một mã cho từng sai lệch. Ưu tiên xử lý sai cổng, sai bên, lối bị chặn và thiếu lượt quay lại trước sai tỷ lệ hoặc lệch nhãn. Ghi rõ phiên bản nào được duyệt, phần nào còn treo. Nếu thiếu bằng chứng, có thể duyệt việc bỏ chỉ dẫn hoặc dùng danh sách, không ghi nhận đoạn đó là đã kiểm chứng.

## 5. Từ bản duyệt đến kiểm thử

1. **Khóa mặt bằng trước khi bố trí chữ.** Giữ nguyên trục, tỷ lệ tương đối và vị trí các khối khi kéo hoặc xem toàn cảnh. Đặt biểu tượng trong đường bao công trình. Nếu thiếu chỗ, nới vùng kéo hoặc dời nhãn. Không kéo giãn riêng chiều ngang để vừa màn hình.
2. **Đi thử từng đoạn từ cổng tới lối ra.** Ghi cửa đi qua, hướng rẽ theo chiều bước của khách, đổi tầng, gửi đồ, lấy giày, đoạn lặp và giới hạn tiếp cận. Đối chiếu mũi tên với hướng đi tại từng khúc, kể cả khi khách quay mặt ra sân. Nét đứt vẫn có thể khiến khách hiểu là có đường đi.
3. **Kiểm tra khả năng biểu diễn.** Trong [dữ liệu tuyến](../data/hue-routes.json), `anchorId` là vùng quan sát, `point` là điểm đứng, `via` thuộc trạm đích. [Bộ vẽ hiện tại](../app/src/routeMap.js) có thể nối thẳng hai điểm khi bỏ `via`. Riêng đoạn lấy giày còn phụ thuộc thứ tự các điểm trong `bt-06.via`. Không xóa điểm rẽ để giả lập đoạn chưa rõ. Nếu chưa thể ngắt nét hoặc chỉ hiện danh sách cho phần được duyệt, giữ nháp ngoài dữ liệu phát hành và trình phương án hiển thị riêng.
4. **Tích hợp đúng phạm vi.** Giữ ID, đối chiếu `stops`, nền `plans`, [thứ tự đi bộ](../shared/routes.ts), bảng Bingo, ghi chú, câu hỏi và lời đọc. Rà trạm liền kề để tránh lộ đáp án. Chỉ cập nhật phiên bản, tiến độ và nội dung liên quan khi có thay đổi tương ứng. Không sửa tay vùng dữ liệu sinh tự động của prototype.
5. **Nghiệm thu độc lập.** Lập danh sách kỳ vọng từ hồ sơ đã duyệt trước khi đối chiếu tọa độ. Với mỗi kỳ vọng, ghi mã bằng chứng và một lỗi cố ý trên bản thử mà kiểm tra phải phát hiện. Ví dụ đảo bên Kho Chàm, nhập hai nhà thành một, bỏ lượt lấy giày, hoặc vẽ mũi tên qua đoạn chưa được xác nhận. Tách kiểm tra vị trí tương đối khỏi kiểm tra pixel. Chỉ kiểm tra hình chữ U nếu có căn cứ cho chính các khúc rẽ.
6. **Duyệt ảnh cuối.** So bản kéo và toàn cảnh ở 320, 390 và 430 px với cùng mặt bằng đã duyệt. Rà chữ, số, chiều mũi tên, vùng chạm và trạm kế tiếp. Chỉ cập nhật [ảnh chuẩn](../tests/e2e/visual.spec.ts) sau khi giải thích được từng thay đổi. Khi tích hợp, chạy `npm run sync:data`, `npm run check:sync`, `npm test`, `npm run build` và `npm run test:e2e`. Thử cứu ô, khóa đường, tải lại và giữ tiến độ chuyến cũ trên hai máy.

## 6. Đưa vào quy trình chung sau khi duyệt đề xuất

- Trong [quy trình thêm địa điểm](../.agents/skills/hue-add-site/SKILL.md), đưa mục 2–3 của tài liệu này lên trước bước chọn kích thước bảng. Thay hướng dẫn “rà soát thêm” bằng bước đối chiếu Google Maps có ghi kết quả. Thay cách dùng mốc trung tính khi nguồn mâu thuẫn bằng bước dừng và hỏi duyệt. Dùng cùng quy tắc khi sửa khu cũ.
- Trong [nhật ký tuyến](doi-chieu-lo-trinh.md), bổ sung hồ sơ mới theo ngày, giữ nguyên lịch sử. Ghi URL công khai đã dùng vào `route.sources`, chỉ dẫn mã ảnh riêng trong nhật ký. Ghi người xác nhận, phần còn mở, lần kiểm tra tiếp theo. Khi đổi cửa, trùng tu hoặc chuyển trưng bày, mở lại các nhận định bị ảnh hưởng. Rà thông báo tiếp cận trong 48 giờ trước chuyến đi.
- Sau Bảo tàng, xếp bảy khu còn lại theo rủi ro chỉ sai đường và mức thiếu bằng chứng. Mỗi khu có bản đối chiếu và quyết định riêng. Duyệt mẫu trình bày của một khu không xác nhận mặt bằng của khu khác.
