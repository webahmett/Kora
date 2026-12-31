-- Kora initial Supabase schema
-- Run once in Supabase Dashboard -> SQL Editor -> New query.
-- This creates the first secure backend layer for profiles, friendships and chat.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null default '',
  avatar_url text,
  visibility text not null default 'public' check (visibility in ('public','private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_uidx
  on public.profiles (lower(username));
create index if not exists profiles_display_name_idx
  on public.profiles (lower(display_name));

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friend_requests_not_self check (sender_id <> recipient_id)
);

create unique index if not exists friend_requests_pair_uidx
  on public.friend_requests (least(sender_id, recipient_id), greatest(sender_id, recipient_id));
create index if not exists friend_requests_recipient_status_idx
  on public.friend_requests (recipient_id, status);

-- Prevent either participant from rewriting the identity of a request.
create or replace function public.kora_protect_friend_request()
returns trigger
language plpgsql
set search_path = public
as $
begin
  if new.id <> old.id
     or new.sender_id <> old.sender_id
     or new.recipient_id <> old.recipient_id then
    raise exception 'Friend request participants cannot be changed';
  end if;
  if old.status <> 'pending' or new.status not in ('accepted','declined') then
    raise exception 'Invalid friend request status transition';
  end if;
  return new;
end;
$;

drop trigger if exists kora_protect_friend_request_trigger on public.friend_requests;
create trigger kora_protect_friend_request_trigger
  before update on public.friend_requests
  for each row execute procedure public.kora_protect_friend_request();

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  title text,
  kind text not null default 'direct' check (kind in ('direct','group')),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index if not exists conversation_members_user_idx
  on public.conversation_members (user_id, conversation_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_kora_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  chosen_username text;
begin
  chosen_username := lower(coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    'user_' || left(new.id::text, 8)
  ));

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    chosen_username,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), chosen_username)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_kora_auth_user_created on auth.users;
create trigger on_kora_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_kora_user();

-- Security-definer helpers avoid recursive RLS checks on membership tables.
create or replace function public.kora_is_conversation_member(target_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.conversation_members cm
    where cm.conversation_id = target_conversation
      and cm.user_id = auth.uid()
  );
$$;

create or replace function public.kora_are_friends(user_a uuid, user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.friend_requests fr
    where fr.status = 'accepted'
      and (
        (fr.sender_id = user_a and fr.recipient_id = user_b)
        or
        (fr.sender_id = user_b and fr.recipient_id = user_a)
      )
  );
$$;

grant execute on function public.kora_is_conversation_member(uuid) to authenticated;
grant execute on function public.kora_are_friends(uuid, uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;

-- Profiles: public profiles are discoverable by signed-in users; private profiles only by owner.
drop policy if exists "Kora profiles are visible by privacy" on public.profiles;
create policy "Kora profiles are visible by privacy"
  on public.profiles for select to authenticated
  using (id = auth.uid() or visibility = 'public');

drop policy if exists "Kora users create own profile" on public.profiles;
create policy "Kora users create own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "Kora users update own profile" on public.profiles;
create policy "Kora users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Friend requests: only sender/recipient can read; only sender can create.
drop policy if exists "Kora participants read friend requests" on public.friend_requests;
create policy "Kora participants read friend requests"
  on public.friend_requests for select to authenticated
  using (sender_id = auth.uid() or recipient_id = auth.uid());

drop policy if exists "Kora users send friend requests" on public.friend_requests;
create policy "Kora users send friend requests"
  on public.friend_requests for insert to authenticated
  with check (
    sender_id = auth.uid()
    and recipient_id <> auth.uid()
    and status = 'pending'
  );

drop policy if exists "Kora recipient responds to friend requests" on public.friend_requests;
create policy "Kora recipient responds to friend requests"
  on public.friend_requests for update to authenticated
  using (recipient_id = auth.uid() and status = 'pending')
  with check (recipient_id = auth.uid() and status in ('accepted','declined'));

-- Conversations are visible only to their members.
drop policy if exists "Kora members read conversations" on public.conversations;
create policy "Kora members read conversations"
  on public.conversations for select to authenticated
  using (public.kora_is_conversation_member(id));

drop policy if exists "Kora users create conversations" on public.conversations;
create policy "Kora users create conversations"
  on public.conversations for insert to authenticated
  with check (created_by = auth.uid());

drop policy if exists "Kora creator updates conversation" on public.conversations;
create policy "Kora creator updates conversation"
  on public.conversations for update to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

-- A creator can add themselves and accepted friends only.
drop policy if exists "Kora members read member list" on public.conversation_members;
create policy "Kora members read member list"
  on public.conversation_members for select to authenticated
  using (public.kora_is_conversation_member(conversation_id));

drop policy if exists "Kora creator adds members" on public.conversation_members;
create policy "Kora creator adds members"
  on public.conversation_members for insert to authenticated
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and c.created_by = auth.uid()
    )
    and (
      user_id = auth.uid()
      or public.kora_are_friends(auth.uid(), user_id)
    )
  );

drop policy if exists "Kora users leave conversations" on public.conversation_members;
create policy "Kora users leave conversations"
  on public.conversation_members for delete to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.created_by = auth.uid()
    )
  );

-- Messages are readable by members and insertable only as the signed-in sender.
drop policy if exists "Kora members read messages" on public.messages;
create policy "Kora members read messages"
  on public.messages for select to authenticated
  using (public.kora_is_conversation_member(conversation_id));

drop policy if exists "Kora members send messages" on public.messages;
create policy "Kora members send messages"
  on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.kora_is_conversation_member(conversation_id)
  );

drop policy if exists "Kora senders delete own messages" on public.messages;
create policy "Kora senders delete own messages"
  on public.messages for delete to authenticated
  using (sender_id = auth.uid());

-- Enable realtime delivery for messages (safe to run more than once).
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;
