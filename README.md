# Matcha Shop

Trang bán các món nước pha chế (matcha, trà) và bộ công thức pha chế dạng số, có
đăng nhập thành viên và khu vực "Sản phẩm của tôi" cho nội dung đã mua.

- Frontend/backend: Next.js 16 (App Router) + Tailwind CSS
- Auth + Database: Supabase (free tier)
- Thanh toán: chuyển khoản ngân hàng qua mã VietQR, admin xác nhận thủ công

## 1. Tạo project Supabase (miễn phí)

1. Vào https://supabase.com, tạo project mới (free tier).
2. Vào **SQL Editor**, dán toàn bộ nội dung file [`supabase/schema.sql`](supabase/schema.sql) và chạy.
   File này tạo bảng `products`, `orders`, `order_items`, `profiles`, các policy bảo mật (RLS),
   và chèn sẵn 5 sản phẩm mẫu (matcha latte, hồng trà sữa, matcha đá xay, 2 bộ công thức).
3. Vào **Project Settings > API**, lấy `Project URL` và `anon public key`.

## 2. Cấu hình biến môi trường

Sao chép `.env.local.example` thành `.env.local` và điền:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

NEXT_PUBLIC_BANK_ID=970436          # mã BIN ngân hàng, tra tại vietqr.io/danh-sach-api
NEXT_PUBLIC_BANK_ACCOUNT_NO=...
NEXT_PUBLIC_BANK_ACCOUNT_NAME=...

NEXT_PUBLIC_SHOP_NAME=Matcha & Trà
```

## 3. Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

## 4. Cấp quyền admin cho tài khoản của bạn

1. Đăng ký một tài khoản trên web (nút Đăng nhập > Đăng ký).
2. Trong Supabase SQL Editor, chạy:

```sql
update profiles set is_admin = true where id = (select id from auth.users where email = 'ban@vidu.com');
```

3. Đăng nhập lại, bạn sẽ thấy mục **Quản lý đơn** trên header — nơi xác nhận
   thanh toán thủ công cho từng đơn hàng khi khách đã chuyển khoản.

## 5. Sửa danh sách sản phẩm thật

Chỉnh trực tiếp trong bảng `products` trên Supabase (Table Editor), hoặc sửa
phần `insert into products (...)` trong `supabase/schema.sql` trước khi chạy lần đầu.

- `type = 'drink'`: món nước, chỉ để đặt hàng/pickup, không cấp nội dung số.
- `type = 'digital'`: bộ công thức, sau khi đơn được admin xác nhận `paid`, sản
  phẩm sẽ tự động hiện trong "Sản phẩm của tôi" của khách. Điền `content_url`
  (link Google Drive/PDF...) để khách bấm "Mở nội dung".

## 6. Deploy miễn phí lên Vercel

1. Đẩy project lên GitHub.
2. Vào https://vercel.com, **New Project**, chọn repo này.
3. Khai báo các biến môi trường ở bước 2 trong phần **Environment Variables**.
4. Deploy — Vercel free tier là đủ dùng cho quy mô nhỏ.

## Luồng hoạt động

1. Khách chọn sản phẩm → thêm vào giỏ (`/cart`) → đặt hàng (`/checkout`, cần đăng nhập).
2. Hệ thống tạo đơn trạng thái `pending_payment`, chuyển đến `/orders/[code]` hiển thị mã VietQR.
3. Khách chuyển khoản với nội dung là mã đơn hàng.
4. Admin vào `/admin/orders`, thấy đơn chờ thanh toán, bấm **Xác nhận đã thanh toán**.
5. Đơn chuyển `paid`; nếu có sản phẩm `digital`, nó xuất hiện ngay trong `/dashboard` của khách.
