-- 0003 — إحصاءات زيارات مجمّعة داخل قاعدة البيانات، بلا عناوين IP أو بيانات شخصية.
-- لا قراءة مباشرة للجدول من المتصفح: القراءة عبر دالة إدارية محمية فقط.
-- الكتابة عبر log_page_view التي تتحقق من قيم مسموحة قبل التسجيل.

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

-- تسجيل زيارة صفحة واحدة. القيم غير المعروفة تُستبدل بقيم آمنة بدل الرفض.
-- التاريخ بتوقيت القاهرة ليتوافق مع تقارير الموقع.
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

-- ملخص إحصاءات لدعم لوحة الإدارة (owner / admin / editor).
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
