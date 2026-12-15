/* إعدادات نشر موقع نور القرآن.
   املأ القيم التالية بعد إنشائها، ثم ارفع الملف إلى جيت هب.
   اترك أي قيمة فارغة لتعطيل ميزتها بهدوء. */
window.NOOR_CONFIG = {
  /* مزامنة الحساب السحابية (Supabase) — اختيارية.
     الخطوات الكاملة في README قسم «المزامنة السحابية»:
     1) أنشئ مشروعًا مجانيًا على supabase.com.
     2) من SQL Editor نفّذ ملف supabase/schema.sql الموجود بالمستودع.
     3) Authentication → URL Configuration: ضع رابط الموقع في Site URL
        وأضف رابط الموقع في Redirect URLs.
     4) من Project Settings → API انسخ Project URL ثم:
        - المشاريع الجديدة: Supabase Publishable Key (يبدأ بـ sb_publishable_)
          وضعه في supabasePublishableKey.
        - المشاريع القديمة: anon public key وضعه في supabaseAnonKey.
        المفتاحان عامان بطبيعتهما ولا يضر نشرهما؛ الحماية عبر سياسات RLS.
        إن عبّأت الاثنين يُستخدم Publishable Key أولًا.
     اتركهما فارغين لإخفاء بطاقة المزامنة تمامًا. */
  supabaseUrl: 'https://ouclfegxiugbaocshlhj.supabase.co',
  supabasePublishableKey: 'sb_publishable_SFamyyuf9J6GJBLgpfymIA_1POjWjcs',
  supabaseAnonKey: '',

  /* فعّل هذه الأعلام فقط بعد تفعيل المزوّد نفسه في Supabase
     (Authentication → Providers) وإلا سيظهر زر لا يعمل.
     Google وFacebook لا يحتاجان أي مفتاح سري في هذا الملف؛
     المفاتيح السرية تُوضع في لوحة Supabase فقط. */
  oauth: {
    google: false,
    facebook: false
  },

  /* معرّف عميل OAuth من Google Cloud Console.
     الخطوات: console.cloud.google.com → APIs & Services → Credentials →
     Create credentials → OAuth client ID → Web application.
     Authorized JavaScript origins: https://abdulrahmanelbrahim.github.io
     الصق المعرّف بالشكل: "1234567890-abc.apps.googleusercontent.com" */
  googleClientId: '',

  /* معرّف قياس Google Analytics 4 (اختياري) لمعرفة الدول والأجهزة والصفحات.
     الخطوات: analytics.google.com → إدارة → إنشاء حساب ← البيانات ←
     تدفق الويب → انسخ معرّف القياس بالشكل G-XXXXXXXXXX */
  analyticsId: '',

  /* رمز Cloudflare Web Analytics (اختياري) لتفاصيل الزوار: الدول، المدن،
     المواقع المحيلة، الأجهزة، وكل الزيارات بلا تتبع شخصي.
     الخطوات: dash.cloudflare.com → Analytics & Logs → Web Analytics →
     Add a site → انسخ الرمز (Token) هنا. لا تحتاج نقل نطاقك إلى كلاودفلير. */
  cloudflareAnalyticsToken: '',

  /* عدّاد الزوار العام (يعمل تلقائيًا بلا حساب).
     يمكنك تغيير الاسم والمفتاح لتخصيص عدّادك. */
  visitorCounter: {
    enabled: true,
    namespace: 'noor-quran-abdulrahman',
    key: 'site-visits',
    label: 'زيارة للموقع'
  }
};
