create table if not exists public.easy_rent_state (
  key text primary key,
  value jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.easy_rent_state (key, value)
values
  ('reservations', '[]'::jsonb),
  ('change_requests', '[]'::jsonb)
on conflict (key) do nothing;
