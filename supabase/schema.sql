-- Chạy toàn bộ file này trong Supabase Dashboard > SQL Editor (1 lần duy nhất khi khởi tạo project).

create extension if not exists "pgcrypto";

-- ─── Bảng sản phẩm ──────────────────────────────────────────────
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price numeric(12, 0) not null check (price >= 0),
  image_url text,
  type text not null check (type in ('drink', 'digital')),
  content_url text, -- link tải/nội dung, chỉ dùng cho sản phẩm loại 'digital'
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table products enable row level security;

create policy "Ai cũng xem được sản phẩm đang bán"
  on products for select
  using (is_active = true);

-- ─── Hồ sơ người dùng (mở rộng từ auth.users) ──────────────────
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Người dùng xem được hồ sơ của chính mình"
  on profiles for select
  using (auth.uid() = id);

create policy "Người dùng sửa được hồ sơ của chính mình"
  on profiles for update
  using (auth.uid() = id);

-- Tự động tạo profile khi có user đăng ký mới
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: kiểm tra user hiện tại có phải admin không (dùng trong policy)
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create policy "Admin xem được mọi hồ sơ"
  on profiles for select
  using (public.is_admin());

-- ─── Đơn hàng ────────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'cancelled')),
  total_amount numeric(12, 0) not null check (total_amount >= 0),
  customer_name text not null,
  customer_phone text not null,
  note text,
  created_at timestamptz not null default now()
);

alter table orders enable row level security;

create policy "Người dùng xem được đơn của chính mình"
  on orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Người dùng tạo đơn cho chính mình"
  on orders for insert
  with check (auth.uid() = user_id);

create policy "Chỉ admin được cập nhật đơn (xác nhận thanh toán)"
  on orders for update
  using (public.is_admin());

-- ─── Chi tiết đơn hàng ───────────────────────────────────────────
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  product_id uuid not null references products (id),
  quantity int not null check (quantity > 0),
  unit_price numeric(12, 0) not null check (unit_price >= 0)
);

alter table order_items enable row level security;

create policy "Xem được order_items của đơn mình sở hữu"
  on order_items for select
  using (
    public.is_admin()
    or exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
  );

create policy "Tạo order_items cho đơn của chính mình"
  on order_items for insert
  with check (
    exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
  );

-- ─── Dữ liệu mẫu (xoá hoặc sửa lại theo sản phẩm thật của bạn) ──
insert into products (slug, name, description, price, image_url, type, content_url, sort_order) values
  ('matcha-latte', 'Matcha Latte', 'Matcha Uji nguyên chất đánh cùng sữa tươi', 45000, null, 'drink', null, 1),
  ('hong-tra-sua', 'Hồng Trà Sữa', 'Hồng trà đậm vị pha cùng sữa tươi thanh trùng', 40000, null, 'drink', null, 2),
  ('matcha-da-xay', 'Matcha Đá Xay', 'Matcha xay đá kem béo, topping tuỳ chọn', 50000, null, 'drink', null, 3),
  ('bo-cong-thuc-matcha', 'Bộ Công Thức Pha Chế Matcha', 'Trọn bộ 15 công thức pha chế matcha chuẩn quán, kèm tỷ lệ định lượng chi tiết', 199000, null, 'digital', null, 4),
  ('bo-cong-thuc-tra', 'Bộ Công Thức Pha Chế Trà', 'Trọn bộ 20 công thức trà sữa, trà trái cây phổ biến nhất hiện nay', 199000, null, 'digital', null, 5)
on conflict (slug) do nothing;

-- Để cấp quyền admin cho tài khoản của bạn, chạy (sau khi đã đăng ký tài khoản đó trên web):
-- update profiles set is_admin = true where id = (select id from auth.users where email = 'ban@vidu.com');
