# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Dự án web app mobile-first dạng **Bingo & Sổ đóng ấn** khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong 4 ngày 3 đêm dành cho 2 người.

## Prototype v0.3.1 · Phase 0

Mở trực tiếp `index.html` hoặc chạy `npm run dev:prototype` với Python 3 tại http://localhost:5173. Nội dung 79 trạm được nhúng sẵn. Tailwind và font cần mạng để tải từ CDN. Hai người chơi được giả lập trên cùng giao diện, tải lại trang sẽ khôi phục dữ liệu demo.

## Cập nhật nội dung

Để thêm di tích có bảng Bingo riêng, dùng [quy trình hue-add-site](.agents/skills/hue-add-site/SKILL.md). Ví dụ yêu cầu trong Codex

> $hue-add-site Thêm [tên di tích] vào app. Xếp trạm theo lối đi từ cổng, kiểm chứng nguồn và kiểm thử cả chuyến đi cũ.

Để tạo riêng bản nháp 2 cột × 3 hàng, thay mã địa điểm, tiền tố hai chữ cái và tên trong lệnh sau. Tệp chứa bảng, tuyến đi và tiến độ mẫu. Lệnh giữ nguyên dữ liệu app và từ chối ghi đè tệp có sẵn.

```sh
node .agents/skills/hue-add-site/scripts/draft.mjs diem-mau xy 2x3 "Điểm mẫu" diem-mau.json
```

Dùng Node.js 22.12 trở lên. Chỉnh trạm, từ điển và bộ lọc tại `data/hue-stations.json`, tăng `meta.version` khi thay nội dung. Giữ ID và thứ tự trạm. Tiến độ mẫu theo ID nằm riêng tại `fixtures/demo-progress.json`. Năm tệp cụm là hồ sơ đợt đầu, xem báo cáo 79/79 tại [needs_check.md](needs_check.md).

```sh
npm run sync:data
npm run check:sync
npm test
```

Lệnh đồng bộ chỉ thay vùng dữ liệu có marker trong HTML. Lệnh cũ `npm run extract-data` đã khóa để tránh mất nguồn. Các kiểm thử chỉ đọc, có thể chạy riêng `npm run test:data`, `npm run test:design`, `npm run test:gameplay` và `npm run test:assets`.

## Định hướng

React đọc JSON trực tiếp. Chỉ dùng fixture trong chế độ demo. Xem [lộ trình](docs/ke-hoach-trien-khai.md) và [quy chuẩn giao diện và gameplay](AGENTS.md).

## React v0.4.1 · Phase 1

Dùng Node 22.12+ và npm. Chạy lần đầu theo thứ tự sau.

```sh
npm ci
npm run dev
```

Mở http://localhost:5173, chọn **Thử trên một máy**, chọn chân dung, đặt tên hai người và mở bảng Lăng Minh Mạng. Ở dev hoặc Vercel Preview, chạm “Đổi”, chọn người cầm máy rồi mở sổ. Khi một người trượt, chuyển cho người còn lại ngay trong trạm. Bản build mặc định cố định người thứ nhất. Bản thử có 8 bảng và 79 trạm. Tiến độ Minh Mạng từ bản 0.4.0 được giữ lại. Ghim ảnh chưa hỗ trợ. Mỗi trình duyệt và mỗi tên miền lưu một chuyến riêng. Dùng một tab trong lúc chơi. Chưa có đồng bộ, sao lưu máy chủ hay mở lại khi mất mạng.

### Kiểm thử và triển khai

```sh
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

Kiểm thử giao diện dùng 42 ảnh chuẩn React ở 320, 390 và 430 px trên Chromium và WebKit macOS. Các ảnh bao gồm trang chủ, lộ trình, Bingo, thử thách có audio, lượt cứu, ô khóa và hồi ký. Tạo đủ bộ audio trước khi so sánh. Chỉ cập nhật ảnh sau khi xem và duyệt thay đổi giao diện. Chạy riêng mốc HTML cũ bằng `COMPARE_P0=1 npm run test:e2e -- p0-reference.spec.ts`. Mốc này giúp đối chiếu lịch sử, có thể báo khác biệt với React.

Ba kịch bản mới nằm trong `docs/thuyet-minh/bao-tang-100.json`. Lệnh `npm run voice:batch -- --museum` dùng VieNeu v4 Diệu Ly 1×, có thể tiêu tốn hạn mức nếu thiếu bản thu. Giữ thư mục .voice/museum cùng các tệp trạng thái để tránh tạo lại. Chạy `npm run voice:manifest` và `npm run voice:manifest:check` trước build.

 E2E tự chạy Vite dev ở 5188 và bản build production ở 4188. Chạy kiểm thử sau build production, không đặt biến Preview cho các bài này. Dùng Vercel preset Vite từ gốc repo, bật System Environment Variables để có VITE_VERCEL_ENV=preview khi build Preview. Chỉ phục vụ dist. Xem [kiến trúc và lộ trình](docs/ke-hoach-trien-khai.md).

## Phase 2 · v0.5.0 Preview

Từ màn hình chào, chọn **Tạo chuyến mới**, chọn tên và chân dung rồi lưu mã khôi phục cá nhân. Mời bạn đồng hành bằng QR hoặc liên kết dùng một lần trong 10 phút. Trên Preview, cả hai trình duyệt cần qua lớp bảo vệ của Vercel trước khi mở liên kết. Chuyến chờ ghép vẫn dùng được sau 24 giờ. Nếu liên kết hết hạn, hãy tạo lời mời mới. Mỗi người có một phiên thiết bị trong 30 ngày. Khôi phục sẽ thay mã và thu hồi phiên cũ. Mất cả phiên và mã sẽ mất quyền vào chuyến.

Bản thử một máy vẫn dùng IndexedDB. Chuyến hai máy dùng trạng thái máy chủ, ghi chú riêng và hai điểm món ăn. Mỗi máy tự điều hướng. P3 lưu thao tác chờ trong IndexedDB trên từng máy.

### Chạy và kiểm thử

Dùng Node 22.12+ và npm ci. Trong file cục bộ bị Git bỏ qua `.env.development.local`, cấu hình DATABASE_URL pooled cho tài khoản ứng dụng chỉ đọc ghi, DATABASE_URL_UNPOOLED trực tiếp cho migration và schema kiểm thử. Không dùng biến VITE_ cho các kết nối này.

```sh
node --env-file=.env.development.local scripts/migrate.mjs
npm run dev:pair
```

Mở http://localhost:5190 bằng hai trình duyệt. Vite thông thường trên 5173 dành cho chuyến thử. Chỉ dùng server phát triển trên máy cá nhân.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
node --env-file=.env.development.local --import tsx --test tests/api.test.ts
PAIR_LOAD=1 node --env-file=.env.development.local --import tsx --test tests/api.test.ts
```

Test API tạo và dọn schema riêng trong database thử. Bài tải bổ sung mô phỏng 10 cặp, mỗi cặp ghi 10 lần, máy còn lại đọc sau 4 giây qua HTTP cục bộ. Kết quả đo từ lúc gửi đến khi nhận trạng thái, chưa tính dựng giao diện và thời gian truyền từ điện thoại đến Vercel.

### Vận hành

Giữ migration riêng khỏi build Vercel. Chạy migration bằng kết nối trực tiếp của đúng nhánh trước khi triển khai. Chỉ đưa DATABASE_URL của role ứng dụng nhánh tương ứng lên môi trường Vercel. Preview và production phải tách tên đăng nhập, mật khẩu và endpoint. Dùng BotID Basic cho POST /api/trips và một quy tắc WAF theo IP cho /api/trips, /api/invites*, /api/join và /api/recover. Kiểm tra trạng thái published trên Vercel.

Mặc định tạo chuyến mở, tối đa 10 chuyến đã ghép có thay đổi trong 24 giờ. Server giới hạn 3 lần tạo/IP/giờ, 10 lần thử mã lỗi/IP/15 phút. Không tự xóa chuyến chờ ghép hoặc đã ghép. Đặt TRIP_CREATION_ENABLED=false để tạm dừng tạo mới. MAX_ACTIVE_TRIPS, INVITE_TTL_MINUTES, POLL_INTERVAL_MS và IDLE_POLL_INTERVAL_MS mặc định lần lượt 10, 10, 4000 và 30000. Triển khai lại sau khi đổi biến. Theo dõi thủ công ở dashboard Vercel và Neon. Từ 60% cân nhắc tăng lên 8 giây, từ 80% đóng tạo mới, từ 90% ưu tiên cập nhật khi mở app và thao tác.

Trước khi gắn tag v0.5.0, thử hai máy thật chơi đủ 9 trạm Minh Mạng, khôi phục, tắt mở màn hình, thử sau khi Neon ngủ và kiểm tra p95 qua mạng thật. Chỉ sau khi nghiệm thu mới chuẩn bị DB production và phát hành. Khi rollback về v0.4.1 giữ nguyên Neon và mã khôi phục.

## Phase 3 · Chơi ngoại tuyến

Dùng bản build trên HTTPS hoặc localhost. Service worker chỉ được tạo khi chạy `npm run build`. Bản dev không cài bộ nhớ đệm. Không đổi tên miền giữa chuyến. Dữ liệu Preview tách biệt với production.

1. Khi có mạng, thêm ứng dụng vào màn hình chính từ trình duyệt rồi mở từ biểu tượng trên cả hai máy. Ghép chuyến trong ứng dụng. Nếu camera mở trình duyệt ngoài, sao chép liên kết mời từ máy chủ chuyến rồi dán vào mục **Tham gia bằng lời mời** trong ứng dụng. Lưu mã khôi phục riêng từng người.
2. Mở **Đổi → Chơi hai máy**. Kiểm tra cả hai đã ghép, đã lưu ứng dụng ngoại tuyến, cùng phiên bản nội dung và không còn thao tác chờ.
3. Bật chế độ máy bay 30 phút. Ghi chú riêng, chấm sao và cùng đóng một ô. Thử thêm một ô cả hai trượt. Đóng hẳn rồi mở lại ứng dụng khi chưa có mạng. Kiểm tra tiến độ và số thao tác chờ. Bấm vào bộ đếm để xem lần đồng bộ cuối, thử lại hoặc xuất hàng đợi JSON. Tệp có thể chứa ghi chú riêng tư. Bản này chưa có giao diện nhập lại tệp.
4. Nối mạng lần lượt từng máy, mở app đến khi hàng đợi hết. Máy chủ giữ lượt đóng ấn hợp lệ đầu tiên. Máy còn lại báo xung đột, ghi chú vẫn riêng. Hai lượt trượt khóa ô. Đổi thứ tự nối mạng và thử lại với ô khác.
5. Khi hết phiên, khôi phục đúng người trên cùng trình duyệt để gửi tiếp. Mã khôi phục trên máy khác chỉ lấy lại dữ liệu đã lên máy chủ. Tránh xóa dữ liệu trình duyệt, gỡ ứng dụng hoặc dùng tab riêng tư khi còn thao tác chờ.

Bộ nhớ đệm chỉ chứa giao diện và tài nguyên tĩnh theo phiên bản. API luôn đi qua mạng. Khi cập nhật, đồng bộ xong rồi đóng mọi tab của ứng dụng và mở lại khi có mạng. Chưa nâng phiên bản nội dung giữa chuyến. Chạy kiểm thử API sau build để thử mất mạng và mở lại tab bằng Chromium và WebKit.

## Phase 4 · Hoàn thiện sổ và Hồi ký

- Mở 5 di tích theo thứ tự trạm trong JSON và 3 bảng chủ đề. Rời thẻ bằng nút đóng để giữ lượt khi chưa thể quan sát tại chỗ.
- Trên hai máy, mỗi người chấm 1–5 sao cho từng món. Hồi ký xếp hạng theo trung bình các điểm đã chấm. Chạm một trong ba món đứng đầu để xem lại hai điểm.
- Ghi chú riêng nằm cuối Hồi ký sau khi có nội dung. Chạm ghi chú để mở lại trạm. Có thể sửa cả khi ô đã khóa hoặc bạn đồng hành đã đóng ấn.
- Nút **Lưu bưu thiếp Hồi ký** tạo PNG 1080 × 1440 trên máy, gồm tên hai người, số ấn, số Bingo và tiến độ 8 bảng. Ảnh không chứa ghi chú, đáp án hay mã chuyến. Khi đang ngoại tuyến, số liệu phản ánh tiến độ tạm trên máy, nên đợi đồng bộ xong để lưu bản cuối.
- Nghiệm thu hai máy cùng chấm Bún bò gốc 5 và 2 sao, kiểm tra 3,5 sao trên cả hai máy. Đổi 5 thành 4, kiểm tra trung bình còn 3 và điểm 2 vẫn giữ nguyên. Mỗi máy ghi một câu khác nhau rồi tải lại và kiểm tra quyền riêng tư.

## Phase 5 · Diễn tập và phục hồi

Xem [checklist diễn tập trên hai máy và cách quay lại bản ổn định](docs/dien-tap-p5.md). Bản sao cá nhân bao gồm tiến độ 79 trạm và hàng đợi. Tệp mở ở chế độ chỉ xem, không thay sổ hiện tại. Phục hồi hàng đợi cần phiên hợp lệ và xác nhận riêng.

## P6 · Ảnh kỷ niệm

**Xem thử P6.1** bằng cách chạy `npm run dev` rồi mở [photo-preview.html](http://localhost:5173/photo-preview.html) trên cổng Vite đang dùng. Chọn mẫu để thử **Hồi ký → Ảnh kỷ niệm** hoặc **Xem và ghim ảnh** tại trạm. Trang dùng minh họa dọc và ngang. Ảnh chọn từ máy chỉ tồn tại trong bộ nhớ của trang, không gửi lên máy chủ. Đổi mẫu hoặc tải lại trang để đặt lại dữ liệu. Bản dựng phát hành không chứa trang này.

- Với chuyến hai máy, mở trạm đã đóng ấn hoặc đã hoàn tất lượt của mình, chọn **Xem và ghim ảnh**. Mỗi người ghim một ảnh mỗi trạm. Người còn lượt cứu chưa xem được ảnh. Mở **Hồi ký → Ảnh kỷ niệm** để xem lưới hai cột. Hai ảnh cùng trạm nằm cạnh nhau theo thứ tự người chơi. Chạm ảnh để xem toàn màn hình. Vuốt ngang, dùng phím mũi tên hoặc chọn **Ảnh trước** và **Ảnh sau** để xem theo thứ tự trong lưới. Chọn **Làm mới** để cập nhật danh sách. Chọn **Đóng ảnh** hoặc nhấn Escape để về ô đã mở. Khi ảnh nhỏ lỗi, có thể thử lại hoặc mở ảnh lớn. Chỉ người ghim được xóa. Chọn **Làm mới và gửi lại** để cập nhật album đang mở.
- **P6.4** Đặt ngày khởi hành chung khi tạo chuyến hoặc trong **Sửa hồ sơ** trên một trong hai máy. Chọn ảnh tại trạm, kiểm tra ngày gợi ý rồi bấm **Ghim ảnh**. Máy đọc ngày chụp EXIF trước khi nén, dùng giờ Việt Nam nếu ảnh thiếu múi giờ. Nếu thiếu ngày chụp, máy dùng thời điểm máy chủ ghi nhận hoàn thành trạm nếu có, sau đó mới dùng lúc chọn ảnh. Thiếu ngày khởi hành hoặc ngoài 4 ngày thì ảnh ở **Chưa phân ngày**. Chỉ chủ ảnh sửa hoặc bỏ ngày ngay dưới ảnh. Sửa ảnh đã gửi cần mạng. Thay ngày khởi hành hoặc gửi lại ảnh chờ không tự đổi ngày ảnh.
- Trong **Hồi ký → Ảnh kỷ niệm**, chọn **Lưới ảnh** để xem các cặp hoặc **Sổ hành trình** để xem theo ngày, trạm và điểm món ăn. Bộ lọc ngày áp dụng cả khi vuốt toàn màn hình. Ảnh và hàng đợi cũ nằm trong **Chưa phân ngày** cho đến khi chủ ảnh chọn ngày.
- Chọn tệp trình duyệt đọc được tối đa 25 MB. Thiết bị vẽ lại ảnh thành JPEG, cạnh dài tối đa 1.280 px, tối đa 300.000 byte. Máy chủ kiểm tra và mã hóa lại, bỏ EXIF. Kho riêng giới hạn 3.000 ảnh đang ghim mỗi môi trường (tối đa 900 MB cho bản lớn, cộng thêm bản nhỏ, lịch sử và tệp còn sót). Theo dõi dung lượng và lưu lượng trên Neon. Giữ bản gốc riêng.
- Khi mất mạng, IndexedDB soan-photos giữ ảnh chờ theo chuyến và người chơi. Mở lại đúng chuyến trên cùng trình duyệt khi có mạng. Nếu kết quả trạm chưa lên máy chủ, đợi đồng bộ lượt rồi gửi lại. Kiểm tra số ảnh chờ trong Hồi ký trước khi đổi máy. JSON P5 và bưu thiếp không chứa ảnh. Ảnh đã gửi cần mạng để xem, xóa. Xóa dữ liệu trình duyệt sẽ mất ảnh chờ.
- Trước khi phát hành, chạy `npm run migrate` trên nhánh đích đến `migrations/003.sql` để thêm `trips.start_date` và `photos.visit_day`. Triển khai API trước giao diện. Cấp SELECT, INSERT, UPDATE bảng photos cho vai trò ứng dụng. Tạo bucket memories private trên nhánh Neon Singapore tương ứng. Cấu hình PHOTO_ENDPOINT, PHOTO_KEY, PHOTO_SECRET trên máy chủ từ endpoint S3, token_id và s3_secret_access_key của credential storage:read và storage:write. Tách khóa theo môi trường, không dùng tiền tố VITE_. Không sao chép kho chứa ảnh thật sang môi trường thử nghiệm.
- **P6.2** lưu riêng `trip/slot/id.jpg` và `trip/slot/id.thumb.jpg` trong cùng bucket. Bản nhỏ JPEG có cạnh dài tối đa 400 px. Ảnh cũ thiếu bản nhỏ sẽ được tạo khi cần. Triển khai API có thao tác `thumb` trước giao diện.
- Sau gián đoạn, chạy `node scripts/audit-photos.mjs` với `DATABASE_URL_UNPOOLED` và `PHOTO_*` cùng môi trường. Báo cáo chỉ đọc cho biết dung lượng từng loại, khóa thiếu (`missing`) và khóa chưa khớp bản ghi đang dùng (`unmatched`). Kiểm tra lại khi không có lượt ghi trước khi dọn. Giữ riêng báo cáo vì có định danh chuyến.
- Chạy `npm run build` rồi `npm run test:api` với `DATABASE_URL_UNPOOLED` thử nghiệm. Khi không đặt `PHOTO_ENDPOINT`, bài kiểm thử tạo kho S3 mô phỏng trong bộ nhớ, kiểm tra tệp còn sót và đo lần mở album 158 ảnh. Đặt `PHOTO_*` của kho thử riêng để kiểm tra tích hợp dịch vụ thật. Không dùng khóa production.

Xem [P6.5 · Diễn tập nhật ký ảnh](docs/dien-tap-p6.md) để kiểm tra hai máy, đo lưu lượng và quyết định phát hành.
