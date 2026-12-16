-- نور الإسلام — قاعدة الحسابات والمزامنة ولوحة الإدارة والإحصاءات (v80)
-- نفّذ هذا الملف كاملًا من Supabase → SQL Editor → New query → Run.
-- آمن للتشغيل أكثر من مرة، ويوسّع المخطط السابق دون حذف بيانات progress.
--
-- ما ينشئه:
--   1) public.profiles  : الاسم والصورة والإعدادات العامة لكل مستخدم.
--   2) public.progress  : كتلة التقدم والمزامنة (الجدول السابق نفسه).
--   3) public.challenges + public.challenge_members + public.notifications
--      بنية جاهزة للمراحل القادمة، بلا واجهات بعد.
--   4) حاوية التخزين avatars لصور الملف الشخصي.
--   5) دالة delete_own_account() لحذف حساب المستخدم نهائيًا من الخادم.
--   6) public.user_roles : أدوار owner / admin / editor مُتحقَّق منها على الخادم.
--   7) public.admin_audit_log : سجل العمليات الإدارية المهمة بلا عناوين IP.
--   8) دوال الإدارة admin_* : كل عملية إدارية تتحقق من الدور داخل القاعدة.
--   9) public.analytics_daily + log_page_view + admin_analytics_overview
--      إحصاءات زيارات مجمّعة بلا عناوين IP أو بيانات شخصية.
--  10) admin_bootstrap_owner + admin_grant_owner : تعيين المالك الأول ورفع مالك
--      إضافي من خادم آمن فقط، وليس من الواجهة العامة.
--
-- الأمان: كل صف مستخدم مرتبط بـ auth.uid()، ولا يستطيع أي مستخدم قراءة صف غيره.
-- لوحة الإدارة لا تعتمد على كلمة مرور داخل المتصفح: جلسة Supabase + دور في
-- public.user_roles + RLS ودوال SECURITY DEFINER. لا تضع مفتاح service_role
-- في الموقع أو المستودع ولا في أي ملف JavaScript مطلقًا.

-- ============================================================
-- 1) الملفات الشخصية
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  locale text not null default 'ar',
  bio text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- لا يمنح المستخدم حذف ملفه مباشرة؛ يُحذف تلقائيًا مع حساب المصادقة.
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
grant insert (id, display_name, avatar_url, locale, bio, preferences) on public.profiles to authenticated;
grant update (display_name, avatar_url, locale, bio, preferences) on public.profiles to authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.touch_updated_at() from public, anon, authenticated;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- إنشاء ملف شخصي تلقائيًا عند التسجيل (بريد أو Google أو Facebook).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'display_name', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    nullif(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- تعبئة الملفات الشخصية للحسابات الموجودة قبل تنفيذ هذا الملف.
insert into public.profiles (id, display_name, avatar_url)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data->>'display_name', ''),
    nullif(u.raw_user_meta_data->>'full_name', ''),
    nullif(u.raw_user_meta_data->>'name', ''),
    split_part(coalesce(u.email, ''), '@', 1)
  ),
  nullif(u.raw_user_meta_data->>'avatar_url', '')
from auth.users u
on conflict (id) do nothing;

-- ============================================================
-- 2) كتلة التقدم والمزامنة (متوافقة مع النسخة السابقة)
-- ============================================================

create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_delete_own" on public.progress
  for delete using (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;

-- ============================================================
-- 3) بنية مستقبلية: التحديات والإشعارات
--    لا توجد واجهة بعد، لكن الجداول والسياسات جاهزة للإضافة.
-- ============================================================

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  kind text not null default 'quran',
  target integer,
  starts_on date not null default current_date,
  ends_on date,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  progress integer not null default 0,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  kind text not null default 'info',
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "challenges_read_active" on public.challenges;
create policy "challenges_read_active" on public.challenges
  for select to authenticated using (is_active = true);

drop policy if exists "challenge_members_read_own" on public.challenge_members;
create policy "challenge_members_read_own" on public.challenge_members
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "challenge_members_insert_own" on public.challenge_members;
create policy "challenge_members_insert_own" on public.challenge_members
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "challenge_members_update_own" on public.challenge_members;
create policy "challenge_members_update_own" on public.challenge_members
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own" on public.notifications
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select on public.challenges to authenticated;
grant select, insert, update on public.challenge_members to authenticated;
grant select, update on public.notifications to authenticated;

-- ============================================================
-- 4) صور الملف الشخصي
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- 5) حذف الحساب نهائيًا من الخادم
-- ============================================================

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  delete from storage.objects
  where bucket_id = 'avatars'
    and (storage.foldername(name))[1] = uid::text;

  delete from public.progress where user_id = uid;
  delete from public.profiles where id = uid;

  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

-- ============================================================
-- 6) أدوار الإدارة وسجل العمليات (v78)
-- ============================================================

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'editor')),
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_roles_role_idx on public.user_roles (role);

create table if not exists public.admin_audit_log (
  id bigint generated by default as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_created_idx
  on public.admin_audit_log (created_at desc);

create index if not exists admin_audit_actor_idx
  on public.admin_audit_log (actor_id, created_at desc);

drop trigger if exists user_roles_touch_updated_at on public.user_roles;
create trigger user_roles_touch_updated_at
  before update on public.user_roles
  for each row execute function public.touch_updated_at();

-- الدور الحالي يُقرأ داخل القاعدة من الجلسة، لا من localStorage أو مدخلات المتصفح.
create or replace function public.my_admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select ur.role
  from public.user_roles ur
  where ur.user_id = auth.uid()
  limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.my_admin_role() in ('owner', 'admin'), false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.my_admin_role() in ('owner', 'admin', 'editor'), false);
$$;

alter table public.user_roles enable row level security;
alter table public.admin_audit_log enable row level security;

drop policy if exists "user_roles_select_self_or_admin" on public.user_roles;
create policy "user_roles_select_self_or_admin" on public.user_roles
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admin_audit_select_admin" on public.admin_audit_log;
create policy "admin_audit_select_admin" on public.admin_audit_log
  for select to authenticated
  using (public.is_admin());

-- لا كتابة مباشرة على الأدوار أو السجل من المتصفح؛ الكتابة عبر دوال admin_* فقط.
revoke all on public.user_roles from anon, authenticated;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.user_roles to authenticated;
grant select on public.admin_audit_log to authenticated;

revoke all on function public.my_admin_role() from public, anon;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_staff() from public, anon;
grant execute on function public.my_admin_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;

-- إحصاءات مجمّعة فقط (بلا أسماء أو بريد أو بيانات تقدم شخصية).
create or replace function public.admin_stats()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_staff() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'accounts', (select count(*) from auth.users),
    'accounts_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'profiles', (select count(*) from public.profiles),
    'progress_rows', (select count(*) from public.progress),
    'staff', (select count(*) from public.user_roles),
    'owners', (select count(*) from public.user_roles where role = 'owner'),
    'audit_events', (select count(*) from public.admin_audit_log)
  );
end;
$$;

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- قائمة طاقم الإدارة: owner وadmin فقط.
create or replace function public.admin_list_staff()
returns table (
  user_id uuid,
  email text,
  role text,
  created_at timestamptz,
  granted_by uuid
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
    select ur.user_id, u.email::text, ur.role, ur.created_at, ur.granted_by
    from public.user_roles ur
    join auth.users u on u.id = ur.user_id
    order by
      case ur.role when 'owner' then 0 when 'admin' then 1 else 2 end,
      ur.created_at;
end;
$$;

revoke all on function public.admin_list_staff() from public, anon;
grant execute on function public.admin_list_staff() to authenticated;

-- سجل العمليات الإدارية: owner وadmin فقط، وبلا عناوين IP.
create or replace function public.admin_list_audit(p_limit integer default 50)
returns table (
  id bigint,
  actor_id uuid,
  actor_email text,
  action text,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
    select
      a.id,
      a.actor_id,
      u.email::text,
      a.action,
      a.target_type,
      a.target_id,
      a.details,
      a.created_at
    from public.admin_audit_log a
    left join auth.users u on u.id = a.actor_id
    order by a.created_at desc
    limit greatest(1, least(coalesce(p_limit, 50), 200));
end;
$$;

revoke all on function public.admin_list_audit(integer) from public, anon;
grant execute on function public.admin_list_audit(integer) to authenticated;

-- منح/تعديل دور admin أو editor بالبريد. owner فقط، مع منع إزالة آخر مالك.
-- owner ممنوع من هذه الدالة: رفع owner لا يتم من الواجهة العامة إطلاقًا.
create or replace function public.admin_set_role(p_email text, p_role text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_id uuid;
  target_email text;
  old_role text;
  owners_count integer;
  new_role text := lower(trim(coalesce(p_role, '')));
  wanted_email text := lower(trim(coalesce(p_email, '')));
begin
  if public.my_admin_role() <> 'owner' then
    raise exception 'owner_only' using errcode = '42501';
  end if;

  if new_role not in ('admin', 'editor') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;

  if wanted_email = '' then
    raise exception 'email_required' using errcode = '22023';
  end if;

  select u.id, u.email::text into target_id, target_email
  from auth.users u
  where lower(u.email) = wanted_email
  limit 1;

  if target_id is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  select ur.role into old_role
  from public.user_roles ur
  where ur.user_id = target_id
  for update;

  select count(*) into owners_count
  from public.user_roles
  where role = 'owner';

  if old_role = 'owner' and new_role <> 'owner' and owners_count <= 1 then
    raise exception 'last_owner' using errcode = 'P0001';
  end if;

  insert into public.user_roles (user_id, role, granted_by)
  values (target_id, new_role, auth.uid())
  on conflict (user_id) do update
  set role = excluded.role,
      granted_by = excluded.granted_by,
      updated_at = now();

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'role_changed',
    'user',
    target_id::text,
    jsonb_build_object('email', target_email, 'from', old_role, 'to', new_role)
  );

  return jsonb_build_object('ok', true, 'email', target_email, 'from', old_role, 'to', new_role);
end;
$$;

revoke all on function public.admin_set_role(text, text) from public, anon;
grant execute on function public.admin_set_role(text, text) to authenticated;

-- إزالة دور. owner فقط، مع منع إزالة آخر مالك.
create or replace function public.admin_remove_role(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_email text;
  old_role text;
  owners_count integer;
begin
  if public.my_admin_role() <> 'owner' then
    raise exception 'owner_only' using errcode = '42501';
  end if;

  if p_user_id is null then
    raise exception 'user_required' using errcode = '22023';
  end if;

  select ur.role into old_role
  from public.user_roles ur
  where ur.user_id = p_user_id
  for update;

  if old_role is null then
    return jsonb_build_object('ok', true, 'removed', false);
  end if;

  select count(*) into owners_count
  from public.user_roles
  where role = 'owner';

  if old_role = 'owner' and owners_count <= 1 then
    raise exception 'last_owner' using errcode = 'P0001';
  end if;

  select u.email::text into target_email from auth.users u where u.id = p_user_id;

  delete from public.user_roles where user_id = p_user_id;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'role_revoked',
    'user',
    p_user_id::text,
    jsonb_build_object('email', target_email, 'from', old_role)
  );

  return jsonb_build_object('ok', true, 'removed', true);
end;
$$;

revoke all on function public.admin_remove_role(uuid) from public, anon;
grant execute on function public.admin_remove_role(uuid) to authenticated;

-- تسجيل دخول إداري ناجح (مرة واحدة لكل جلسة متصفح من الواجهة).
create or replace function public.admin_log_login()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_staff() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'admin_login', 'session', auth.uid()::text, '{}'::jsonb);
end;
$$;

revoke all on function public.admin_log_login() from public, anon;
grant execute on function public.admin_log_login() to authenticated;

-- ============================================================
-- 9) إحصاءات الزيارات المجمّعة (v80)
-- ============================================================

create table if not exists public.analytics_daily (
  day date not null,
  page text not null,
  device text not null default 'unknown',
  browser text not null default 'other',
  country text not null default 'XX',
  views bigint not null default 0 check (views >= 0),
  updated_at timestamptz not null default now(),
  primary key (day, page, device, browser, country)
);

create index if not exists analytics_daily_day_idx
  on public.analytics_daily (day desc);

create index if not exists analytics_daily_page_idx
  on public.analytics_daily (page, day desc);

alter table public.analytics_daily enable row level security;
revoke all on public.analytics_daily from anon, authenticated;

create or replace function public.log_page_view(
  p_page text,
  p_device text default 'unknown',
  p_browser text default 'other',
  p_country text default 'XX'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_page text := lower(trim(coalesce(p_page, '')));
  v_device text := lower(trim(coalesce(p_device, 'unknown')));
  v_browser text := lower(trim(coalesce(p_browser, 'other')));
  v_country text := upper(trim(coalesce(p_country, 'XX')));
  v_day date := (now() at time zone 'Africa/Cairo')::date;
begin
  if v_page not in (
    'home', 'radio', 'quran', 'prayer', 'azkar', 'ruqyah', 'tasbih',
    'wird', 'quiz', 'zakat', 'ramadan', 'more', 'account', 'admin', 'download'
  ) then
    raise exception 'invalid_page' using errcode = '22023';
  end if;

  if v_device not in ('mobile', 'desktop', 'tablet', 'unknown') then
    v_device := 'unknown';
  end if;

  if v_browser not in ('chrome', 'safari', 'firefox', 'edge', 'opera', 'samsung', 'other') then
    v_browser := 'other';
  end if;

  if v_country !~ '^[A-Z]{2}$' then
    v_country := 'XX';
  end if;

  insert into public.analytics_daily (day, page, device, browser, country, views)
  values (v_day, v_page, v_device, v_browser, v_country, 1)
  on conflict (day, page, device, browser, country) do update
  set views = public.analytics_daily.views + 1,
      updated_at = now();
end;
$$;

revoke all on function public.log_page_view(text, text, text, text) from public;
grant execute on function public.log_page_view(text, text, text, text) to anon, authenticated;

create or replace function public.admin_analytics_overview(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_today date := (now() at time zone 'Africa/Cairo')::date;
  v_from date := (now() at time zone 'Africa/Cairo')::date - (greatest(1, least(coalesce(p_days, 30), 365)) - 1);
begin
  if not public.is_staff() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'days', v_days,
    'total', coalesce((select sum(views) from public.analytics_daily), 0)::bigint,
    'today', coalesce((select sum(views) from public.analytics_daily where day = v_today), 0)::bigint,
    'week', coalesce((select sum(views) from public.analytics_daily where day > v_today - 7), 0)::bigint,
    'month', coalesce((select sum(views) from public.analytics_daily where day > v_today - 30), 0)::bigint,
    'pages', coalesce((
      select jsonb_agg(jsonb_build_object('page', t.page, 'views', t.views) order by t.views desc)
      from (
        select page, sum(views)::bigint as views
        from public.analytics_daily
        where day >= v_from
        group by page
      ) t
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', t.device, 'views', t.views) order by t.views desc)
      from (
        select device, sum(views)::bigint as views
        from public.analytics_daily
        where day >= v_from
        group by device
      ) t
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(jsonb_build_object('browser', t.browser, 'views', t.views) order by t.views desc)
      from (
        select browser, sum(views)::bigint as views
        from public.analytics_daily
        where day >= v_from
        group by browser
      ) t
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(jsonb_build_object('country', t.country, 'views', t.views) order by t.views desc)
      from (
        select country, sum(views)::bigint as views
        from public.analytics_daily
        where day >= v_from
        group by country
      ) t
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.admin_analytics_overview(integer) from public, anon;
grant execute on function public.admin_analytics_overview(integer) to authenticated;

-- ============================================================
-- 10) تعيين المالك الأول ورفع مالك إضافي (خادم آمن فقط)
-- ============================================================

create or replace function public.admin_bootstrap_owner(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  wanted_email text := lower(trim(coalesce(p_email, '')));
  target_id uuid;
  target_email text;
  owners_count integer;
begin
  select count(*) into owners_count
  from public.user_roles
  where role = 'owner';

  if owners_count > 0 then
    raise exception 'owner_exists' using errcode = 'P0001';
  end if;

  if wanted_email = '' then
    raise exception 'email_required' using errcode = '22023';
  end if;

  select u.id, u.email::text into target_id, target_email
  from auth.users u
  where lower(u.email) = wanted_email
  limit 1;

  if target_id is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  insert into public.user_roles (user_id, role, granted_by)
  values (target_id, 'owner', null)
  on conflict (user_id) do update
  set role = 'owner', granted_by = null, updated_at = now();

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (
    null,
    'owner_bootstrapped',
    'user',
    target_id::text,
    jsonb_build_object('email', target_email, 'source', 'server')
  );

  return jsonb_build_object('ok', true, 'email', target_email, 'role', 'owner');
end;
$$;

revoke all on function public.admin_bootstrap_owner(text) from public, anon, authenticated;
grant execute on function public.admin_bootstrap_owner(text) to service_role;

create or replace function public.admin_grant_owner(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  wanted_email text := lower(trim(coalesce(p_email, '')));
  target_id uuid;
  target_email text;
  old_role text;
begin
  if wanted_email = '' then
    raise exception 'email_required' using errcode = '22023';
  end if;

  select u.id, u.email::text into target_id, target_email
  from auth.users u
  where lower(u.email) = wanted_email
  limit 1;

  if target_id is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  select ur.role into old_role
  from public.user_roles ur
  where ur.user_id = target_id
  for update;

  insert into public.user_roles (user_id, role, granted_by)
  values (target_id, 'owner', null)
  on conflict (user_id) do update
  set role = 'owner', granted_by = null, updated_at = now();

  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (
    null,
    'owner_granted',
    'user',
    target_id::text,
    jsonb_build_object('email', target_email, 'from', old_role, 'source', 'server')
  );

  return jsonb_build_object('ok', true, 'email', target_email, 'from', old_role, 'to', 'owner');
end;
$$;

revoke all on function public.admin_grant_owner(text) from public, anon, authenticated;
grant execute on function public.admin_grant_owner(text) to service_role;

-- تعيين المالك الأول بعد إنشاء حسابه من صفحة الحساب:
-- من SQL Editor (دور postgres) نفّذ سطرًا واحدًا مع بريد المالك:
--
--   select public.admin_bootstrap_owner('OWNER_EMAIL_HERE');
--
-- ثم يمكن للمالك من لوحة #admin منح admin أو editor بالبريد.
-- لرفع مالك إضافي لاحقًا (نادرًا) من SQL Editor أو خادم آمن فقط:
--
--   select public.admin_grant_owner('SECOND_OWNER_EMAIL_HERE');
--
-- الدالتان مرفوضتان تلقائيًا للمتصفح (anon/authenticated)؛ لا تُمنح صلاحية
-- owner من واجهة الموقع العامة ولا يمكن لأي مستخدم رفع صلاحيته بنفسه.

-- ============================================================
-- 11) إدارة المحتوى الإسلامي والإذاعات وتصنيفات الأحاديث (v83)
-- ============================================================

create table if not exists public.admin_content (
  id bigint generated by default as identity primary key,
  section text not null check (section in ('fiqh', 'names', 'library')),
  title text not null,
  body text not null,
  source text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create index if not exists admin_content_section_idx on public.admin_content (section, sort_order, id);

create table if not exists public.admin_radios (
  id bigint generated by default as identity primary key,
  name text not null,
  url text not null,
  category text not null default '',
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create unique index if not exists admin_radios_url_idx on public.admin_radios (url);

create table if not exists public.admin_hadith_categories (
  id bigint generated by default as identity primary key,
  label text not null,
  keywords text not null,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.admin_content enable row level security;
alter table public.admin_radios enable row level security;
alter table public.admin_hadith_categories enable row level security;

revoke all on public.admin_content from anon, authenticated;
revoke all on public.admin_radios from anon, authenticated;
revoke all on public.admin_hadith_categories from anon, authenticated;
grant select on public.admin_content to anon, authenticated;
grant select on public.admin_radios to anon, authenticated;
grant select on public.admin_hadith_categories to anon, authenticated;

drop policy if exists "admin_content_public_read" on public.admin_content;
create policy "admin_content_public_read" on public.admin_content
  for select to anon, authenticated using (published = true);

drop policy if exists "admin_radios_public_read" on public.admin_radios;
create policy "admin_radios_public_read" on public.admin_radios
  for select to anon, authenticated using (enabled = true);

drop policy if exists "admin_hadith_categories_public_read" on public.admin_hadith_categories;
create policy "admin_hadith_categories_public_read" on public.admin_hadith_categories
  for select to anon, authenticated using (enabled = true);

-- قائمة المحتوى كاملة للإدارة (تشمل غير المنشور) — لكل الطاقم.
create or replace function public.admin_content_list()
returns table (
  id bigint, section text, title text, body text, source text,
  sort_order integer, published boolean, created_at timestamptz, updated_at timestamptz
)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_staff() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select c.id, c.section, c.title, c.body, c.source, c.sort_order, c.published, c.created_at, c.updated_at
    from public.admin_content c
    order by c.section, c.sort_order, c.id;
end;
$$;
revoke all on function public.admin_content_list() from public, anon;
grant execute on function public.admin_content_list() to authenticated;

create or replace function public.admin_content_save(
  p_id bigint default null,
  p_section text default '',
  p_title text default '',
  p_body text default '',
  p_source text default '',
  p_sort_order integer default 0,
  p_published boolean default true
)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  v_section text := lower(trim(coalesce(p_section, '')));
  v_title text := trim(coalesce(p_title, ''));
  v_body text := trim(coalesce(p_body, ''));
  v_source text := trim(coalesce(p_source, ''));
  v_sort integer := greatest(-100000, least(coalesce(p_sort_order, 0), 100000));
  v_pub boolean := coalesce(p_published, true);
  v_id bigint;
begin
  if not public.is_staff() then raise exception 'forbidden' using errcode = '42501'; end if;
  if v_section not in ('fiqh', 'names', 'library') then raise exception 'invalid_section' using errcode = '22023'; end if;
  if char_length(v_title) < 2 or char_length(v_title) > 200 then raise exception 'invalid_title' using errcode = '22023'; end if;
  if char_length(v_body) < 2 or char_length(v_body) > 20000 then raise exception 'invalid_body' using errcode = '22023'; end if;
  if char_length(v_source) > 300 then raise exception 'invalid_source' using errcode = '22023'; end if;
  if p_id is null then
    insert into public.admin_content (section, title, body, source, sort_order, published, updated_by)
    values (v_section, v_title, v_body, v_source, v_sort, v_pub, auth.uid())
    returning id into v_id;
  else
    update public.admin_content
      set section = v_section, title = v_title, body = v_body, source = v_source,
          sort_order = v_sort, published = v_pub, updated_by = auth.uid(), updated_at = now()
      where id = p_id
      returning id into v_id;
    if v_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'content_saved', 'content', v_id::text,
          jsonb_build_object('section', v_section, 'title', v_title, 'published', v_pub));
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke all on function public.admin_content_save(bigint, text, text, text, text, integer, boolean) from public, anon;
grant execute on function public.admin_content_save(bigint, text, text, text, text, integer, boolean) to authenticated;

create or replace function public.admin_content_delete(p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_title text;
begin
  if not public.is_staff() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  delete from public.admin_content where id = p_id returning title into v_title;
  if v_title is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'content_deleted', 'content', p_id::text, jsonb_build_object('title', v_title));
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.admin_content_delete(bigint) from public, anon;
grant execute on function public.admin_content_delete(bigint) to authenticated;

create or replace function public.admin_radio_list()
returns table (
  id bigint, name text, url text, category text,
  sort_order integer, enabled boolean, created_at timestamptz, updated_at timestamptz
)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select r.id, r.name, r.url, r.category, r.sort_order, r.enabled, r.created_at, r.updated_at
    from public.admin_radios r
    order by r.sort_order, r.id;
end;
$$;
revoke all on function public.admin_radio_list() from public, anon;
grant execute on function public.admin_radio_list() to authenticated;

create or replace function public.admin_radio_save(
  p_id bigint default null,
  p_name text default '',
  p_url text default '',
  p_category text default '',
  p_sort_order integer default 0,
  p_enabled boolean default true
)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  v_name text := trim(coalesce(p_name, ''));
  v_url text := trim(coalesce(p_url, ''));
  v_category text := trim(coalesce(p_category, ''));
  v_sort integer := greatest(-100000, least(coalesce(p_sort_order, 0), 100000));
  v_on boolean := coalesce(p_enabled, true);
  v_id bigint;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid_name' using errcode = '22023'; end if;
  if v_url !~* '^https://[^[:space:]]+$' or char_length(v_url) > 500 then raise exception 'invalid_url' using errcode = '22023'; end if;
  if char_length(v_category) > 120 then raise exception 'invalid_category' using errcode = '22023'; end if;
  if p_id is null then
    insert into public.admin_radios (name, url, category, sort_order, enabled, updated_by)
    values (v_name, v_url, v_category, v_sort, v_on, auth.uid())
    returning id into v_id;
  else
    update public.admin_radios
      set name = v_name, url = v_url, category = v_category, sort_order = v_sort,
          enabled = v_on, updated_by = auth.uid(), updated_at = now()
      where id = p_id
      returning id into v_id;
    if v_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'radio_saved', 'radio', v_id::text, jsonb_build_object('name', v_name, 'enabled', v_on));
  return jsonb_build_object('ok', true, 'id', v_id);
exception when unique_violation then
  raise exception 'duplicate_url' using errcode = '23505';
end;
$$;
revoke all on function public.admin_radio_save(bigint, text, text, text, integer, boolean) from public, anon;
grant execute on function public.admin_radio_save(bigint, text, text, text, integer, boolean) to authenticated;

create or replace function public.admin_radio_delete(p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_name text;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  delete from public.admin_radios where id = p_id returning name into v_name;
  if v_name is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'radio_deleted', 'radio', p_id::text, jsonb_build_object('name', v_name));
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.admin_radio_delete(bigint) from public, anon;
grant execute on function public.admin_radio_delete(bigint) to authenticated;

create or replace function public.admin_hadith_category_list()
returns table (
  id bigint, label text, keywords text,
  sort_order integer, enabled boolean, created_at timestamptz, updated_at timestamptz
)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select h.id, h.label, h.keywords, h.sort_order, h.enabled, h.created_at, h.updated_at
    from public.admin_hadith_categories h
    order by h.sort_order, h.id;
end;
$$;
revoke all on function public.admin_hadith_category_list() from public, anon;
grant execute on function public.admin_hadith_category_list() to authenticated;

create or replace function public.admin_hadith_category_save(
  p_id bigint default null,
  p_label text default '',
  p_keywords text default '',
  p_sort_order integer default 0,
  p_enabled boolean default true
)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare
  v_label text := trim(coalesce(p_label, ''));
  v_keywords text := trim(coalesce(p_keywords, ''));
  v_sort integer := greatest(-100000, least(coalesce(p_sort_order, 0), 100000));
  v_on boolean := coalesce(p_enabled, true);
  v_id bigint;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if char_length(v_label) < 2 or char_length(v_label) > 80 then raise exception 'invalid_label' using errcode = '22023'; end if;
  if char_length(v_keywords) < 2 or char_length(v_keywords) > 300 then raise exception 'invalid_keywords' using errcode = '22023'; end if;
  if p_id is null then
    insert into public.admin_hadith_categories (label, keywords, sort_order, enabled, updated_by)
    values (v_label, v_keywords, v_sort, v_on, auth.uid())
    returning id into v_id;
  else
    update public.admin_hadith_categories
      set label = v_label, keywords = v_keywords, sort_order = v_sort,
          enabled = v_on, updated_by = auth.uid(), updated_at = now()
      where id = p_id
      returning id into v_id;
    if v_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'hadith_category_saved', 'hadith_category', v_id::text,
          jsonb_build_object('label', v_label, 'enabled', v_on));
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke all on function public.admin_hadith_category_save(bigint, text, text, integer, boolean) from public, anon;
grant execute on function public.admin_hadith_category_save(bigint, text, text, integer, boolean) to authenticated;

create or replace function public.admin_hadith_category_delete(p_id bigint)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_label text;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  delete from public.admin_hadith_categories where id = p_id returning label into v_label;
  if v_label is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  insert into public.admin_audit_log (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'hadith_category_deleted', 'hadith_category', p_id::text, jsonb_build_object('label', v_label));
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.admin_hadith_category_delete(bigint) from public, anon;
grant execute on function public.admin_hadith_category_delete(bigint) to authenticated;

-- إضافة صفحة المحتوى الإسلامي إلى الصفحات المسموح بتسجيل زياراتها.
create or replace function public.log_page_view(
  p_page text,
  p_device text default 'unknown',
  p_browser text default 'other',
  p_country text default 'XX'
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_page text := lower(trim(coalesce(p_page, '')));
  v_device text := lower(trim(coalesce(p_device, 'unknown')));
  v_browser text := lower(trim(coalesce(p_browser, 'other')));
  v_country text := upper(trim(coalesce(p_country, 'XX')));
  v_day date := (now() at time zone 'Africa/Cairo')::date;
begin
  if v_page not in (
    'home', 'dashboard', 'radio', 'quran', 'sunnah', 'prayer', 'azkar', 'ruqyah', 'tasbih',
    'wird', 'quiz', 'zakat', 'ramadan', 'challenges', 'content', 'library', 'search', 'more',
    'account', 'profile', 'settings', 'admin', 'download'
  ) then
    raise exception 'invalid_page' using errcode = '22023';
  end if;
  if v_device not in ('mobile', 'desktop', 'tablet', 'unknown') then v_device := 'unknown'; end if;
  if v_browser not in ('chrome', 'safari', 'firefox', 'edge', 'opera', 'samsung', 'other') then v_browser := 'other'; end if;
  if v_country !~ '^[A-Z]{2}$' then v_country := 'XX'; end if;
  insert into public.analytics_daily (day, page, device, browser, country, views)
  values (v_day, v_page, v_device, v_browser, v_country, 1)
  on conflict (day, page, device, browser, country) do update
  set views = public.analytics_daily.views + 1, updated_at = now();
end;
$$;
revoke all on function public.log_page_view(text, text, text, text) from public;
grant execute on function public.log_page_view(text, text, text, text) to anon, authenticated;

-- ملاحظات الإعداد (v83): المحتوى الإسلامي والإذاعات وتصنيفات الأحاديث تُدار من
-- لوحة #admin عبر دوال admin_* المحمية (owner/admin/editor للمحتوى، وowner/admin
-- للإذاعات والتصنيفات). القراءة العامة لا ترى إلا المنشور/المفعّل، ولا كتابة مباشرة.

-- ============================================================
-- ملاحظات الإعداد
-- ============================================================
-- 1) Authentication → Providers: فعّل Email، ثم Google وFacebook عند توفر مفاتيحهما.
-- 2) Authentication → URL Configuration:
--      Site URL = رابط الموقع على GitHub Pages
--      Redirect URLs = نفس الرابط + http://127.0.0.1:4174/ للاختبار المحلي
-- 3) لتسهيل اختبار التسجيل بالبريد: أوقف «Confirm email» مؤقتًا من
--    Authentication → Providers → Email، ثم أعد تفعيله قبل الإطلاق.
-- 4) أضف رابط OAuth في Google Cloud Console وMeta for Developers:
--      https://<project-ref>.supabase.co/auth/v1/callback
-- 5) لا تضع مفتاح service_role في الموقع؛ دالة الحذف أعلاه تعمل بصلاحية
--    مالك القاعدة ولا تحتاج كشف أي مفتاح سري للمتصفح.
-- 6) بعد إنشاء حساب المالك، نفّذ مرة واحدة من SQL Editor:
--      select public.admin_bootstrap_owner('OWNER_EMAIL_HERE');
--    بعدها يمكن للمالك من لوحة #admin منح admin أو editor بالبريد.
-- 7) فعّل Manual linking في Authentication → Settings حتى يعمل ربط Google
--    وFacebook بالحساب نفسه دون إنشاء حساب مكرر.
-- 8) إحصاءات قاعدة البيانات: يسجّلها الموقع تلقائيًا عند وجود رابط المشروع
--    والمفتاح العام في js/config.js. للتحقق من الوصول إليها:
--      select * from public.analytics_daily order by day desc limit 20;
--    ولوحة #admin تعرض ملخصًا مجمّعًا (أجهزة، متصفحات، دول) بلا هوية.

notify pgrst, 'reload schema';
