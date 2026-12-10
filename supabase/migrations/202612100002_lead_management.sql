-- HGC lead management extensions.
-- Run after 202612100001_create_enquiries.sql.

alter table public.enquiries
  add column if not exists marketing_email_opt_in boolean not null default false,
  add column if not exists marketing_email_opt_in_at timestamptz,
  add column if not exists consent_notice_version text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists referrer_url text,
  add column if not exists assigned_to text,
  add column if not exists last_contacted_at timestamptz,
  add column if not exists next_follow_up_at timestamptz,
  add column if not exists do_not_contact boolean not null default false;

alter table public.enquiries
  add constraint enquiries_email_opt_in_timestamp
  check (marketing_email_opt_in = false or marketing_email_opt_in_at is not null);

create index if not exists enquiries_email_opt_in_idx
  on public.enquiries (marketing_email_opt_in)
  where marketing_email_opt_in = true;

create index if not exists enquiries_whatsapp_opt_in_idx
  on public.enquiries (marketing_opt_in)
  where marketing_opt_in = true;

create index if not exists enquiries_follow_up_idx
  on public.enquiries (next_follow_up_at)
  where next_follow_up_at is not null;

-- Separate prospect list for researched B2B companies that have not yet
-- submitted an enquiry. Keep this distinct from customers and enquiries.
create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  industry text,
  city text,
  state text,
  country text not null default 'India',
  website_url text,
  business_email text,
  business_phone text,
  contact_person text,
  source_name text,
  source_url text,
  research_notes text,
  product_interest text,
  lead_status text not null default 'new'
    check (lead_status in ('new','researched','qualified','contacted','replied','converted','not_a_fit','do_not_contact')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists prospects_city_idx on public.prospects (city);
create index if not exists prospects_industry_idx on public.prospects (industry);
create index if not exists prospects_status_idx on public.prospects (lead_status);

alter table public.prospects enable row level security;

-- No anonymous access to prospect records. Manage them only through a trusted
-- server-side/admin workflow; never expose a service-role key in the browser.
