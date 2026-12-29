# Lăng Tự Đức · Đối chiếu ngày 30/12/2026

**Đã duyệt sửa và tích hợp cục bộ ngày 30/12/2026** (chưa triển khai). Phiên bản làm việc **`0.7.0`** mở rộng `tu-duc` từ `3×3` (9 trạm) lên **`3×4` (12 trạm)** trên mặt bằng ngang `560×520`: bổ sung `td-10` (Dũ Khiêm Tạ), `td-11` (Điện Hòa Khiêm), `td-12` (Lương Khiêm Điện) theo hồ sơ [cum-8.json](../data/cum-8.json), đổi tiêu đề `td-05` thành “Nhà hát cổ” (giữ ID và câu hỏi cũ). Đã tách rõ Dũ Khiêm Tạ / Xung Khiêm Tạ, Khiêm Cung Môn, Pháp/Lễ Khiêm Vu, Điện Hòa Khiêm, Minh Khiêm Đường và Lương Khiêm Điện, trục mộ Đông → Tây (Bái Đình → Nhà bia → Tiểu Khiêm Trì → Bửu Thành). Đã bỏ toàn bộ `via` suy đoán và ngắt nét (`gap: true`) tại `td-04`, `td-11`, `td-05`, `td-12`, `td-06`, `td-08`, `td-09`. Giữ cả 12 ID ở `access: field-check` chờ xác minh thực địa theo [cau-hoi-kiem-chung-lang.md](cau-hoi-kiem-chung-lang.md). Chưa thu audio cho `td-10..td-12`.

Phần bên dưới lưu hồ sơ đối chiếu ban đầu trước khi tích hợp.

Bản làm việc 0.6.0 trên `audit/lang-khai-dinh` sau ca9d033, gồm thay đổi chưa commit. Chủ dự án cho phép tự mở rộng nguồn trong lần rà này. Giữ 9 ID và `field-check`.

![Nền và điểm app so với bố cục quan sát được](tu-duc-doi-chieu.svg)

Bên trái trích SVG từ [routeMap](../app/src/routeMap.js), thay nút bằng số tại [tọa độ trạm](../data/hue-routes.json). Bên phải là phác thảo quan hệ không gian, không đo tỷ lệ hay chốt đường bờ. Hai bên cùng chiều từ phía đường Đoàn Nhữ Hải đi lên, Bắc gần phía trên.

## Mặt bằng độc lập

Google Maps ghi Thôn Thượng Ba, Thủy Xuân, Huế. Xem [bản đồ 100 m](https://www.google.com/maps/@16.4332,107.5656,17z), [vệ tinh 100 m](https://www.google.com/maps/@16.4332,107.5656,823m/data=!3m1!1e3), [bản đồ 50 m](https://www.google.com/maps/@16.4332,107.5657931,18z) và [vệ tinh 50 m](https://www.google.com/maps/@16.4332,107.5657931,411m/data=!3m1!1e3). Bắc ở trên, chưa rõ ngày chụp. Lớp thường bỏ trống nhiều khối. Cây che đoạn giữa hai khu.

Căn tâm nhà bia với tâm khu tường mộ trên vệ tinh và [bản khoanh vùng 2017, trang 379](https://ewsdata.rightsindevelopment.org/files/documents/03/ADB-47274-003_Cy6io1Z.pdf#page=379). Dùng cụm điện ở phía nam lệch về đông để kiểm tra chiều. Đảo nằm phía đông nam so với mái lớn bên hồ. Không nhầm khu mộ vua với Khiêm Thọ Lăng hoặc Bồi Lăng xa hơn về bắc.

[Trung tâm Bảo tồn Di tích Cố đô Huế](https://eticket.hueworldheritage.org.vn/diem-den/lang-tu-duc) mô tả hai trục song song và đường từ Vụ Khiêm qua trước Khiêm Cung Môn. [Việt Nam văn hóa và du lịch, tr. 902](https://dulich.tnus.edu.vn/uploads/files/Tai-lieu/VIET-NAM-VAN-HOA-VA-DU-LICH.pdf#page=902) phân biệt Dũ Khiêm Tạ đối diện cổng với Xung Khiêm Tạ ở bờ bên kia, nhà hát ở cạnh sân sau điện và hồ nhỏ giữa nhà bia với Bửu Thành. Tài liệu cũ chỉ dùng cho bố cục.

## Mở rộng nguồn và điểm dừng

Tháng theo Google Maps, chưa xác minh ngày chụp chính xác. Không dùng ghim ảnh làm vị trí máy. Các góc cùng clip chỉ tính một nguồn.

1. Ảnh khách. [Evelyn Elsewhere, 03/2023](https://www.google.com/maps/@16.4330054,107.5664315,3a,75y,90t/data=!3m4!1e2!3m2!1sCIHM0ogKEICAgIDhsdGQGw!2e10) cho thấy rào ngang vòm trước bia. [Kim Thai, 07/2020](https://www.google.com/maps/@16.4331527,107.5653644,3a,75y,90t/data=!3m4!1e2!3m2!1sCIHM0ogKEICAgIC8hpqEmAE!2e10) cho thấy thủy tạ trên cọc sát bờ. Chưa thấy mối nối với cổng.
2. Ảnh 360°. [Karl-Josef Heinrichs, 03/2017](https://www.google.com/maps/@16.4331754,107.565248,3a,75y,80h,90t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgID4utvnUw!2e10) khớp vòm, bậc và rào. Dừng giả định đi xuyên nhà bia. [Mạnh, 12/2022](https://www.google.com/maps/@16.4330054,107.5664316,3a,75y,340h,100t/data=!3m4!1e1!3m2!1sCIHM0ogKEICAgID-7_bHBA!2e10) có cành cây che, không đủ nhận diện hồ.
3. [Video Loki Hieu, 03/2026](https://www.google.com/maps/@16.4330054,107.5664315,3a,75y,90t/data=!3m4!1e5!3m2!1sCIABIhAXX6gwgUIQ3DgxIPqg2-C1!2e10). 00:00 và 00:05 nhìn từ phía điện ra hồ, bên trái khung là phía bắc. Thấy mái nhỏ thẳng cổng qua sân, mái lớn lệch về bắc cạnh cầu. 00:09 thấy sân, nhà bia và khu tường mộ. Đủ phân biệt hai cụm. Cảnh đổi góc, không chứng minh lối thông giữa chúng.

## Sai lệch và đề xuất để duyệt

| Trạm | Đối chiếu với app | Quyết định |
|---|---|---|
| td-01 → 02 | Hồ bên phải phù hợp khi đi về bắc. Câu 2 cần đọc bảng sơ đồ, app chỉ ghim bờ hồ. | Cần ảnh Vụ Khiêm Môn và vị trí bảng, chưa chốt góc rẽ hay lối ra. |
| td-03 | Không có cầu trong nền app. Mái 3 dễ bị nhầm với mái thẳng cổng. | Phân biệt hai mái, thể hiện cầu và nhánh nước. Chưa chỉ khách qua cầu. |
| td-03 → 04 | Quay lại về phía nam hợp bố cục. Nét chéo về (171,326) chưa có ảnh nối. | Giữ quan hệ trước sau, dừng hai lần rẽ cụ thể. |
| td-04 → 05 | Mốc 5 ở điện nhưng [lời dẫn](../data/hue-stations.json) yêu cầu tìm nhà hát. | Phân biệt điện với sân sau, cần biển chỉ nhà hát và cửa được đi. |
| td-05 → 06 | Nét từ (50,388) lên (50,320) cắt viền khối điện tại y=342. Năm điểm rẽ chưa có căn cứ. | Dừng toàn đoạn. Kiểm tra cửa bên hoặc có phải quay lại trước Khiêm Cung Môn. |
| td-06 → 07 | Hướng nhìn từ sân về bia hợp trục. Ảnh cho thấy rào, câu 7 cần thấy hai mặt. | Đứng ngoài. Chưa xác định lối vòng để xem mặt sau. |
| td-07 → 08 | App đi gần thẳng lên bắc. Hồ nhỏ thực tế nằm về phía tây giữa bia và mộ. Điểm (137,110) nằm trong ellipse tâm (145,82), bán kính (24,44), giá trị chuẩn hóa 0,516 < 1. | Sửa trục cả cụm, đặt điểm trên bờ sau khi xác minh bên đi vòng. |
| td-08 → 09 | Đoạn ngang y=110 cắt nước. Điểm (54,51) nằm trong cả hai khung tường dù nhãn ghi ngoài Bửu Thành. | Giữ người chơi ngoài tường phía hồ. Chưa chọn bờ hoặc cửa. |

**Cần nhất** là chuỗi ảnh liên tục từ sân sau Hòa Khiêm ra Bái Đình và từ hai bên nhà bia vòng hồ đến trước tường mộ. Ghi ngày, chiều nhìn, biển chỉ hướng và chỗ rẽ. Nếu thiếu, đề xuất hiển thị theo vùng và ngắt mũi tên ở các khoảng trống. Chỉ xóa via sẽ làm app nối thẳng.
