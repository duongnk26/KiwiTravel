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
