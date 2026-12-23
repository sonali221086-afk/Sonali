-- Run once in Supabase SQL Editor (safe to run again)

-- Key/value table used for all editable site content
create table if not exists settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
alter table settings enable row level security;

-- Public bucket for the logo (only the API, using the service role key, can upload)
insert into storage.buckets (id, name, public) values ('site', 'site', true)
on conflict (id) do nothing;
