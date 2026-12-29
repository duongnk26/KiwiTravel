# Lăng Khải Định · Đánh giá ngày 30/12/2026

**Đã duyệt sửa và tích hợp cục bộ ngày 30/12/2026** (chưa triển khai). Đã vẽ lại nền `360×670` tách sân dưới với hai khối nhà bên, hai nhánh thang kẹp Bi Đình, rào trước bia và thang trước mặt tiền; đặt vùng quan sát chung đầu sân chầu cho `kd-02` và `kd-03`; ngắt nét (`gap: true`) tại `kd-02`, `kd-03`, `kd-05`, `kd-07`, `kd-08`, `kd-09`; cập nhật `kd-06.spot` sang “theo biển chỉ lối vào khu tham quan”. Giữ nguyên 9 ID và `access: field-check` chờ xác minh thực địa (câu hỏi về cổng khách/lối ra, điểm dừng `kd-05`, cửa vào/ra Cung Thiên Định và góc nhìn `kd-08..09`).

Phần bên dưới lưu hồ sơ đối chiếu ban đầu trước khi tích hợp.

Bản làm việc 0.6.0 trên `audit/lang-khai-dinh`, nền Git `749a04d` có thay đổi cục bộ. Đối chiếu [nền và mũi tên](../app/src/routeMap.js), [điểm và góc rẽ](../data/hue-routes.json), [lời dẫn](../data/hue-stations.json) với Google Maps và [nhật ký 29/12](doi-chieu-lo-trinh.md).

![Bên trái là tuyến app. Bên phải là các khối quan sát được từ vệ tinh](khai-dinh-doi-chieu.svg)

Bên trái trích SVG của app, thay nhãn bằng số tại tâm trạm. Bên phải phác các khối nhìn thấy, để trống đường đi. Hai hình cùng hướng, không dùng để đo khoảng cách.

## Căn hướng từ đường Đại Nam

Ngày 30/12 đã mở đúng nhãn Lăng Khải Định, Huế. Google Maps để Bắc ở trên. Không rõ ngày chụp ảnh vệ tinh.

| Thước | Bản đồ | Vệ tinh |
|---|---|---|
| 50 m | [Toàn khu](https://www.google.com/maps/@16.3991,107.5903,18z) | [Đường Đại Nam và khu lăng](https://www.google.com/maps/@16.3991,107.5903,411m/data=!3m1!1e3) |
| 20 m | [Đường bao](https://www.google.com/maps/@16.3991,107.5903966,19z) | [Sân và các mái](https://www.google.com/maps/@16.3991,107.5903966,206m/data=!3m1!1e3) |

Từ bậc sát đường phía tây nam nhìn qua sân giữa về mái lớn phía đông bắc. Xoay khoảng 45° ngược chiều kim đồng hồ để bậc ở dưới. Đoạn đường Đại Nam chạy dọc phía tây nằm bên trái khi nhìn lên. Hai mái dưới gần đối xứng nên riêng chúng không đủ phát hiện ảnh lật. Ghim che một phần mái giữa, bóng cây che mép ngoài. Lớp thường thiếu chi tiết sân. Hai lớp cùng Google chưa đủ đối chiếu độc lập với sơ đồ tại cổng. Chưa xác nhận cổng khách đang dùng, lối ra và chiều lên xuống.

## Đánh giá ban đầu trước khi mở rộng nguồn

| ID | Căn cứ và sai lệch | Ảnh hưởng và quyết định |
|---|---|---|
| kd-01 | Vệ tinh 20 m cho thấy bậc sát đường, sân kẹp giữa hai mái rồi đoạn bậc tiếp theo. App chỉ vẽ một dải bậc trước sân chầu. | Thiếu mốc phân biệt hai sân. Chờ sơ đồ cổng trước khi đặt lại nền. |
| kd-01 → kd-02 | App rẽ trái tại y=487 trong dải bậc y=478–562. Lời dẫn cho phép nhìn trụ hai bên. | Chưa thấy lối ngang ở đó. Dừng chỉ rẽ trái. |
| kd-02 → kd-03 | Từ trụ trái, app quay về đầu sân giữa theo hai góc rẽ. Lời dẫn trạm 3 yêu cầu nhìn từ đầu lối giữa. | Có thể đi ngược lại. Cần kiểm tra liệu khách đã qua điểm nhìn 3 trước khi tới 2. Giữ thứ tự chờ duyệt. |
| kd-04 | Nhật ký ghi Bi Đình giữa hai trụ. Điểm đứng (180,367) nằm trong khung nhà bia x=124–236, y=337–391 dù cần nhìn đường bao nền. | Chỉ biết tương đối. Cần góc nhìn thấy nền từ ngoài. |
| kd-04 → kd-05 | App vòng phải qua x=242. Vệ tinh thấy các thềm, không đọc được biển phân luồng. | Dừng chọn bên lên và bên xuống. |
| kd-05 | Điểm y=269 nằm giữa dải bậc y=196–280. Lời dẫn yêu cầu chân thang cuối. | Có thể dừng sai tầng. Chờ ảnh phân biệt từng thềm. |
| kd-06 → kd-07 | Lời dẫn yêu cầu qua cửa chính. Nét app lệch trái từ mặt tiền rồi đi lên ở x=62. | Chưa rõ cửa mở và lối bên trong. Dừng chỉ cửa. |
| kd-07 → kd-08 | Từ mảng tường tới chỗ nhìn tranh tại Điện Khải Thành, app nối ngang ở y=66. | Mái che toàn bộ nội thất. Chưa xác định hai điểm đứng có thông nhau. |
| kd-08 → kd-09 | App tiếp tục sang phải để nhìn bửu tán. Chưa có góc chung thấy cả tranh và tượng từ vùng khách đứng. | Chưa biết có cần di chuyển. Dừng mũi tên cuối. |

## Kết quả mở rộng ngày 30/12/2026

Chủ dự án duyệt lần lượt ảnh tĩnh, ảnh 360° và video. Dừng tìm theo từng nhận định. Các tháng dưới đây lấy từ Google Maps. Tọa độ và hướng máy của ảnh cộng đồng có thể sai, nhiều góc khác nhau cùng ghim. Dùng mốc kiến trúc để so, không chuyển tọa độ ảnh thành điểm đứng. Hình SVG phía trên lưu lần rà ban đầu, hình tròn chỉ vị trí mái giữa.

### 1. Ảnh khách đăng

- A1 · [Adane Arlamovsky-Geyrhalter, 09/2022][A1]. Từ sân nhìn vào thấy tượng hai bên, Bi Đình ở giữa, hai trụ bên ngoài và hai nhánh thang kẹp nhà bia. Khớp nhật ký cũ và vị trí mái giữa trên vệ tinh. Đủ cho bố cục sân, dừng tìm vị trí tương đối. Cần kiểm tra giới hạn tiếp cận.
- A2 · [Pablo M, 11/2019][A2]. Bậc chia ba dải dưới cổng, thấy nhà bia qua khoảng giữa. Không lấy ảnh này làm bằng chứng cho bậc sát đường Đại Nam.
- A3 · [Mr. Victorious Jaffar Wattoo, 07/2023][A3]. Góc bên thấy tượng ngồi, viền bửu tán và cửa sổ. Không đồng nhất hình rồng dưới tán với tranh trên trần điện.

### 2. Ảnh 360° cho các góc còn thiếu

- B1 · [Khanh Nph, 02/2022][B1]. Từ ngoài nền thấy góc vát, rào trước bia và thang giữa trụ trái với nhà bia. Cùng A1 đủ đề xuất quan sát từ sân. Dừng tìm điểm bên trong nhà bia.
- B2 · [Mạnh, 12/2022][B2]. Nhìn qua cổng ba khoảng lên nhà bia như A2. Lan can phân dải bậc liên tục trong phần thấy được. Không có căn cứ vẽ đường ngang qua lan can.
- B3 · [J-do SONG, 10/2019][B3]. Từ chân thang nhìn thẳng mặt tiền, cửa giữa đóng, hai cửa sát bên có rào. Ảnh cũ, cần kiểm tra lại lối vào.
- B4 · [NguyenTai1001, 01/2023][B4]. Khớp A3 qua viền uốn, tượng, cửa sổ và đồ trang trí hình quạt. Đủ nhận diện mục tiêu 9. Không xác định được chỗ khách đứng để thấy cả tranh trần.

### 3. Video cho các đoạn chưa rõ đường đi

Kiểm tra các khung hình chọn lọc, chưa có chuỗi đi bộ liên tục qua cửa.

- [Rafa67, 11/2026][C1] ở 00:08 thấy người trên thang phải khi nhìn vào, cạnh nhà bia có rào. [G R, 12/2026][C2] ở đầu clip cũng thấy rào trước bia. Không đọc được biển quy định chiều đi.
- [Sidney Plant wood, 03/2026][C3] ở 00:00 và 00:07 thấy phần trên mặt tiền và ô cửa mở. Không thấy trọn ngưỡng cửa ở góc này nên không thể kết luận đã tháo rào trong B3.

### Quyết định trình duyệt

| ID | Đủ căn cứ đề xuất | Còn dừng |
|---|---|---|
| kd-01–03 | Tách sân dưới và sân chầu. Khi vừa lên sân chầu có thể nhìn cả hai trụ từ phía trước (A1, A2, B2). Đề xuất dùng chung vùng nhìn cho 2 và 3, giữ thứ tự. | Không bắt rẽ trái hay quay lại. Chưa chốt cổng khách và lối ra. |
| kd-04 | Đặt vùng quan sát trước nền, ngoài rào (A1, B1, C1, C2). | Không vẽ tuyến xuyên nhà bia. |
| kd-05 | Thể hiện hai nhánh cạnh bia và tách khỏi thang trước mặt tiền (A1, B1, B3). | Chưa rõ phân luồng, thềm nối và chân thang cuối mà câu hỏi nhắm tới. |
| kd-06–07 | Đề nghị thay “bước qua cửa chính” bằng “theo biển chỉ lối vào khu tham quan” (B3, C3). | Chưa chốt cửa, bên rẽ và mảng tường đầu tiên. |
| kd-08–09 | Giữ hai mục quan sát trong cung (A3, B4). | Chưa duyệt đường ngang, điểm đứng chung hay lối ra. |

**Cần bổ sung** ảnh sơ đồ tuyến ở cổng, biển phân luồng trên thềm sau Bi Đình, cửa khách vào và ra nhìn từ sân, góc từ vùng khách đứng thấy trần cùng tượng nếu được phép chụp. Ghi ngày đi và hướng nhìn. Giữ nguyên app và trạng thái kiểm chứng cho tới khi có xác nhận thực địa.

[A1]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3990488,107.5903644,3a,75y,90t/data=!3m4!1e2!3m2!1sCIHM0ogKEICAgICez7SIfg!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[A2]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3990488,107.5903644,3a,75y,90t/data=!3m4!1e2!3m2!1sCIHM0ogKEICAgICM2qHCTg!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[A3]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3988512,107.5897223,3a,75y,90t/data=!3m4!1e2!3m2!1sCIHM0ogKEICAgICpyMXfZA!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[B1]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3988458,107.5902094,3a,75y,18.2h,117.69t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgICW0sGoHg!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[B2]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3990488,107.5903644,3a,75y,147.2h,105.98t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgID-7-bi1QE!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[B3]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3990488,107.5903644,3a,75y,39.77h,110.94t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgICMxq2-vQE!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[B4]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.398819,107.5902481,3a,75y,220h,100t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgIDBx8ClwwE!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[C1]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3989535,107.5902955,3a,75y,90t/data=!3m4!1e5!3m2!1sCIABIhC9n88ZQui907synGh7lwel!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[C2]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3989535,107.5902955,3a,75y,90t/data=!3m4!1e5!3m2!1sCIABIhA1gBKmhh8XlkPn-NH6tkYf!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
[C3]: https://www.google.com/maps/place/Mausoleum+of+Emperor+Khai+Dinh/@16.3989535,107.5902955,3a,75y,90t/data=!3m4!1e5!3m2!1sCIABIhDYtKeTCIKrS6iobqLrNZ4H!2e10!4m7!3m6!1s0x3141a39bb06a2097:0xf44d575ac6988ee9!8m2!3d16.3989535!4d107.5902955!10e5!16s%2Fm%2F0dln97l
