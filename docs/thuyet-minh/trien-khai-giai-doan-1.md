# Triển khai giai đoạn 1 · Biên soạn và duyệt 79 trạm

**Đã biên tập [49 bài của năm tuyến](#nam-tuyen) theo mẫu đợt 9. [Đợt 15](ra-soat-dot-15.md) đã rà văn bản và xuất bản xem trước. Cả 49 bài chờ duyệt cuối.** [Rà soát 49 bài](ra-soat-dot-8.md) và [quy chuẩn kể độc lập](quy-chuan-tts.md) thay cho cách dẫn quan sát trong các đợt 1–7. Các mục cũ bên dưới ghi lại quá trình biên soạn. Chưa dùng lời đọc đợt 7 để thu.

[Quy chuẩn và mẫu hồ sơ](../thuyet-minh.md) · [Bảng tiến độ từng trạm](tien-do.md) · [Dữ liệu trò chơi](../../data/hue-stations.json) · [Thứ tự tuyến](../../data/hue-routes.json)

## Đợt 0 · Đã thiết lập quy chuẩn và công cụ

Áp dụng [quy chuẩn VieNeu](quy-chuan-tts.md) cho từng lượt trong đợt 1 đến 6. Sau khi viết, tách lời đọc, lập danh sách phát âm và chạy `npm run tts:check`. Rà [báo cáo từng trạm](exports/validation-report.md) trước khi trình duyệt. Chốt từng mã độc lập.

## Đợt 1 · 5 hồ sơ cho 6 trạm

1. **Lập bảng chứng cứ.** Mở lại các nguồn trong ba bản thảo và hai trạm mới. Ghi từng nhận định, đoạn nguồn, ngày tra và giới hạn của nguồn. Tra sớm hai vấn đề ở mm-09 (ngày giỗ và lệ mở cửa) và td-09 (chuyện kể về nơi an táng). Ghi kết quả vào hồ sơ tương ứng để xử lý khi đến cụm lăng.
2. **Viết hai bài còn thiếu.** Mỗi bài mở từ một chi tiết dễ nhận ra, giải thích vì sao chi tiết đó đáng chú ý rồi gợi một quan sát tiếp theo. Đọc độc lập vẫn hiểu dù khách bỏ qua trạm trước.
3. **Rà lại ba bài cũ** theo cùng mẫu. Tách điều có tư liệu khỏi lời mời hình dung. Ghi riêng những gì chỉ có thể xác nhận tại chỗ.
4. **Đọc liền cả tuyến** và rà từng chương. Chuyển phần giải thích phẩm trật ở sân về dn-04 nếu bị lặp trong dn-05. Đọc riêng dn-06 để kiểm tra người mở thẳng chương hai có biết nhìn ở đâu.
5. **Bàn giao một lượt** gồm năm hồ sơ, sáu dòng tiến độ và các vấn đề còn mở. Ghi nhận sửa đổi về độ dài, giọng văn và độ sâu để áp dụng cho đợt kế. Có thể tiếp tục tra nguồn đợt sau trong lúc chờ duyệt.

| Trạm | Hồ sơ | Việc cần giải quyết trước khi trình duyệt |
|---|---|---|
| dn-01 | [Kỳ Đài](ban-nhap/ky-dai.md) | Tách niên đại công trình và súng. Kiểm tra có thể thấy những gì từ cùng một vị trí. |
| dn-02 | [Ngọ Môn](ban-nhap/ngo-mon.md) | Phân biệt số cửa nhìn trực diện với tổng số lối. Tra lại tên cửa, nghi lễ và mốc lịch sử theo đoạn. |
| dn-03 | [Bản v2](ban-nhap/trung-dao.md) | So ảnh có ngày với mô tả hai đầu cầu. Phân biệt tên cấu kiện, vật liệu nền và phần trang trí. |
| dn-04 | [Bản v2](ban-nhap/san-dai-trieu.md) | Dùng ảnh đọc được chữ trên bia và nguồn giải thích phẩm trật. Ghi rõ hướng nhìn trước khi nói trái, phải. |
| dn-05 | [Điện Thái Hòa, chương 1](ban-nhap/thai-hoa.md) | Phân biệt cách dùng điện trong lịch sử và hiện trạng sau trùng tu. |
| dn-06 | [Điện Thái Hòa, chương 2](ban-nhap/thai-hoa.md) | Đối chiếu vị trí ô thơ với ảnh. Nếu chưa xác định được ô cụ thể, chỉ dẫn cách nhận ra bố cục chung. |

### Bàn giao ngày 24/12/2026

Đã biên tập sáu lời đọc độc lập trong năm hồ sơ. [CSV xem trước](exports/tts_scripts.preview.csv) có sáu dòng có lời và 43 dòng chờ viết. [Danh sách phát âm](exports/pronunciation.csv) có 34 mục. [Tra sớm hai Bửu Thành](ban-nhap/buu-thanh.md) dành cho đợt 3 và 4.

Đọc liền từ cột cờ đến cổng, qua cầu đến sân, từ gian giữa điện lên dải ô thơ. Phẩm trật chỉ giải thích ở sân. Mở riêng chương hai vẫn có tên điện và hướng nhìn. Cần kiểm tra góc nhìn hai nhóm súng, hai cánh Ngọ Môn, ảnh hai nghi môn, chữ trên bia và vị trí ô thơ. Chưa duyệt hay nghe thử.

## Đợt 2 · Bàn giao ngày 24/12/2026

Hai lượt có thêm 4 và 6 bản thảo, chưa có bài được duyệt. [Bảng tiến độ](tien-do.md) dẫn tới từng hồ sơ. [CSV xem trước](exports/tts_scripts.preview.csv) có đủ 16 lời Đại Nội, 33 dòng chờ viết. [Danh sách phát âm](exports/pronunciation.csv) có 78 mục. Chưa khảo sát hay nghe thử.

| Thứ tự đọc theo bản đồ | Kết quả rà và việc cần làm tại chỗ |
|---|---|
| dn-07 → dn-09 → dn-10 → dn-08 | Tính tả hữu từ điện nhìn ra. Kiểm tra mốc sân Đại Cung Môn, góc thấy hai dãy và lối sang Hiển Lâm Các. Từ dáng gác xuống hàng đỉnh rồi nhìn vào miếu. Chụp hình kênh Vĩnh Tế trên Cao Đỉnh và mặt trước Thế Miếu. Rà đáp án 9 gian vì nguồn ghi nhà trước 11 gian, nhà chính 9 gian. |
| dn-11 → dn-12 | Phân biệt tạ trên hồ ở Diên Thọ với lạch Đào Nguyên ở Trường Sanh. Kiểm tra đường từ phía tây sân miếu, hành lang và cầu giữa hai cung. Không dùng năm dựng còn lệch giữa hai trạm hay mức giảm nhiệt thiếu số đo. |
| dn-13 → dn-14 | Đối chiếu đoạn hành lang nhìn thấy với bản vẽ 2A và 3A. Phân biệt nền cũ với gỗ và mái phục hồi. Ở Kiến Trung, ảnh toàn cảnh cho biết bố cục, màu khảm có tham khảo lăng Khải Định. |
| dn-15 → dn-16 | Tách nghi lễ có Nhã nhạc khỏi suất diễn phục vụ khách. Kiểm tra tầm nhìn sân khấu và lối ra phía đông, chụp biển cửa từ phía trong. |

Thứ tự kể theo sơ đồ, chưa xác nhận lối đi xuyên các công trình. Các điểm lệch với trò chơi nằm ở mục Duyệt biên tập từng hồ sơ. Đợt 3 bắt đầu từ mm-01 và dùng lại [ghi chú Bửu Thành](ban-nhap/buu-thanh.md) cho mm-09.

## Đợt 3 · Lăng Minh Mạng · 24/12/2026

[Bảng tiến độ](tien-do.md) dẫn đến chín hồ sơ v1. [CSV xem trước](exports/tts_scripts.preview.csv) có 25 lời đọc, còn 24 trạm di tích chờ viết. Chưa khảo sát, nghe thử hoặc duyệt cuối.

| Lượt | Viết mới | Đã duyệt | Việc cần kiểm tra |
|---|---|---|---|
| mm-01 đến mm-05 | 5 | 0 | Xác nhận lối khách qua cổng phụ. Chụp nền Bái Đình vì đáp án ghi đá, hai nguồn và giải mã ghi gạch. Rà thứ tự tượng, bệ bia, cao độ sân và góc nhìn mái điện. |
| mm-06 đến mm-09 | 4 | 0 | Đối chiếu biển ba cầu và quy chế cầu giữa. Kiểm tra góc đếm mái Minh Lâu, đường bờ Tân Nguyệt và hai đầu đoạn 33 bậc. Xác minh tên đồi, hỏi ban quản lý về lối tiếp cận Bửu Thành. |

## Đợt 4 · Lăng Tự Đức · 24/12/2026

[Bảng tiến độ](tien-do.md) dẫn đến chín hồ sơ v1 theo thứ tự bản đồ. [CSV xem trước](exports/tts_scripts.preview.csv) có 34 bài, còn 15 trạm di tích chờ viết. Chưa khảo sát, nghe thử hoặc duyệt cuối.

| Lượt | Viết mới | Đã duyệt | Việc cần kiểm tra |
|---|---|---|---|
| td-01 đến td-05 | 5 | 0 | Đối chiếu đường gạch, cầu ra đảo, mặt thoáng nhà tạ, dãy bậc và mái cổng. Xác nhận góc nhìn từ điện đến nhà hát. |
| td-06 đến td-09 | 4 | 0 | Đo tượng riêng phần đế, xác nhận lối sau bia. Tra công năng hồ nhỏ và mục hạ huyệt. Giữ nhãn giai thoại cho chuyện tượng thấp và mộ bí mật. |

## Đợt 5 · Lăng Khải Định · 24/12/2026

[Bảng tiến độ](tien-do.md) liên kết chín hồ sơ v1. [CSV xem trước](exports/tts_scripts.preview.csv) có 43 bài, còn sáu trạm Thiên Mụ. Chưa khảo sát, nghe thử hoặc duyệt cuối.

| Lượt | Viết mới | Đã duyệt | Việc cần kiểm tra |
|---|---|---|---|
| kd-01 đến kd-05 | 5 | 0 | Đếm riêng 37 bậc đầu và 15 bậc cuối trong tổng 127. Đối chiếu trụ cổng với trụ biểu. Đo tượng, kiểm tra góc nhìn nhà bia và chiều dài lan can trước khi so sánh. |
| kd-06 đến kd-09 | 4 | 0 | Kiểm tra tầm nhìn qua cửa và tới án thờ. Không gán xuất xứ từng mảnh khảm. Giữ nhãn giai thoại ở kd-08. Phân biệt tượng ngồi đúc tại Pháp với bửu tán bê tông. |

## Đợt 6 · Chùa Thiên Mụ

Sáu [hồ sơ v1](tien-do.md) từ bến sông đến vườn thông đang chờ duyệt. Đã tách giai thoại bà lão áo đỏ khỏi mốc lập chùa và phân biệt năm khởi công tháp với năm đổi tên.

- tm-03 cần sửa riêng đáp án hơn hai tấn. [Hồ sơ chuông](ban-nhap/tm-hong-chung.md) ghi gần hai tấn theo đơn vị hiện nay.
- tm-04 cần xác định một cửa Tam Quan khi đếm tượng. Kiểm tra tại chỗ cả góc nhìn từ bến, biển xe và lối khách được phép đi cuối vườn.
- Đọc chéo năm tuyến cho thấy đoạn kết dn-09 và mở đầu dn-10 cùng giới thiệu chín đỉnh đồng. Giữ để nghe độc lập, nghe thử liền mạch khi duyệt. Phân biệt Bửu Thành ở hai lăng Minh Mạng và Tự Đức với chính tẩm ở lăng Khải Định. Tại Thiên Mụ, phân biệt tháp phía trước với mộ tháp cuối vườn.

[CSV xem trước](exports/tts_scripts.preview.csv) đủ 49 lời theo thứ tự bản đồ, không trùng nguyên câu. Tổng 41.247 ký tự, 49.496,4 token ước tính. Chưa khảo sát, nghe thử hoặc duyệt cuối. Đợt 7 cần rà [phát âm](exports/pronunciation.csv) và ghi nhận duyệt từng bài trước khi xuất chính thức.

## Lịch theo khối lượng

Mỗi lượt xử lý 4–6 trạm. Các con số cộng dồn là mục tiêu bao phủ khi kết thúc đợt. Số trạm đã duyệt được đếm riêng trong bảng tiến độ.

| Đợt | Thứ tự các lượt | Số trạm | Cộng dồn | Kiểm tra cuối đợt |
|---|---|---:|---:|---|
| 1 | dn-01 đến dn-06 | 6 | 6 | Chốt mẫu kể và cách dẫn nguồn cho bài ghép |
| 2 | dn-07 → dn-09 → dn-10 → dn-08, sau đó dn-11 đến dn-16 | 10 | 16 | Đọc theo bản đồ, kiểm tra hướng đi và các công trình phục dựng |
| 3 | mm-01 đến mm-05, rồi mm-06 đến mm-09 | 9 | 25 | Rà tên cửa, cầu, hồ và thông tin tiếp cận Bửu Thành |
| 4 | td-01 đến td-05, rồi td-06 đến td-09 | 9 | 34 | Phân biệt văn bia với giai thoại ở td-06, td-08, td-09 |
| 5 | kd-01 đến kd-05, rồi kd-06 đến kd-09 | 9 | 43 | Kiểm tra số đo, xuất xứ vật liệu và chuyện kể ở kd-08 |
| 6 | tm-01 đến tm-06 | 6 | 49 | Rà giai thoại tm-01 và nguồn cho hiện vật. Đọc chéo cả năm di tích |
| 7 | Rà chéo 49 lời đọc, tên riêng và ngân sách | 0 | 49 | Đã có bản xem trước, chuyển xuất chính thức sang đợt 15 |
| 8 | Rà 49 bài, thay quy chuẩn | 0 | 49 | Phân loại từng bài và giữ bản cũ |
| 9 | Viết thử năm bài theo bảng dưới | 0 | 49 | Duyệt cách kể trước khi nhân rộng |
| 10 | Đại Nội, 16 bài | 0 | 49 | Rà dn-05 và dn-06 riêng, đọc nối dn-09, dn-10, dn-08 |
| 11 | Minh Mạng, 9 bài | 0 | 49 | Tách tên và vai trò các công trình trên cùng trục |
| 12 | Tự Đức, 9 bài | 0 | 49 | Phân biệt văn bia, sử liệu và giai thoại |
| 13 | Khải Định, 9 bài | 0 | 49 | Phân chia nội dung cung, khảm, tranh trần và tượng |
| 14 | Thiên Mụ, 6 bài | 0 | 49 | Rà tên chùa, hai tháp và mạch kể hiện vật |
| 15 | Đối chiếu 49 bài với nguồn, tuyến, phát âm và ngân sách | 0 | 49 | Xuất CSV và Markdown chính thức sau khi đủ duyệt và dưới 150.000 token |
| [16a](kien-truc-dot-16a.md) | ar-01 đến ar-06, rồi ar-07 đến ar-12 | 12 | 61 | So sánh ví dụ giữa các điểm, tránh lặp dn-06, kd-07 và dn-14 |
| [16b](am-thuc-dot-16b.md) | cu-01 đến cu-06, rồi cu-07 đến cu-12 | 12 | 73 | Phân biệt biến thể theo quán, rà chuyện xuất xứ ở cu-07 |
| [16c](nhip-song-dot-16c.md) | ls-01 đến ls-06 | 6 | 79 | Phân biệt Ca Huế với Nhã nhạc, rà chuyện tổ nghề ở ls-06 |

Sau lượt đầu, ghi thời gian thực tế cho tra cứu, viết và duyệt riêng. Dùng số liệu này để ước tính lịch còn lại, tách thời gian chờ nguồn hoặc chờ phản hồi.

## Nghiệm thu

- **Người biên soạn** cập nhật hồ sơ và bảng tiến độ sau từng lượt. Chỉ chuyển sang “Chờ duyệt” khi đã có lời kể, chứng cứ theo đoạn và kết quả đối chiếu với câu hỏi, đáp án, giải mã. Với nguồn mâu thuẫn, ghi rõ hai cách giải thích và căn cứ lựa chọn, hoặc bỏ chi tiết. Nếu vấn đề ảnh hưởng ý chính, đánh dấu “Cần đối chiếu” và tiếp tục các trạm khác.
- **Người duyệt** kiểm tra từng nhận định với nguồn, đọc thử cả bài và ghi tên, ngày, phiên bản cho từng trạm được duyệt. Mỗi lượt báo riêng số trạm có bản thảo, số đã duyệt và danh sách vướng mắc kèm hành động tiếp theo.
- **Kết thúc giai đoạn** khi đủ 79 mã duy nhất đã duyệt, 49 trạm di tích khớp thứ tự tuyến khi đọc liên tục, 30 trạm chuyên đề có nội dung riêng và cả 7 trạm có giai thoại được rà nhãn. Kiểm tra liên kết hồ sơ, lập danh sách cần khảo sát theo địa điểm và loại các chỉ dẫn chưa xác nhận khỏi bản chốt.
- **Phạm vi** chỉ gồm tài liệu. Giữ nguyên dữ liệu trò chơi và danh mục đang hiển thị trong app. Nếu sửa lời kể của ba bài thử, lưu bản đang biên tập riêng trong thư mục `ban-nhap/` để tránh thay đổi bản app đang dùng. Việc đồng bộ bản đã duyệt lên app, chọn giọng và sản xuất âm thanh nằm ngoài đợt này.

## Đợt 7 · Rà soát và bàn giao bản chờ duyệt

[Đọc theo tuyến](exports/tts_scripts.preview.md) · [CSV bảy cột](exports/tts_scripts.preview.csv) · [183 mục phát âm](exports/pronunciation.csv) · [Kiểm tra từng mã](exports/validation-report.md)

Đã đối chiếu thứ tự 49 mã với bản đồ. Có 681 câu, dài nhất 25 từ, không trùng nguyên câu. Tổng 41.247 ký tự, tương đương 49.496,4 token theo hệ số 1,2. Mỗi tuyến đều dưới dự trù.

| Tuyến | Bài | Ký tự | Token ước tính | Cần nghe kỹ |
|---|---:|---:|---:|---|
| Đại Nội | 16 | 17.887 | 21.464,4 | dn-02 phân biệt Dịch và Giáp. Nghe nối dn-09, dn-10 rồi dn-08 để kiểm tra đoạn giới thiệu Cửu Đỉnh. |
| Minh Mạng | 9 | 6.821 | 8.185,2 | mm-05 ngắt giữa tên hiệu và tên riêng, nghe rõ Tùng Phòng. mm-06 phân biệt Tả Phù và Hữu Bật. |
| Tự Đức | 9 | 6.748 | 8.097,6 | td-02 và td-03 phân biệt Xung Khiêm Tạ với Dũ Khiêm Tạ. td-04 nghe đủ ba tên qua các thời kỳ. |
| Khải Định | 9 | 5.954 | 7.144,8 | kd-08 nghe rõ lời dẫn giai thoại và tên Phan Văn Tánh. kd-09 kiểm tra hốt và bửu tán. |
| Thiên Mụ | 6 | 3.837 | 4.604,4 | tm-05 nghe riêng Austin và ba số cuối biển xe. tm-06 phân biệt Linh Mụ với Thiên Mụ. |

Đợt 9 thống nhất Từ Dụ ở dn-11 và td-05 theo [quy chuẩn](quy-chuan-tts.md). Giữ nguyên Dũ Khiêm Tạ.

Chưa nghe giọng thật. Lệnh xuất chính thức dừng ở 0/49 bài được duyệt. Người duyệt đối chiếu từng bài với [hồ sơ](tien-do.md), đọc thử và ghi tên, ngày, phiên bản theo [quy chuẩn](quy-chuan-tts.md). Chạy lại lệnh xuất sau khi đủ xác nhận.

## Đợt 8 · Tách lời kể khỏi thử thách

Đã giữ [bản gốc đợt 7](tts-dot-7.json) để đối chiếu khi thay từng bài trong tts.json. [Bảng rà soát](ra-soat-dot-8.md) có 33 bài cần viết lại mạch kể và 16 bài sửa từng đoạn. Chưa bài nào được duyệt theo quy chuẩn mới.

## Đợt 9 · Năm bài mẫu chờ duyệt

| Trạm | Điều cần thử |
|---|---|
| dn-02 · Ngọ Môn | Kể nghi lễ qua kiến trúc mà không đố số lối đi. |
| mm-03 · Bi Đình | Dẫn từ văn bia sang câu chuyện cha con, giảm mật độ tên gọi. |
| td-03 · Xung Khiêm Tạ | Kể đời sống bên hồ, không yêu cầu khách tưởng tượng mình làm thơ. |
| kd-06 · Thiên Định | Tả không gian nội thất mà không dẫn mắt qua từng bề mặt. |
| tm-05 · Xe Austin | Kể lịch sử hiện vật tiết chế, giữ diễn biến rõ ràng. |

Viết Lời kể trong hồ sơ nháp, cập nhật chứng cứ theo đoạn và phiên bản. Chuyển thể riêng sang script_tts, rà terms, giữ review trống đến khi người duyệt xác nhận. Đọc thử theo phiếu, chạy `npm run tts:check` và ghi nhận phản hồi về cách kể. Đợt 10–14 tính cả bài mẫu trong tổng từng tuyến, chỉ sửa lại khi cần. Duyệt phong cách mẫu và duyệt sử liệu từng bài là hai việc riêng.

### Bàn giao ngày 24/12/2026

[Đọc năm bài](mau-dot-9.md) · [CSV mẫu](mau-dot-9.preview.csv) · [47 mục phát âm](phat-am-dot-9.csv)

| Mã | Bản | Từ | Câu dài nhất | Điểm cần nghe thử |
|---|---|---:|---:|---|
| dn-02 | v4 | 297 | 20 | Khoảng nghỉ giữa năm chuyển lễ và tên lịch Tân Sửu. |
| mm-03 | v3 | 219 | 21 | Phụng Thần Sơn và Thánh Đức Thần Công. |
| td-03 | v4 | 193 | 21 | Phân biệt Xung Khiêm Tạ với Dũ Khiêm Tạ. |
| kd-06 | v4 | 276 | 20 | Nhịp đọc Tả Trực Phòng, Hữu Trực Phòng và chính tẩm. |
| tm-05 | v3 | 218 | 22 | Nghe riêng bài này đầu tiên. Kiểm tra Austin ở đoạn 1 và 6 trước khi quyết định ánh xạ phát âm. Rà nhịp ngày tháng và khoảng nghỉ sau sự kiện. |

Năm bài có 5435 ký tự và 6522.0 token ước tính. Bản xem trước 49 trạm có 50323.2 token ước tính. Còn 44 bài cần biên tập văn phong. Chưa nghe thử Diệu Linh ở 1.0x, chưa duyệt cuối.

## Đợt 10 · Đại Nội Huế

[Đọc cả tuyến](dai-noi-dot-10.md) · [CSV xem trước](dai-noi-dot-10.preview.csv) · [Từ cần nghe thử](phat-am-dot-10.csv)

16 bài · 3139 từ · 14178 ký tự · 17013.6 token ước tính · 97 mục phát âm

Viết lại 15 bài, giữ nguyên dn-02 v4. Đã rà độ dài, cách kể độc lập và thứ tự theo tuyến. Sân chầu kể về phẩm trật, điện Thái Hòa kể về ngai và nghi lễ, bài tiếp theo dành cho thơ tranh. Từ Hiển Lâm Các qua Cửu Đỉnh đến Thế Miếu lần lượt là chuyện ghi công, đào kênh và thờ tự.

Khi có giọng thử, vẫn nghe tm-05 trước để kiểm tra Austin. Riêng Đại Nội cần rà phẩm sơn, trùng thiềm điệp ốc, Vĩnh Tế hà, Từ Dụ và Hiển Nhơn. Chưa duyệt cuối. Giữ ghi chú chênh lệch số gian trong [hồ sơ Thế Miếu](ban-nhap/the-mieu.md), không sửa dữ liệu trò chơi.

Khi kết thúc đợt 10, đã biên tập 20/49 bài di tích. Tổng ước tính khi ấy là 46540.8 token, gồm cả 29 bản cũ. Đợt 11 biên tập tám bài lăng Minh Mạng và rà cả tuyến cùng mm-03.

<a id="nam-tuyen"></a>

## Đợt 11–14 · Hoàn tất biên tập năm tuyến

[CSV 49 bài](exports/tts_scripts.preview.csv) · [Bản đọc tổng](exports/tts_scripts.preview.md) · [Từ cần nghe thử](exports/pronunciation.csv) · [Kiểm tra kỹ thuật](exports/validation-report.md)

| Đợt | Bản đọc và hồ sơ nguồn | Trạm | Kịch bản | Từ cần nghe | Token ước tính |
|---|---|---:|---|---|---:|
| 10 | [Đại Nội](dai-noi-dot-10.md) | 16 | [CSV](dai-noi-dot-10.preview.csv) | [Phát âm](phat-am-dot-10.csv) | 17013.6 |
| 11 | [Minh Mạng](minh-mang-dot-11.md) | 9 | [CSV](minh-mang-dot-11.preview.csv) | [Phát âm](phat-am-dot-11.csv) | 8172.0 |
| 12 | [Tự Đức](tu-duc-dot-12.md) | 9 | [CSV](tu-duc-dot-12.preview.csv) | [Phát âm](phat-am-dot-12.csv) | 8948.4 |
| 13 | [Khải Định](khai-dinh-dot-13.md) | 9 | [CSV](khai-dinh-dot-13.preview.csv) | [Phát âm](phat-am-dot-13.csv) | 9016.8 |
| 14 | [Thiên Mụ](thien-mu-dot-14.md) | 6 | [CSV](thien-mu-dot-14.preview.csv) | [Phát âm](phat-am-dot-14.csv) | 6895.2 |

Đợt 11–14 viết lại 29 bài, giữ bốn bài mẫu của các tuyến này. Cộng với Đại Nội, 49 bài có 41.705 ký tự, ước tính 50.046 token. Đây là bản chờ duyệt cho VieNeu, Diệu Linh, 1.0x. Chưa có bản thu.

- **11 · Minh Mạng.** Tách lệ tang ở Đại Hồng Môn khỏi lối ra vào hiện nay. Giữ mm-03. Rà nền Bái Đình và quy định tiếp cận Bửu Thành khi khảo sát.
- **12 · Tự Đức.** Giữ td-03. Phân biệt lời tự thuật trên bia với lời kể dân gian về tượng quan và nơi an táng. Việc đặt linh cữu tại điện Hòa Khiêm không xác định vị trí hạ huyệt.
- **13 · Khải Định.** Giữ kd-06. Tách trụ cổng và trụ biểu, nghề khảm, tranh trần và tượng đồng. Chuyện vẽ bằng chân có lời dẫn giai thoại. Không suy tỉ lệ tượng lính từ tượng vua.
- **14 · Thiên Mụ.** Giữ tm-05. Tách năm khởi công và hoàn thành tháp. [Hồ sơ chuông](ban-nhap/tm-hong-chung.md) ghi gần hai tấn, khác đáp án trò chơi. Đôi Hộ Pháp thuộc mỗi lối qua Tam Quan.

## Đợt 15 · Rà soát trước khi duyệt

[Bảng đối chiếu và bản xuất mới](ra-soat-dot-15.md) thay cho các bản riêng từng tuyến khi duyệt. Đã sửa mm-06, td-06 và td-09. Tổng mới 50.078,4 token. Khi có bản thử, nghe tm-05 trước, kiểm tra Austin ở đoạn một và sáu rồi mới quyết định có cần ánh xạ phát âm. Chỉ xuất bản chính thức khi đủ duyệt.

## Đợt 16a · Kiến trúc và Mỹ thuật

[12 bài và hồ sơ kiểm chứng](kien-truc-dot-16a.md) · [CSV xem trước](kien-truc-dot-16a.preview.csv) · [Phát âm](phat-am-dot-16a.csv)

Đã biên soạn ar-01 đến ar-06 và ar-07 đến ar-12. Tổng 61/79 trạm có bản thảo, chưa có bài được duyệt cuối. Bộ chuyên đề độc lập với 49 bài di tích. Khi duyệt cần chú ý quy ước số móng rồng, mối nối nhà rường, chữ Thọ và các biến thể tam quan. Từng hồ sơ ghi riêng giới hạn nguồn và việc cần khảo sát. Tiếp theo là 12 bài Ẩm thực ở đợt 16b.

## Đợt 16b · Ẩm thực

[12 bài và hồ sơ kiểm chứng](am-thuc-dot-16b.md) · [CSV xem trước](am-thuc-dot-16b.preview.csv) · [Phát âm](phat-am-dot-16b.csv)

Đã biên soạn cu-01 đến cu-06 và cu-07 đến cu-12. Tổng 73/79 trạm có bản thảo, chưa có bài được duyệt cuối. Hồ sơ ghi riêng biến thể theo quán, điểm cần hỏi chủ quán và các dị bản về chè heo quay. Sáu bài Nhịp sống thuộc đợt 16c.

## Đợt 16c · Nhịp sống

[6 bài và hồ sơ kiểm chứng](nhip-song-dot-16c.md) · [CSV xem trước](nhip-song-dot-16c.preview.csv) · [Phát âm](phat-am-dot-16c.csv)

Đã có bản thảo cho 79/79 trạm, 0 đã duyệt. Sáu bài ls-01 đến ls-06 chờ duyệt nguồn và đọc thử. Cần đối chiếu cách đếm nhịp cầu ở ls-01 và cách ghi mốc UNESCO ở ls-03 trước khi chỉnh nội dung trò chơi. Hồ sơ ls-06 giữ riêng giai thoại về nghề hương. Bước tiếp theo là duyệt từng phiên bản và khảo sát các điểm còn vướng.

## Đợt 17 · Rà soát chung

[Báo cáo và thứ tự duyệt](ra-soat-dot-17.md) · [79 bài](exports/79/tts_scripts.preview.md) · [Hồ sơ từng phiên bản](exports/79/doi-chieu.md)

Đã đối chiếu 79 mã với 78 hồ sơ, trong đó dn-05 và dn-06 dùng chung hồ sơ. Tổng 73.381,2 token ước tính. Chạy `npm run tts:check:all` để tạo lại bộ xem trước. Còn 79 bài chờ duyệt, chưa sản xuất giọng.

## Đợt 18 · Biên tập trước khi thử giọng

[Báo cáo đợt 18](ra-soat-dot-18.md) ghi sáu bản sửa, tám điểm đối chiếu với trò chơi và bảy trường hợp có giai thoại. [Bộ 79 bài](exports/79/tts_scripts.preview.csv) có 73.375,2 token ước tính. Cả 79 bài chờ duyệt. Khi có bản thu thử, ưu tiên tm-05.

## Đợt 19 · Đối chiếu dữ liệu trò chơi

[Báo cáo đợt 19](ra-soat-dot-19.md) ghi tám thử thách đã sửa và các điểm cần khảo sát. Sau lần biên tập chín bài trước đợt này, bộ 49 bài có 50.404,8 token ước tính và bộ 79 bài có 73.708,8. Đợt 19 giữ nguyên kịch bản. Cả 79 bài vẫn chờ duyệt.

## Đợt 20 · Khóa bản văn bản đối chiếu

[Bộ bàn giao](dot-20/README.md) giữ nguyên 79 lời đọc, bổ sung 27 liên kết phát âm và lưu phiên bản từng trạm. Dùng `npm run tts:verify:20` để so với nguồn. Đã rà kỹ thuật và văn bản, còn chờ duyệt cuối và nghe thử. Ưu tiên tm-05 khi có giọng.
