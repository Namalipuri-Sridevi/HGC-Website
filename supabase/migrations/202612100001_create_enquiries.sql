-- HGC enquiry capture schema
create extension if not exists pgcrypto;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_name text,
  email text,
  phone text,
  city text,
  product_name text,
  product_ci_number text,
  enquiry_type text not null default 'general',
  quantity_requirement text,
  application text,
  message text,
  source_page text,
  status text not null default 'new'
    check (status in ('new','contacted','qualified','quoted','converted','closed')),
  marketing_opt_in boolean not null default false,
  marketing_opt_in_at timestamptz,
  marketing_opt_in_source text,
  created_at timestamptz not null default now(),
  constraint enquiries_marketing_opt_in_timestamp
    check (marketing_opt_in = false or marketing_opt_in_at is not null)
);

create index if not exists enquiries_created_at_idx
  on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx
  on public.enquiries (status);
create index if not exists enquiries_phone_idx
  on public.enquiries (phone);

alter table public.enquiries enable row level security;

-- RLS policies do not replace SQL table privileges. Allow only INSERT
-- from the public website; do not grant public read/update/delete access.
grant insert on table public.enquiries to anon, authenticated;

-- Public website visitors may submit a new enquiry only.
drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and (marketing_opt_in = false or marketing_opt_in_at is not null)
  );

-- No public SELECT, UPDATE or DELETE policies are created.
-- Read/manage enquiries only from a trusted backend or authenticated admin role.
