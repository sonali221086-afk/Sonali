-- Run once in Supabase SQL Editor (adds the WhatsApp number setting)
create table if not exists settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
alter table settings enable row level security;
insert into settings (key, value) values ('whatsapp_number', '') on conflict (key) do nothing;
-- Then set your number: Table Editor > settings > whatsapp_number > value
-- Use country code, no + or spaces (example: 919876543210)
