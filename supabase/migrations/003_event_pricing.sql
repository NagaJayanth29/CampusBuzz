-- Event pricing: free or paid with required amount
alter table public.events
  add column if not exists is_free boolean not null default true,
  add column if not exists price_amount numeric(10, 2) not null default 0
    check (price_amount >= 0);

comment on column public.events.is_free is 'When true, registration is free; when false, price_amount is required';
comment on column public.events.price_amount is 'Registration fee amount (INR). Use 0 when is_free is true';
