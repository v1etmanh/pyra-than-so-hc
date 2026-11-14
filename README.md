# NUMELYRA Numerology

Ứng dụng Next.js cho Thần số học, Tarot và hình nền may mắn tuyển chọn, hỗ trợ giao diện tiếng Việt và tiếng Anh.

## Kiến trúc nội dung và AI

Luồng Numerology không dùng vector retrieval. Nội dung được lấy bằng khóa chính xác `indicatorKey + numberValue`:

1. Đọc record từ bảng Supabase `numerology_knowledge`.
2. Nếu Supabase lỗi hoặc không có record, đọc nội dung tương ứng trong `knowledge/*.md`.
3. Ghép knowledge với profile, nội dung card và câu hỏi trước khi gọi model cascade.

Các endpoint AI đang hoạt động:

- `/api/numerology/initial-analysis` *(chỉ dùng cho app di động, web không gọi)*
- `/api/numerology/analyze-birthchart` *(chỉ dùng cho app di động, web không gọi)*
- `/api/lucky-wallpaper/generate`

Trên web, rút Tarot (`/chat`), 24 chỉ số Thần số học (`/indicators`, qua `/api/numerology/lazy-indicator`) và ghép đôi Bát Tự (`/love-compatibility`) không còn gọi AI: chỉ trả về đúng nội dung có sẵn trong Supabase `numerology_knowledge` / `knowledge/*.md`, ý nghĩa lá bài tĩnh, hoặc kết quả từ engine Bát Tự xác định (`lib/bazi-love/engine.ts`).

Module dùng chung cho provider/model cascade nằm trong `lib/ai`. Các route Q&A legacy không còn được frontend sử dụng đã được loại bỏ.

## Cài đặt

Yêu cầu Node.js 20+ và pnpm.

```bash
pnpm install
pnpm dev
```

Ứng dụng mặc định chạy tại `http://localhost:3200/vi`; đổi locale sang `/en` để kiểm tra bản tiếng Anh.

Sao chép `.env.example` thành `.env.local` rồi điền Supabase, PayPal, payOS và ít nhất một provider AI. PayPal dùng subscription theo tháng cho khách quốc tế; payOS tạo VietQR một lần để cấp 30 ngày Pro. Quyền trả phí chỉ được cập nhật sau webhook đã xác thực. Có thể cấu hình nhiều model AI cho mỗi provider bằng danh sách phân tách bởi dấu phẩy.

Hình nền dùng AI để tạo tối đa hai lượt từ khóa tìm kiếm, mỗi lượt sáu query; ảnh cuối cùng vẫn là ảnh stock từ Pixabay/Pexels chứ không phải ảnh do AI vẽ. Cấu hình `PIXABAY_API_KEY` và, nếu đã xác nhận quyền sử dụng phù hợp, `PEXELS_API_KEY`; thứ tự mặc định là Pixabay rồi Pexels. Nếu model lỗi, hệ thống tự dùng bộ từ khóa quy tắc. `WALLPAPER_ASSET_SIGNING_SECRET` nên là một chuỗi ngẫu nhiên ổn định để các URL ảnh đã lưu tiếp tục hoạt động sau khi đổi API key.

Ba timeout của stream được tách riêng:

- `LLM_RESPONSE_HEADER_TIMEOUT_MS`: chờ HTTP response headers.
- `LLM_FIRST_CONTENT_TIMEOUT_MS`: chờ token nội dung đầu tiên; chunk reasoning không gia hạn deadline này.
- `LLM_STREAM_IDLE_TIMEOUT_MS`: chờ chunk kế tiếp sau khi đã có nội dung.

## Kiểm thử

```bash
pnpm test:unit
pnpm typecheck
pnpm lint
pnpm build
```

## Thanh toán Pro

- PayPal: tạo Product và Plan định kỳ 3,99 USD/tháng, sau đó cấu hình `PAYPAL_PRO_PLAN_ID`. Webhook production: `/api/billing/paypal/webhook`.
- payOS: tạo kênh thanh toán VietQR liên kết tài khoản nhận tiền, sau đó cấu hình client ID, API key và checksum key. Webhook production: `/api/billing/payos/webhook`.
- Chạy `supabase/migrations/20260911_paypal_payos_billing.sql` trước khi bật nút thanh toán. Migration này thay cấu trúc billing thử nghiệm cũ; dự án chưa có thuê bao trả phí thật.
- PayPal sandbox và payOS test phải được xác nhận end-to-end trước khi dùng credential live. Redirect về trang tài khoản chỉ hiển thị trạng thái; chỉ webhook hợp lệ mới cấp quyền Pro.

## Benchmark provider/model fallback

Mỗi khung giờ chạy một batch 10 mẫu/model. Chạy đủ ba batch để có 30 mẫu/model:

```bash
pnpm bench:llm -- --batch morning
pnpm bench:llm -- --batch afternoon
pnpm bench:llm -- --batch evening
pnpm bench:llm:report
```

Mỗi batch gồm 4 stream probe ngắn, 4 prompt Tarot/Numerology và 2 prompt structured JSON. Báo cáo xếp theo reliability, p95 TTFT, p50 TTFT rồi tổng thời gian; kết quả được ghi vào `.benchmarks/llm/`. File `.env.suggested` chỉ là đề xuất để review, không tự sửa production.

Xem trước candidate mà không gọi API:

```bash
pnpm bench:llm -- --batch dry-run --dry-run
```

Sau khi ứng dụng đang chạy, benchmark end-to-end 6 request Tarot và 4 request lazy indicator:

```bash
pnpm bench:llm:e2e -- --app-url http://localhost:3200
```

## Dọn vector schema trên Supabase

Chạy `supabase/preflight_vector_cleanup.sql` để ghi nhận row count, function definition và dependency trước khi sao lưu. Migration `supabase/migrations/20260911_remove_vector_rag.sql` chỉ được chạy sau khi code mới đã deploy, smoke test thành công và đã sao lưu schema/dữ liệu. Migration xóa RPC/bảng vector cũ, nhưng chỉ xóa extension `vector` khi không còn dependency khác. Bảng `numerology_knowledge` được giữ nguyên.

## Phạm vi kho tri thức

Các file `knowledge/*.md` là fallback nội dung có chủ đích và không bị xóa. Chúng không phải vector store. Những script Daily Decision còn lại là công cụ nội dung độc lập, không tham gia runtime Numerology hiện tại.

## Miễn trừ trách nhiệm

Nội dung Thần số học và Tarot mang tính tham khảo, chiêm nghiệm và giải trí. Không dùng kết quả của ứng dụng thay cho tư vấn y tế, pháp lý, tài chính hoặc quyết định chuyên môn.
