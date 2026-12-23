# Sổ Ấn Kinh Kỳ — Huế Travel Bingo (4N3Đ · 2 Người)

Dự án web app mobile-first dạng **Bingo & Sổ đóng ấn** khám phá lịch sử, kiến trúc, ẩm thực và nhịp sống Huế trong 4 ngày 3 đêm dành cho 2 người.

## Prototype v0.3.1 · Phase 0

Mở trực tiếp `index.html` hoặc chạy `npm run dev` với Python 3 tại http://localhost:5173. Nội dung 79 trạm được nhúng sẵn. Tailwind và font cần mạng để tải từ CDN. Hai người chơi được giả lập trên cùng giao diện, tải lại trang sẽ khôi phục dữ liệu demo.

## Cập nhật nội dung

Dùng Node.js 20 trở lên. Chỉnh trạm, từ điển và bộ lọc tại `data/hue-stations.json`, tăng `meta.version` khi thay nội dung. Giữ ID và thứ tự trạm. Tiến độ mẫu theo ID nằm riêng tại `fixtures/demo-progress.json`. Năm tệp cụm là hồ sơ đợt đầu, xem báo cáo 79/79 tại [needs_check.md](needs_check.md).

```sh
npm run sync:data
npm run check:sync
npm test
```

Lệnh đồng bộ chỉ thay vùng dữ liệu có marker trong HTML. Lệnh cũ `npm run extract-data` đã khóa để tránh mất nguồn. Các kiểm thử chỉ đọc, có thể chạy riêng `npm run test:data`, `npm run test:design`, `npm run test:gameplay` và `npm run test:assets`.

## Bàn giao Phase 1

Chuyển sang React PWA và đọc JSON trực tiếp. Chỉ dùng fixture trong chế độ demo. Xem [lộ trình](docs/ke-hoach-trien-khai.md) và [quy chuẩn giao diện và gameplay](AGENTS.md).
