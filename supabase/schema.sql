-- نور الإسلام — قاعدة الحسابات والمزامنة (v68)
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
--
-- الأمان: كل صف مرتبط بـ auth.uid()، ولا يستطيع أي مستخدم قراءة صف غيره.
-- لا تضع مفتاح service_role في الموقع أو المستودع مطلقًا.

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
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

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
