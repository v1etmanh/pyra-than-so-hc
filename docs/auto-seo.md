# Xuất bản blog Numelyra

Blog hiển thị ở `/blog` và `/en/blog`. Các bài tiếng Anh có URL chuẩn `/en/blog/<slug>`. Next.js dựng HTML từ JSON trong `data/blog`. Trang chủ, công cụ và sitemap đọc danh mục trong `data/blog-posts.json`.

## Cấu hình GitHub Actions

- Tạo secret `DEEPSEEK_API_KEY`.
- Thêm `SERPER_API_KEY` nếu dùng Serper. Khi thiếu hoặc không truy cập được Serper, bộ tạo bài thử Google Suggest.
- Để nhập từ khóa có lượt hiển thị, cấp quyền đọc property `sc-domain:numelyra.online` cho email service account trong Search Console và tạo secret `GSC_SERVICE_ACCOUNT_JSON` bằng nội dung JSON hoặc bản mã hóa base64.
- Các biến Actions tùy chọn gồm `GSC_SITE_URL` (mặc định `sc-domain:numelyra.online`) và `SEO_MAX_POSTS_PER_DAY` (mặc định 2 theo ngày tại New York).

Workflow **Daily SEO** tìm từ khóa và tạo tối đa một bài mỗi lượt. Lịch chạy lúc 13:17 và 23:23 UTC. Đưa workflow lên nhánh mặc định để bật lịch. Sau khi thêm secrets, chạy thử bằng **Run workflow** với **Validate generation without publishing** bật. Tắt tùy chọn này để kiểm tra một lượt xuất bản. Workflow commit trực tiếp vào nhánh mặc định khi có thay đổi. GitHub phải cho phép workflow ghi vào nhánh đó và Vercel phải liên kết với nhánh production để tự triển khai.

## Kiểm tra với Node.js 22

```sh
node scripts/sync-gsc-keywords.mjs --dry-run
node scripts/generate-daily-post.mjs --dry-run
node scripts/rebuild-blog-links.mjs --dry-run
```

Đặt biến môi trường trong `.env.local` hoặc môi trường chạy nếu muốn thử API thật. Có thể dùng `--keyword="..."` cùng `--dry-run` để chọn riêng một chủ đề. Khi chỉnh bài thủ công, chạy `node scripts/rebuild-blog-links.mjs` để cập nhật danh mục trước khi build.

