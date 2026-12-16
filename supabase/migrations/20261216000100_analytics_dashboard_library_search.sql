-- 0006 — إضافة صفحات لوحتي والمكتبة والبحث إلى قائمة التتبع المجمّع المسموح بها.
-- نفس الشروط: بلا عناوين IP، وقيم غير معروفة تُستبدل بقيم آمنة.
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
