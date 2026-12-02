-- GT Smart Solutions: initial database schema
create extension if not exists pgcrypto;
create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled');

create table public.categories (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 created_at timestamptz not null default now()
);
create table public.suppliers (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 contact_name text,
 email text,
 phone text,
 address text,
 notes text,
 created_at timestamptz not null default now()
);
create table public.products (
 id uuid primary key default gen_random_uuid(),
 category_id uuid references public.categories(id) on delete set null,
 supplier_id uuid references public.suppliers(id) on delete set null,
 sku text unique,
 name text not null,
 slug text not null unique,
 description text,
 image_url text,
 purchase_price numeric(12,3) not null default 0 check(purchase_price>=0),
 sale_price numeric(12,3) not null default 0 check(sale_price>=0),
 stock_quantity integer not null default 0 check(stock_quantity>=0),
 low_stock_threshold integer not null default 3 check(low_stock_threshold>=0),
 is_published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.customers (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 email text,
 phone text not null,
 address text,
 created_at timestamptz not null default now()
);
create table public.orders (
 id uuid primary key default gen_random_uuid(),
 order_number bigint generated always as identity unique,
 customer_id uuid references public.customers(id) on delete set null,
 status public.order_status not null default 'pending',
 total_amount numeric(12,3) not null default 0 check(total_amount>=0),
 customer_note text,
 created_at timestamptz not null default now()
);
create table public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null,
 product_name text not null,
 quantity integer not null check(quantity>0),
 unit_price numeric(12,3) not null check(unit_price>=0)
);
create table public.stock_movements (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 quantity_change integer not null,
 reason text not null,
 reference text,
 created_at timestamptz not null default now()
);
create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 product_id uuid references public.products(id) on delete cascade,
 type text not null check(type in ('out_of_stock','low_stock','new_order')),
 message text not null,
 is_read boolean not null default false,
 created_at timestamptz not null default now()
);

-- Row Level Security is enabled. Configure admin policies and a secure
-- server-side order RPC before enabling writes or deploying publicly.
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.notifications enable row level security;

create policy "Public can read categories" on public.categories for select using (true);
create policy "Public can read published products" on public.products for select using (is_published = true);
