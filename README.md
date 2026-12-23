# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Dự án web app mobile-first dạng **Bingo & Sổ đóng ấn** khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong 4 ngày 3 đêm dành cho 2 người.

## Prototype v0.3.1 · Phase 0

Mở trực tiếp `index.html` hoặc chạy `npm run dev:prototype` với Python 3 tại http://localhost:5173. Nội dung 79 trạm được nhúng sẵn. Tailwind và font cần mạng để tải từ CDN. Hai người chơi được giả lập trên cùng giao diện, tải lại trang sẽ khôi phục dữ liệu demo.

## Cập nhật nội dung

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

Mở http://localhost:5173, chọn chân dung, đặt tên hai người và mở bảng Lăng Minh Mạng. Ở dev hoặc Vercel Preview, chạm “Đổi”, chọn người cầm máy rồi mở sổ. Khi một người trượt, chuyển cho người còn lại ngay trong trạm. Bản build mặc định cố định người thứ nhất. Bản thử có 8 bảng và 79 trạm. Tiến độ Minh Mạng từ bản 0.4.0 được giữ lại. Ghim ảnh chưa hỗ trợ. Mỗi trình duyệt và mỗi tên miền lưu một chuyến riêng. Dùng một tab trong lúc chơi. Chưa có đồng bộ, sao lưu máy chủ hay mở lại khi mất mạng.

### Kiểm thử và triển khai

```sh
npm run lint
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run preview
```

Kiểm thử giao diện so từng ảnh với khung điện thoại P0 tại 390 × 740, dùng cùng font và tiến độ. E2E tự chạy Vite dev ở 5188 và bản build production ở 4188. Chạy kiểm thử sau build production, không đặt biến Preview cho các bài này. Dùng Vercel preset Vite từ gốc repo, bật System Environment Variables để có VITE_VERCEL_ENV=preview khi build Preview. Chỉ phục vụ dist. Xem [kiến trúc và lộ trình](docs/ke-hoach-trien-khai.md).

## Phase 2 · v0.5.0 Preview

Mở **Đổi → Chơi hai máy → Tạo chuyến mới**, chọn tên và chân dung rồi lưu mã khôi phục cá nhân. Mời bạn đồng hành bằng QR hoặc liên kết dùng một lần trong 10 phút. Trên Preview, cả hai trình duyệt cần qua lớp bảo vệ của Vercel trước khi mở liên kết. Chuyến chưa ghép hết hạn sau 24 giờ. Mỗi người có một phiên thiết bị trong 30 ngày. Khôi phục sẽ thay mã và thu hồi phiên cũ. Mất cả phiên và mã sẽ mất quyền vào chuyến.

Bản thử một máy vẫn dùng IndexedDB. Chuyến hai máy dùng trạng thái máy chủ, ghi chú riêng và hai điểm món ăn. Mỗi máy tự điều hướng. Nếu gián đoạn kết nối, giữ tab mở và thử lại. Thao tác chưa xác nhận chỉ nằm trong bộ nhớ đến P3.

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

Mặc định tạo chuyến mở, tối đa 10 chuyến đã ghép có thay đổi trong 24 giờ. Server giới hạn 3 lần tạo/IP/giờ, 10 lần thử mã lỗi/IP/15 phút. Dọn chuyến chưa ghép quá 24 giờ khi có lượt tạo mới. Không tự xóa chuyến đã ghép. Đặt TRIP_CREATION_ENABLED=false để tạm dừng tạo mới. MAX_ACTIVE_TRIPS, INVITE_TTL_MINUTES, POLL_INTERVAL_MS và IDLE_POLL_INTERVAL_MS mặc định lần lượt 10, 10, 4000 và 30000. Triển khai lại sau khi đổi biến. Theo dõi thủ công ở dashboard Vercel và Neon. Từ 60% cân nhắc tăng lên 8 giây, từ 80% đóng tạo mới, từ 90% ưu tiên cập nhật khi mở app và thao tác.

Trước khi gắn tag v0.5.0, thử hai máy thật chơi đủ 9 trạm Minh Mạng, khôi phục, tắt mở màn hình, thử sau khi Neon ngủ và kiểm tra p95 qua mạng thật. Chỉ sau khi nghiệm thu mới chuẩn bị DB production và phát hành. Khi rollback về v0.4.1 giữ nguyên Neon và mã khôi phục.
