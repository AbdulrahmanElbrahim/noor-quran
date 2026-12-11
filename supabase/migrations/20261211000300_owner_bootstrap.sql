-- 0004 — تعيين المالك الأول ورفع مالك إضافي بطريقة آمنة.
-- هاتان الدالتان لا يستطيع أي مستخدم عادي (anon/authenticated) تنفيذهما.
-- التنفيذ من Supabase SQL Editor (دور postgres) أو بمفتاح service_role على الخادم فقط.
-- لا تضع مفتاح service_role في الموقع أو المستودع أو المحادثة.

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
