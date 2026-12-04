/* إعدادات نشر موقع نور القرآن.
   املأ القيم التالية بعد إنشائها، ثم ارفع الملف إلى جيت هب.
   اترك أي قيمة فارغة لتعطيل ميزتها بهدوء. */
window.NOOR_CONFIG = {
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
