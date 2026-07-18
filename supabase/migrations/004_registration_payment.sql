-- Payment tracking for event registrations
alter table public.registrations
  add column if not exists payment_status text not null default 'not_required'
    check (payment_status in ('not_required', 'pending', 'paid', 'failed')),
  add column if not exists payment_amount numeric(10, 2) not null default 0
    check (payment_amount >= 0),
  add column if not exists payment_method text,
  add column if not exists paid_at timestamptz;

comment on column public.registrations.payment_status is 'not_required for free events; pending until paid for paid events';
comment on column public.registrations.payment_amount is 'Fee amount captured at registration time';
