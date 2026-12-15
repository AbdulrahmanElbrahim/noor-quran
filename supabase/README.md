# Supabase — نور الإسلام (`noor-quran-prod`)

هذا المجلد يحتوي مخطط قاعدة البيانات وترحيلاتها وإعداداتها. الموقع ثابت على GitHub Pages، ويعمل كاملًا بلا حساب، وتُفعَّل المزامنة والإدارة تلقائيًا بعد إضافة رابط المشروع والمفتاح العام في `js/config.js` وتنفيذ المخطط.

> **حالة التنفيذ في هذه الجولة:** أُعدّت كل الملفات اللازمة، لكن **لم يُنشأ مشروع `noor-quran-prod` ولم تُنفَّذ الترحيلات ولم تُختبر المصادقة أو OAuth** لأن بيئة التنفيذ لا تحتوي Supabase CLI ولا Docker ولا رمز وصول للمشروع. لا تستخدم المشروع القديم `supabase-purple-chair`. الخطوات اليدوية أدناه هي المطلوبة لإكمال التفعيل.

---

## 1) الملفات

| الملف | الغرض |
| --- | --- |
| `schema.sql` | مثبّت كامل بملف واحد من SQL Editor (آمن للتشغيل المتكرر). |
| `migrations/20261211000000_init_base.sql` | الملفات الشخصية، التقدم، التحديات، الإشعارات، التخزين، حذف الحساب. |
| `migrations/20261211000100_admin_roles.sql` | أدوار owner/admin/editor، RLS، سجل العمليات، دوال الإدارة. |
| `migrations/20261211000200_analytics.sql` | `analytics_daily` و`log_page_view` و`admin_analytics_overview`. |
| `migrations/20261211000300_owner_bootstrap.sql` | تعيين المالك الأول ورفع مالك إضافي من خادم آمن فقط. |
| `migrations/20261215000100_analytics_all_pages.sql` | توسيع صفحات `log_page_view` لتشمل السنة والتحديات والملف الشخصي والإعدادات. |
| `config.toml` | إعداد Supabase CLI (بلا أي مفاتيح سرية). |

> لا تُعدّل ملفات `migrations/` بعد تطبيقها على مشروع حقيقي. أي تعديل لاحق يكون بترحيل جديد بتاريخ أحدث.

---

## 2) إنشاء المشروع وربطه

1. ادخل [supabase.com](https://supabase.com) → **New project**.
2. الاسم: `noor-quran-prod`. اختر منطقة قريبة من جمهورك (مثل Frankfurt `eu-central-1`). احفظ كلمة مرور قاعدة البيانات في مدير كلمات المرور فقط.
3. من **Project Settings → API** انسخ:
   - **Project URL** → `supabaseUrl` في `js/config.js`.
   - **Publishable key** (`sb_publishable_...`) → `supabasePublishableKey` في `js/config.js`.
   - إن كان المشروع قديمًا ويعرض **anon public** فقط، ضعه في `supabaseAnonKey` (الموقع يقبل الاثنين ويُفضّل Publishable).
   - **لا تضع `service_role`** في `js/config.js` ولا في أي ملف بالمستودع.
4. لا تربط GitHub من لوحة Supabase إن كنت لا تحتاج نشرًا سحابيًا؛ الموقع يُنشر عبر GitHub Pages.

---

## 3) تنفيذ قاعدة البيانات

### الطريقة أ — SQL Editor (الأبسط، بلا أدوات محلية)

1. Supabase → **SQL Editor** → **New query**.
2. الصق **كل** محتوى `supabase/schema.sql` ثم **Run**.
3. آمن للتشغيل أكثر من مرة. لا يحذف `progress` أو الملفات الشخصية الموجودة.

### الطريقة ب — Supabase CLI (ترحيلات مرقّمة)

على جهاز يملك Node.js وDocker (بيئة التنفيذ الحالية لا تملكهما):

```bash
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase db push
```

- `<PROJECT_REF>` هو معرّف المشروع (يظهر في رابط اللوحة).
- تُطبَّق ملفات `migrations/` بالترتيب.
- لا تستخدم `--include-all` ولا `db reset` على أي قاعدة تحتوي بيانات دون نسخة احتياطية وموافقة صريحة.

### عبر GitHub Actions (اختياري)

سير العمل `.github/workflows/supabase-db.yml` يعمل يدويًا فقط (workflow_dispatch) ولا يعمل تلقائيًا عند الدفع. يحتاج ثلاثة أسرار في المستودع:

- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_PROJECT_REF`
- `SUPABASE_DB_PASSWORD`

إن غابت الأسرار يتخطى السير العمل التنفيذ بهدوء. لا تُرفع الأسرار إلى المستودع.

---

## 4) المصادقة وروابط العودة

في **Authentication → URL Configuration**:

- **Site URL:** `https://abdulrahmanelbrahim.github.io/noor-quran/`
- **Redirect URLs:**
  - `https://abdulrahmanelbrahim.github.io/noor-quran/**`
  - `http://127.0.0.1:4174/**` (اختبار محلي)
  - `http://localhost:4174/**`

في **Authentication → Providers**:

- **Email:** مفعّل. أوقف **Confirm email** مؤقتًا لاختبار التسجيل، ثم أعد تفعيله قبل الإطلاق.
- **Google / Facebook:** لا تفعّلهما قبل إنشاء بيانات OAuth ووضع المفاتيح السرية في لوحة Supabase. روابط العودة لدى المزوّد:
  `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
- **Manual linking:** فعّله من **Authentication → Settings** حتى يرتبط Google/Facebook بالحساب نفسه.
- في `js/config.js` أبقِ `oauth.google` و`oauth.facebook` على `false` حتى يتم اختبار الدخول فعليًا؛ الأزرار مخفية افتراضيًا.

---

## 5) المالك الأول والأدوار

1. أنشئ حساب المالك من صفحة **الحساب** في الموقع (أو من Authentication → Users).
2. من **SQL Editor** نفّذ مرة واحدة:

```sql
select public.admin_bootstrap_owner('OWNER_EMAIL_HERE');
```

- ترفض الدالة التنفيذ إذا وُجد مالك بالفعل (`owner_exists`).
- لا يستطيع أي مستخدم عادي تنفيذها؛ صلاحيتها منزوعة عن `anon` و`authenticated`.
- تُسجَّل العملية في `admin_audit_log`.

بعد ذلك:

- من لوحة `#admin` يمكن للمالك منح **admin** أو **editor** بالبريد، وإزالة الأدوار.
- **لا يمكن منح owner من الواجهة العامة.** لرفع مالك إضافي (نادرًا) من SQL Editor أو خادم آمن فقط:

```sql
select public.admin_grant_owner('SECOND_OWNER_EMAIL_HERE');
```

- حماية آخر مالك مفعّلة في الخادم: لا يمكن إزالة أو تخفيض آخر owner.
- كل العمليات الإدارية الحساسة تُسجَّل في `admin_audit_log` بلا عناوين IP.

---

## 6) الإحصاءات

- عند وجود `supabaseUrl` ومفتاح عام، يسجّل الموقع زيارة الصفحة عبر RPC `log_page_view` بحد أقصى مرة لكل صفحة في الجلسة.
- **لا يُرسَل عنوان IP ولا يُخزَّن.** الحقول: الصفحة، نوع الجهاز، المتصفح، رمز الدولة من استجابة جغرافية مخزّنة مسبقًا (`XX` عند الجهل)، والتاريخ بتوقيت القاهرة.
- الجدول `analytics_daily` لا يُقرأ مباشرة من المتصفح (RLS بلا سياسات وبدون صلاحيات).
- لوحة `#admin` تعرض ملخصًا مجمّعًا للأجهزة والمتصفحات والدول من `admin_analytics_overview` عند توفر جلسة إدارة. إن كان عدّاد Abacus مفعّلًا تبقى أرقامه هي الظاهرة، وتُضاف إحصاءات القاعدة كملخص.
- للتحقق من الخادم:

```sql
select * from public.analytics_daily order by day desc limit 20;
select public.admin_analytics_overview(30);
```

> `admin_analytics_overview` تتحقق من دور الموظف عبر `auth.uid()`. تنفيذها من SQL Editor (دور postgres) بلا جلسة مستخدم سيرفض. استخدم `select * from public.analytics_daily` للفحص المباشر.

---

## 7) التخزين والإشعارات وEdge Functions

- حاوية `avatars` تُنشأ تلقائيًا: قراءة عامة للصور، وكتابة/تعديل/حذف لمجلد المستخدم نفسه فقط.
- الإشعارات الحالية داخل التطبيق (محلية) ولا تحتاج Edge Function.
- **لم تُنشر أي Edge Functions** في هذه الجولة. أي عملية تحتاج مفتاح `service_role` مستقبلًا (مثل إرسال بريد دوري) تُنفَّذ في Edge Function بأسرار Supabase، لا في الموقع.
- لا تضع `service_role` أو كلمة مرور القاعدة أو `SUPABASE_ACCESS_TOKEN` في المستودع أو المحادثة.

---

## 8) خريطة المتطلبات إلى الجداول الحالية

| المتطلب | التنفيذ الحالي |
| --- | --- |
| profiles / تفضيلات الحساب | `public.profiles` + `preferences jsonb` |
| user_progress / Quran bookmarks / hadith bookmarks / daily wird / dhikr progress / user preferences / challenges progress | كتلة `public.progress.data` (JSONB) مع مزامنة آمنة ودمج ثلاثي |
| user_challenges | `public.challenges` + `public.challenge_members` |
| notification_preferences | ضمن `progress.data` وإعدادات الجهاز؛ `notifications` لرسائل الخادم |
| admin_roles | `public.user_roles` (owner/admin/editor) |
| admin_audit_log | `public.admin_audit_log` |
| analytics_events | `public.analytics_daily` (تجميع يومي بلا هوية) |

لم تُنشأ جداول مكررة للأسماء أعلاه لأن البنية الحالية تغطيها دون فقدان بيانات.

---

## 9) اختبار ما بعد التفعيل (يدوي)

1. سجّل حسابًا جديدًا بالبريد → يظهر صف في `auth.users` و`profiles`.
2. سجّل خروجًا ثم دخولًا → تعود الجلسة.
3. غيّر آخر سورة/صفحة على جهاز، ثم سجّل الدخول على جهاز آخر → تظهر نفس البيانات.
4. سجّل حسابًا ثانيًا → لا يرى بيانات الأول (RLS).
5. نفّذ `admin_bootstrap_owner` لبريد المالك → ادخل `#admin` → تظهر الإحصاءات وسجل العمليات.
6. جرّب منح admin/editor لبريد آخر → يعمل. جرّب منح owner من الواجهة → مرفوض.
7. جرّب إزالة آخر owner → مرفوض.
8. افتح صفحات مختلفة → تزداد `analytics_daily` بلا عناوين IP.
9. تأكد أن الموقع كزائر بلا حساب يعمل كاملًا وأن `js/config.js` لا يحتوي أي مفتاح سري.
