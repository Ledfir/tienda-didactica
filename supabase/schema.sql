-- ============================================================
-- ESQUEMA: Tienda de material didáctico (físico y descargable)
-- Ejecutar en el SQL Editor de Supabase, en orden, de arriba a abajo.
-- ============================================================

-- Extensión para generar UUIDs
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. PERFILES (extiende auth.users)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'cliente' check (role in ('cliente', 'admin')),
  created_at timestamptz not null default now()
);

-- Crea automáticamente un perfil "cliente" cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'cliente');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Función auxiliar para saber si el usuario autenticado es admin
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ------------------------------------------------------------
-- 2. TIPOS DE PRODUCTO (categorías: fichas, cuadernillos, láminas, etc.)
-- ------------------------------------------------------------
create table if not exists public.product_types (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  descripcion text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. PRODUCTOS
-- ------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  descripcion text,
  precio numeric(10,2) not null check (precio >= 0),
  tipo_entrega text not null check (tipo_entrega in ('fisico', 'descargable')),
  nivel_educativo text not null check (nivel_educativo in ('inicial', 'kinder', 'primaria', 'secundaria')),
  product_type_id uuid references public.product_types(id) on delete set null,
  stock integer, -- solo aplica a productos físicos
  imagen_url text,
  archivo_url text, -- ruta en storage privado, solo para 'descargable'
  activo boolean not null default true,
  destacado boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_nivel on public.products(nivel_educativo);
create index if not exists idx_products_tipo on public.products(product_type_id);
create index if not exists idx_products_activo on public.products(activo);

-- ------------------------------------------------------------
-- 4. PEDIDOS
-- ------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'pagado', 'enviado', 'entregado', 'cancelado')),
  total numeric(10,2) not null default 0,
  requiere_envio boolean not null default false,
  direccion_envio jsonb,
  nota text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  nombre_producto text not null, -- copia al momento de la compra
  cantidad integer not null check (cantidad > 0),
  precio_unitario numeric(10,2) not null,
  tipo_entrega text not null
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- trigger para mantener updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute procedure public.set_updated_at();

-- ------------------------------------------------------------
-- 5. MENSAJES DE CONTACTO
-- ------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text not null,
  mensaje text not null,
  leido boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "contacto: cualquiera puede escribir" on public.contact_messages
  for insert with check (true);

create policy "contacto: solo admin lee" on public.contact_messages
  for select using (public.is_admin());

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.product_types enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- PROFILES: cada quien ve/edita su propio perfil; admin ve todos
create policy "profiles: ver el propio" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "profiles: editar el propio" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

-- PRODUCT_TYPES: lectura pública, escritura solo admin
create policy "tipos: lectura publica" on public.product_types
  for select using (true);

create policy "tipos: solo admin escribe" on public.product_types
  for insert with check (public.is_admin());
create policy "tipos: solo admin actualiza" on public.product_types
  for update using (public.is_admin());
create policy "tipos: solo admin elimina" on public.product_types
  for delete using (public.is_admin());

-- PRODUCTS: lectura pública de productos activos; admin ve/edita todo
create policy "productos: lectura publica activos" on public.products
  for select using (activo = true or public.is_admin());

create policy "productos: solo admin inserta" on public.products
  for insert with check (public.is_admin());
create policy "productos: solo admin actualiza" on public.products
  for update using (public.is_admin());
create policy "productos: solo admin elimina" on public.products
  for delete using (public.is_admin());

-- ORDERS: el cliente ve y crea sus propios pedidos; admin ve/edita todos
create policy "pedidos: ver propios o admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "pedidos: crear propio" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "pedidos: admin actualiza" on public.orders
  for update using (public.is_admin());

-- ORDER_ITEMS: visibles si el pedido asociado es visible
create policy "items: ver si pedido es visible" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "items: crear si el pedido es propio" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- ============================================================
-- STORAGE (ejecutar también desde el SQL editor)
-- Crea dos buckets: "productos" (público, imágenes) y
-- "descargables" (privado, archivos PDF/ZIP de material didáctico)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('descargables', 'descargables', false)
on conflict (id) do nothing;

-- imágenes de producto: lectura pública, escritura solo admin
create policy "imagenes: lectura publica"
  on storage.objects for select
  using (bucket_id = 'productos');

create policy "imagenes: admin sube"
  on storage.objects for insert
  with check (bucket_id = 'productos' and public.is_admin());

create policy "imagenes: admin elimina"
  on storage.objects for delete
  using (bucket_id = 'productos' and public.is_admin());

-- archivos descargables: privados, solo admin sube/gestiona.
-- La descarga del cliente se hace generando una URL firmada desde
-- el backend/RPC una vez verificada la compra (ver README).
create policy "descargables: admin sube"
  on storage.objects for insert
  with check (bucket_id = 'descargables' and public.is_admin());

create policy "descargables: admin gestiona"
  on storage.objects for select
  using (bucket_id = 'descargables' and public.is_admin());

create policy "descargables: admin elimina"
  on storage.objects for delete
  using (bucket_id = 'descargables' and public.is_admin());

-- ============================================================
-- CREAR TU PRIMER ADMIN
-- 1. Regístrate normalmente desde la app (quedará como 'cliente').
-- 2. Luego ejecuta esto reemplazando el correo:
--
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
-- ============================================================
