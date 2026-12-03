-- NeuroZesTea private forum: run this once in Supabase > SQL Editor > New query > Run.
-- Members sign up, then wait as "pending" until an admin approves them.
-- hello@theorbitsuite.com is auto-approved as admin when that email signs up.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  approved boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.rooms (
  id serial primary key,
  name text not null,
  description text not null default '',
  sort int not null default 0
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  room_id int not null references public.rooms(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table public.hugs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  reply_id uuid references public.replies(id) on delete cascade,
  check ((post_id is not null)::int + (reply_id is not null)::int = 1)
);
create unique index hugs_one_per_post on public.hugs(user_id, post_id) where post_id is not null;
create unique index hugs_one_per_reply on public.hugs(user_id, reply_id) where reply_id is not null;
create index on public.posts(room_id, created_at desc);
create index on public.replies(post_id, created_at);

-- Helpers
create or replace function public.is_approved() returns boolean
language sql security definer stable set search_path = public as
$$ select coalesce((select approved from public.profiles where id = auth.uid()), false) $$;

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select coalesce((select is_admin and approved from public.profiles where id = auth.uid()), false) $$;

-- Create a pending profile at sign-up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, approved, is_admin)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)), 40),
    lower(new.email) = 'hello@theorbitsuite.com',
    lower(new.email) = 'hello@theorbitsuite.com'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Row level security: nothing is readable by anyone who isn't an approved member.
alter table public.profiles enable row level security;
alter table public.rooms    enable row level security;
alter table public.posts    enable row level security;
alter table public.replies  enable row level security;
alter table public.hugs     enable row level security;

create policy "see own, approved members, or all if admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin() or (public.is_approved() and approved));
create policy "admin approves" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());
create policy "admin removes" on public.profiles
  for delete using (public.is_admin());

create policy "members read rooms" on public.rooms for select using (public.is_approved());
create policy "admin manages rooms" on public.rooms for all using (public.is_admin()) with check (public.is_admin());

create policy "members read posts" on public.posts for select using (public.is_approved());
create policy "members write posts" on public.posts for insert with check (public.is_approved() and author_id = auth.uid());
create policy "delete own or admin posts" on public.posts for delete using (public.is_approved() and (author_id = auth.uid() or public.is_admin()));

create policy "members read replies" on public.replies for select using (public.is_approved());
create policy "members write replies" on public.replies for insert with check (public.is_approved() and author_id = auth.uid());
create policy "delete own or admin replies" on public.replies for delete using (public.is_approved() and (author_id = auth.uid() or public.is_admin()));

create policy "members read hugs" on public.hugs for select using (public.is_approved());
create policy "members give hugs" on public.hugs for insert with check (public.is_approved() and user_id = auth.uid());
create policy "take back own hug" on public.hugs for delete using (user_id = auth.uid());

-- Starter rooms
insert into public.rooms (name, description, sort) values
 ('Welcome & Introductions', 'Say hello and tell us who you’re raising or supporting.', 1),
 ('IEP & School Support', 'Meetings, accommodations, and what to bring.', 2),
 ('Wins & Hugs', 'Celebrate the big and small. Send a hug.', 3),
 ('Routines & Home', 'What works at home, from mornings to meltdowns.', 4),
 ('Ask the Tea', 'The questions you can’t ask anywhere else.', 5);

-- Welcome post is added from the forum once you're signed in as admin.
