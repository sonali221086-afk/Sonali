-- Run this in Supabase: SQL Editor > New query > Run

create table if not exists products (
  id bigint generated always as identity primary key,
  name text not null,
  origin text not null,
  description text not null,
  price numeric(8,2) not null check (price >= 0),
  type text not null check (type in ('filter', 'espresso')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Lock both tables. The API uses the service role key, which bypasses RLS,
-- so the public (anon) key can read or write nothing.
alter table products enable row level security;
alter table messages enable row level security;

insert into products (name, origin, description, price, type) values
  ('Kiambu', 'Kenya', 'Blackcurrant, brown sugar, crisp finish.', 14, 'filter'),
  ('Huila', 'Colombia', 'Red apple, caramel, round body.', 12, 'filter'),
  ('Sidama', 'Ethiopia', 'Peach, jasmine, tea-like.', 15, 'filter'),
  ('House Blend', 'Brazil + Guatemala', 'Dark chocolate, hazelnut. Built for milk.', 11, 'espresso'),
  ('Night Shift', 'Sumatra', 'Cedar, cocoa, heavy and sweet.', 13, 'espresso'),
  ('Cortado Lot', 'Honduras', 'Toffee, orange peel, balanced.', 12, 'espresso');
