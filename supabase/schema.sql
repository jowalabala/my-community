-- ==========================================
-- My Community — Supabase Schema
-- Run this in the Supabase SQL editor
-- ==========================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- Enums
create type community_role as enum ('admin', 'moderator', 'member');
create type rsvp_status as enum ('going', 'maybe', 'not_going');
create type announcement_priority as enum ('low', 'normal', 'high', 'urgent');
create type join_mode as enum ('open', 'code_required', 'approval_required');
create type join_verification_type as enum ('none', 'written_note', 'photo_id', 'both');
create type join_request_status as enum ('pending', 'approved', 'denied');

-- ==========================================
-- PROFILES
-- ==========================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text unique not null,
  full_name   text not null,
  avatar_url  text,
  bio         text,
  push_token  text,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- COMMUNITIES
-- ==========================================
create table public.communities (
  id                  uuid primary key default uuid_generate_v4(),
  name                text not null,
  description         text,
  avatar_url          text,
  join_code           text unique,
  join_mode           join_mode not null default 'code_required',
  verification_type   join_verification_type not null default 'none',
  city                text,
  state               text,
  zip_code            text,
  created_by          uuid not null references public.profiles(id),
  created_at          timestamptz default now() not null,
  updated_at          timestamptz default now() not null
);

create or replace function public.generate_join_code()
returns trigger language plpgsql as $$
begin
  new.join_code := upper(substring(md5(random()::text || new.id::text) from 1 for 8));
  return new;
end;
$$;

create trigger set_join_code
  before insert on public.communities
  for each row
  when (new.join_code is null or new.join_code = '')
  execute procedure public.generate_join_code();

-- ==========================================
-- COMMUNITY MEMBERS
-- ==========================================
create table public.community_members (
  id             uuid primary key default uuid_generate_v4(),
  community_id   uuid not null references public.communities(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  role           community_role not null default 'member',
  joined_at      timestamptz default now() not null,
  unique (community_id, user_id)
);
create index idx_community_members_user on public.community_members(user_id);
create index idx_community_members_community on public.community_members(community_id);

-- ==========================================
-- JOIN REQUESTS
-- ==========================================
create table public.join_requests (
  id              uuid primary key default uuid_generate_v4(),
  community_id    uuid not null references public.communities(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  status          join_request_status not null default 'pending',
  note            text,
  id_image_url    text,
  reviewed_by     uuid references public.profiles(id),
  reviewed_at     timestamptz,
  denial_reason   text,
  created_at      timestamptz default now() not null,
  unique (community_id, user_id)
);

-- ==========================================
-- POSTS
-- ==========================================
create table public.posts (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references public.communities(id) on delete cascade,
  author_id     uuid not null references public.profiles(id) on delete cascade,
  content       text not null default '',
  image_urls    text[] default '{}',
  like_count    int default 0 not null,
  comment_count int default 0 not null,
  created_at    timestamptz default now() not null,
  updated_at    timestamptz default now() not null
);
create index idx_posts_community_created on public.posts(community_id, created_at desc);

-- ==========================================
-- POST LIKES
-- ==========================================
create table public.post_likes (
  id        uuid primary key default uuid_generate_v4(),
  post_id   uuid not null references public.posts(id) on delete cascade,
  user_id   uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now() not null,
  unique (post_id, user_id)
);

create or replace function public.update_post_like_count()
returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set like_count = greatest(0, like_count - 1) where id = old.post_id;
  end if;
  return null;
end;
$$;
create trigger post_like_count_trigger
  after insert or delete on public.post_likes
  for each row execute procedure public.update_post_like_count();

-- ==========================================
-- COMMENTS
-- ==========================================
create table public.comments (
  id         uuid primary key default uuid_generate_v4(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  author_id  uuid not null references public.profiles(id) on delete cascade,
  content    text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create index idx_comments_post on public.comments(post_id, created_at asc);

create or replace function public.update_post_comment_count()
returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set comment_count = greatest(0, comment_count - 1) where id = old.post_id;
  end if;
  return null;
end;
$$;
create trigger post_comment_count_trigger
  after insert or delete on public.comments
  for each row execute procedure public.update_post_comment_count();

-- ==========================================
-- EVENTS
-- ==========================================
create table public.events (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references public.communities(id) on delete cascade,
  created_by    uuid not null references public.profiles(id) on delete cascade,
  title         text not null,
  description   text,
  location      text,
  image_url     text,
  start_time    timestamptz not null,
  end_time      timestamptz,
  rsvp_count    int default 0 not null,
  is_cancelled  boolean default false not null,
  created_at    timestamptz default now() not null,
  updated_at    timestamptz default now() not null
);
create index idx_events_community_start on public.events(community_id, start_time asc);

-- ==========================================
-- EVENT RSVPs
-- ==========================================
create table public.event_rsvps (
  id           uuid primary key default uuid_generate_v4(),
  event_id     uuid not null references public.events(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  status       rsvp_status not null default 'going',
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null,
  unique (event_id, user_id)
);

create or replace function public.update_event_rsvp_count()
returns trigger language plpgsql as $$
begin
  if TG_OP = 'INSERT' and new.status = 'going' then
    update public.events set rsvp_count = rsvp_count + 1 where id = new.event_id;
  elsif TG_OP = 'DELETE' and old.status = 'going' then
    update public.events set rsvp_count = greatest(0, rsvp_count - 1) where id = old.event_id;
  elsif TG_OP = 'UPDATE' then
    if old.status != 'going' and new.status = 'going' then
      update public.events set rsvp_count = rsvp_count + 1 where id = new.event_id;
    elsif old.status = 'going' and new.status != 'going' then
      update public.events set rsvp_count = greatest(0, rsvp_count - 1) where id = new.event_id;
    end if;
  end if;
  return null;
end;
$$;
create trigger event_rsvp_count_trigger
  after insert or update or delete on public.event_rsvps
  for each row execute procedure public.update_event_rsvp_count();

-- ==========================================
-- ANNOUNCEMENTS
-- ==========================================
create table public.announcements (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references public.communities(id) on delete cascade,
  created_by    uuid not null references public.profiles(id) on delete cascade,
  title         text not null,
  content       text not null,
  priority      announcement_priority not null default 'normal',
  is_pinned     boolean default false not null,
  expires_at    timestamptz,
  image_url     text,
  created_at    timestamptz default now() not null,
  updated_at    timestamptz default now() not null
);
create index idx_announcements_community on public.announcements(community_id, is_pinned desc, created_at desc);

-- ==========================================
-- CHANNELS
-- ==========================================
create table public.channels (
  id             uuid primary key default uuid_generate_v4(),
  community_id   uuid not null references public.communities(id) on delete cascade,
  name           text not null,
  description    text,
  is_default     boolean default false not null,
  created_by     uuid not null references public.profiles(id),
  created_at     timestamptz default now() not null,
  unique (community_id, name)
);

create or replace function public.create_default_channels()
returns trigger language plpgsql security definer as $$
begin
  insert into public.channels (community_id, name, description, is_default, created_by) values
    (new.id, 'general',       'General community chat',     true, new.created_by),
    (new.id, 'events',        'Discuss upcoming events',    true, new.created_by),
    (new.id, 'lost-and-found','Lost & found items',         true, new.created_by),
    (new.id, 'marketplace',   'Buy, sell, trade locally',   true, new.created_by);
  return new;
end;
$$;

create trigger on_community_created
  after insert on public.communities
  for each row execute procedure public.create_default_channels();

-- ==========================================
-- MESSAGES
-- ==========================================
create table public.messages (
  id           uuid primary key default uuid_generate_v4(),
  channel_id   uuid not null references public.channels(id) on delete cascade,
  author_id    uuid not null references public.profiles(id) on delete cascade,
  content      text,
  image_url    text,
  reply_to_id  uuid references public.messages(id) on delete set null,
  is_deleted   boolean default false not null,
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null,
  constraint content_or_image check (content is not null or image_url is not null or is_deleted = true)
);
create index idx_messages_channel_created on public.messages(channel_id, created_at asc);

-- ==========================================
-- AI CONVERSATIONS
-- ==========================================
create table public.ai_conversations (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references public.communities(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  messages      jsonb not null default '[]'::jsonb,
  created_at    timestamptz default now() not null,
  updated_at    timestamptz default now() not null,
  unique (community_id, user_id)
);

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================
alter table public.profiles          enable row level security;
alter table public.communities       enable row level security;
alter table public.community_members enable row level security;
alter table public.join_requests     enable row level security;
alter table public.posts             enable row level security;
alter table public.post_likes        enable row level security;
alter table public.comments          enable row level security;
alter table public.events            enable row level security;
alter table public.event_rsvps       enable row level security;
alter table public.announcements     enable row level security;
alter table public.channels          enable row level security;
alter table public.messages          enable row level security;
alter table public.ai_conversations  enable row level security;

-- Helper functions
create or replace function public.is_community_member(comm_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.community_members
    where community_id = comm_id and user_id = auth.uid()
  )
$$;

create or replace function public.is_community_admin(comm_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.community_members
    where community_id = comm_id and user_id = auth.uid()
    and role in ('admin', 'moderator')
  )
$$;

-- PROFILES
create policy "profiles: read own or community peer" on public.profiles
  for select using (
    auth.uid() = id or
    exists (
      select 1 from public.community_members cm1
      join public.community_members cm2 on cm1.community_id = cm2.community_id
      where cm1.user_id = auth.uid() and cm2.user_id = id
    )
  );
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);

-- COMMUNITIES
create policy "communities: create" on public.communities
  for insert with check (auth.uid() = created_by);
create policy "communities: read if member" on public.communities
  for select using (public.is_community_member(id));
create policy "communities: update if admin" on public.communities
  for update using (public.is_community_admin(id));

-- COMMUNITY MEMBERS
create policy "members: read" on public.community_members
  for select using (auth.uid() = user_id or public.is_community_member(community_id));
create policy "members: join" on public.community_members
  for insert with check (auth.uid() = user_id);
create policy "members: leave" on public.community_members
  for delete using (auth.uid() = user_id);
create policy "members: admin update" on public.community_members
  for update using (public.is_community_admin(community_id));

-- JOIN REQUESTS
create policy "join_requests: insert own" on public.join_requests
  for insert with check (auth.uid() = user_id);
create policy "join_requests: read own or admin" on public.join_requests
  for select using (auth.uid() = user_id or public.is_community_admin(community_id));
create policy "join_requests: admin update" on public.join_requests
  for update using (public.is_community_admin(community_id));

-- POSTS
create policy "posts: read if member" on public.posts
  for select using (public.is_community_member(community_id));
create policy "posts: create if member" on public.posts
  for insert with check (auth.uid() = author_id and public.is_community_member(community_id));
create policy "posts: update own" on public.posts
  for update using (auth.uid() = author_id);
create policy "posts: delete own or admin" on public.posts
  for delete using (auth.uid() = author_id or public.is_community_admin(community_id));

-- POST LIKES
create policy "post_likes: read if member" on public.post_likes
  for select using (exists (select 1 from public.posts p where p.id = post_id and public.is_community_member(p.community_id)));
create policy "post_likes: insert own" on public.post_likes
  for insert with check (auth.uid() = user_id);
create policy "post_likes: delete own" on public.post_likes
  for delete using (auth.uid() = user_id);

-- COMMENTS
create policy "comments: read if member" on public.comments
  for select using (exists (select 1 from public.posts p where p.id = post_id and public.is_community_member(p.community_id)));
create policy "comments: create if member" on public.comments
  for insert with check (auth.uid() = author_id and exists (select 1 from public.posts p where p.id = post_id and public.is_community_member(p.community_id)));
create policy "comments: delete own" on public.comments
  for delete using (auth.uid() = author_id);

-- EVENTS
create policy "events: read if member" on public.events
  for select using (public.is_community_member(community_id));
create policy "events: create if member" on public.events
  for insert with check (auth.uid() = created_by and public.is_community_member(community_id));
create policy "events: update own or admin" on public.events
  for update using (auth.uid() = created_by or public.is_community_admin(community_id));

-- EVENT RSVPs
create policy "rsvps: read if member" on public.event_rsvps
  for select using (exists (select 1 from public.events e where e.id = event_id and public.is_community_member(e.community_id)));
create policy "rsvps: manage own" on public.event_rsvps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ANNOUNCEMENTS
create policy "announcements: read if member" on public.announcements
  for select using (public.is_community_member(community_id));
create policy "announcements: create if admin" on public.announcements
  for insert with check (auth.uid() = created_by and public.is_community_admin(community_id));
create policy "announcements: update if admin" on public.announcements
  for update using (public.is_community_admin(community_id));
create policy "announcements: delete if admin" on public.announcements
  for delete using (public.is_community_admin(community_id));

-- CHANNELS
create policy "channels: read if member" on public.channels
  for select using (public.is_community_member(community_id));
create policy "channels: create if admin" on public.channels
  for insert with check (auth.uid() = created_by and public.is_community_admin(community_id));

-- MESSAGES
create policy "messages: read if member" on public.messages
  for select using (exists (select 1 from public.channels ch where ch.id = channel_id and public.is_community_member(ch.community_id)));
create policy "messages: create if member" on public.messages
  for insert with check (auth.uid() = author_id and exists (select 1 from public.channels ch where ch.id = channel_id and public.is_community_member(ch.community_id)));
create policy "messages: soft delete own" on public.messages
  for update using (auth.uid() = author_id);

-- AI CONVERSATIONS
create policy "ai_conversations: manage own" on public.ai_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ==========================================
-- STORAGE BUCKETS (run in Supabase Dashboard > Storage, or via SQL)
-- ==========================================
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
-- insert into storage.buckets (id, name, public) values ('community-assets', 'community-assets', true);
-- insert into storage.buckets (id, name, public) values ('post-images', 'post-images', true);
-- insert into storage.buckets (id, name, public) values ('event-images', 'event-images', true);
-- insert into storage.buckets (id, name, public) values ('announcement-images', 'announcement-images', true);
-- insert into storage.buckets (id, name, public) values ('chat-images', 'chat-images', false);
-- insert into storage.buckets (id, name, public) values ('id-verification', 'id-verification', false);
