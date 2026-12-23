-- Run this once in the Neon SQL editor to create all tables for My Personal Life Dashboard.

create table if not exists settings (
  id int primary key default 1,
  name text default 'Me',
  accent_color text default '#D96C94',
  theme text default 'light'
);
insert into settings (id) values (1) on conflict do nothing;

create table if not exists tasks (
  id serial primary key,
  title text not null,
  notes text,
  priority text default 'medium',
  due_date date,
  category text,
  is_done boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists diary_entries (
  id serial primary key,
  entry_date date unique not null,
  title text,
  content text,
  mood int,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists stories (
  id serial primary key,
  title text not null,
  cover_color text default '#D96C94',
  status text default 'draft',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists story_chapters (
  id serial primary key,
  story_id int references stories(id) on delete cascade,
  chapter_no int not null,
  title text,
  content text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists notes (
  id serial primary key,
  title text,
  content text,
  tags text[] default '{}',
  is_pinned boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists job_applications (
  id serial primary key,
  company text not null,
  role text not null,
  location text,
  job_url text,
  salary text,
  status text default 'applied',
  applied_date date default current_date,
  interview_at timestamptz,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists transactions (
  id serial primary key,
  title text not null,
  amount numeric(12, 2) not null,
  type text not null default 'expense', -- 'income' | 'expense'
  category text,
  tx_date date default current_date,
  notes text,
  created_at timestamptz default now()
);
