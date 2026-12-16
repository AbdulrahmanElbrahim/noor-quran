// ============================================================
//  قائمة الإذاعات — عدّل هنا لإضافة أو حذف أو تعديل أي إذاعة
//  الحقول:
//    name    : اسم الإذاعة كما سيظهر في الموقع
//    url     : رابط البث المباشر (mp3 / m3u8)
//    cats    : التصنيفات الأساسية — القيم المتاحة: مصر، قراء، روايات، إسلامية
//    sub     : وصف قصير يظهر تحت الاسم
//    riwayah : (للروايات) اسم الرواية — يظهر في تصفية «الرواية»
//    country : (اختياري) الدولة — تظهر في تصفية «الدولة»
//    featured: اختياري — ضعه true لإبراز الإذاعة في الرئيسية
//  الروابط والقوائم راجعناها على واجهة MP3Quran الرسمية (mp3quran.net/api/v3/radios)
//  واختبرنا وصول كل رابط بث (استجابة صوتية صحيحة) بتاريخ 2026-12-16.
//  بعد التعديل احفظ الملف وحدّث الصفحة.
// ============================================================
window.STATIONS = [
 {
  "name": "إذاعة القرآن الكريم من القاهرة",
  "url": "https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8",
  "cats": [
   "مصر",
   "قراء"
  ],
  "sub": "البث الرسمي — 98.2 FM",
  "country": "مصر",
  "featured": true,
  "eg": true
 },
 {
  "name": "عبدالباسط عبدالصمد",
  "url": "https://qurango.net/radio/abdulbasit_abdulsamad",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "featured": true,
  "eg": true
 },
 {
  "name": "محمد صديق المنشاوي",
  "url": "https://qurango.net/radio/mohammed_siddiq_alminshawi",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "featured": true,
  "eg": true
 },
 {
  "name": "محمود خليل الحصري",
  "url": "https://qurango.net/radio/mahmoud_khalil_alhussary",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "featured": true,
  "eg": true
 },
 {
  "name": "أحمد نعينع",
  "url": "https://qurango.net/radio/ahmad_nauina",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "عبدالباسط عبدالصمد مجود",
  "url": "https://qurango.net/radio/abdulbasit_abdulsamad_mojawwad",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مجوّد",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "علي حجاج السويسي",
  "url": "https://qurango.net/radio/ali_hajjaj_alsouasi",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "محمد الطبلاوي",
  "url": "https://qurango.net/radio/mohammad_altablaway",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "محمد صديق المنشاوي مجود",
  "url": "https://qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مجوّد",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "محمود خليل الحصري مجود",
  "url": "https://qurango.net/radio/mahmoud_khalil_alhussary_mojawwad",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مجوّد",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "مصطفى إسماعيل",
  "url": "https://qurango.net/radio/mustafa_ismail",
  "cats": [
   "قراء",
   "مصر"
  ],
  "sub": "مرتّل",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "عبدالباسط عبدالصمد رواية ورش عن نافع",
  "url": "https://qurango.net/radio/abdulbasit_abdulsamad_warsh",
  "cats": [
   "روايات",
   "مصر"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "محمد أيوب",
  "url": "https://qurango.net/radio/ayyoub2",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "إبراهيم الأخضر",
  "url": "https://qurango.net/radio/ibrahim_alakdar",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد الحواشي",
  "url": "https://qurango.net/radio/ahmad_alhawashi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد الطرابلسي",
  "url": "https://qurango.net/radio/ahmed_altrabulsi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد بن علي العجمي",
  "url": "https://qurango.net/radio/ahmad_alajmy",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد خليل شاهين",
  "url": "https://qurango.net/radio/ahmad_shaheen",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد ديبان",
  "url": "https://qurango.net/radio/ahmad_deban",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد صابر",
  "url": "https://qurango.net/radio/ahmad_saber",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أحمد عامر",
  "url": "https://qurango.net/radio/ahmed_amer",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "إدريس أبكر",
  "url": "https://qurango.net/radio/idrees_abkr",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "أكرم العلاقمي",
  "url": "https://qurango.net/radio/akram_alalaqmi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "الزين محمد أحمد",
  "url": "https://qurango.net/radio/alzain_mohammad_ahmad",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "بندر بليله",
  "url": "https://qurango.net/radio/bandar_balilah",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "توفيق الصايغ",
  "url": "https://qurango.net/radio/tawfeeq_assayegh",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "جمال شاكر عبدالله",
  "url": "https://qurango.net/radio/jamal_shaker_abdullah",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "جمعان العصيمي",
  "url": "https://qurango.net/radio/jamaan_alosaimi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله الكندري",
  "url": "https://qurango.net/radio/abdullah_alkandari",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "حاتم فريد الواعر",
  "url": "https://qurango.net/radio/hatem_fareed_alwaer",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "خالد الجليل",
  "url": "https://qurango.net/radio/khalid_aljileel",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "خالد القحطاني",
  "url": "https://qurango.net/radio/khaled_alqahtani",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "خالد المهنا",
  "url": "https://qurango.net/radio/khalid_almohana",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "خالد عبدالكافي",
  "url": "https://qurango.net/radio/khalid_abdulkafi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "خليفة الطنيجي",
  "url": "https://qurango.net/radio/khalifa_altunaiji",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "زكي داغستاني",
  "url": "https://qurango.net/radio/zaki_daghistani",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "سعود الشريم",
  "url": "https://qurango.net/radio/saud_alshuraim",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "سهل ياسين",
  "url": "https://qurango.net/radio/sahl_yassin",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "سيد رمضان",
  "url": "https://qurango.net/radio/sayeed_ramadan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "سعد الغامدي",
  "url": "https://backup.qurango.net/radio/saad_alghamdi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "شيخ أبو بكر الشاطري",
  "url": "https://qurango.net/radio/shaik_abu_bakr_al_shatri",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "شيرزاد عبدالرحمن طاهر",
  "url": "https://qurango.net/radio/shirazad_taher",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "صابر عبدالحكم",
  "url": "https://qurango.net/radio/saber_abdulhakm",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "صلاح البدير",
  "url": "https://qurango.net/radio/salah_albudair",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "صلاح الهاشم",
  "url": "https://qurango.net/radio/salah_alhashim",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "صلاح بو خاطر",
  "url": "https://qurango.net/radio/slaah_bukhatir",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عادل الكلباني",
  "url": "https://qurango.net/radio/adel_alkhalbany",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عادل ريان",
  "url": "https://qurango.net/radio/adel_ryyan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالبارئ الثبيتي",
  "url": "https://qurango.net/radio/abdelbari_altoubayti",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالبارئ محمد",
  "url": "https://qurango.net/radio/abdulbari_mohammad",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالرحمن السديس",
  "url": "https://qurango.net/radio/abdulrahman_alsudaes",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالرحمن الماجد",
  "url": "https://qurango.net/radio/abdulrahman_almajed",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالعزيز الأحمد",
  "url": "https://qurango.net/radio/abdul_aziz_alahmad",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله الخلف",
  "url": "https://qurango.net/radio/abdullah_alkhalaf",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله المطرود",
  "url": "https://qurango.net/radio/abdullah_almattrod",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله الموسى",
  "url": "https://qurango.net/radio/abdullah_almousa",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله بصفر",
  "url": "https://qurango.net/radio/abdullah_basfer",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله خياط",
  "url": "https://qurango.net/radio/abdullah_khayyat",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالله عواد الجهني",
  "url": "https://qurango.net/radio/abdullah_aljohany",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالمحسن الحارثي",
  "url": "https://qurango.net/radio/abdulmohsin_alharthy",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالمحسن العبيكان",
  "url": "https://qurango.net/radio/abdulmohsin_alobaikan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالمحسن القاسم",
  "url": "https://qurango.net/radio/abdulmohsen_alqasim",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالهادي أحمد كناكري",
  "url": "https://qurango.net/radio/abdulhadi_kanakeri",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عبدالودود حنيف",
  "url": "https://qurango.net/radio/abdulwadood_haneef",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "علي الحذيفي",
  "url": "https://qurango.net/radio/ali_alhuthaifi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "علي جابر",
  "url": "https://qurango.net/radio/ali_jaber",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "عماد زهير حافظ",
  "url": "https://qurango.net/radio/emad_hafez",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "فارس عباد",
  "url": "https://qurango.net/radio/fares_abbad",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ماجد الزامل",
  "url": "https://qurango.net/radio/majed_alzamel",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ماهر المعيقلي",
  "url": "https://qurango.net/radio/maher_al_meaqli",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ماهر شخاشيرو",
  "url": "https://qurango.net/radio/maher_shakhashero",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد اللحيدان",
  "url": "https://qurango.net/radio/mohammed_allohaidan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد جبريل",
  "url": "https://qurango.net/radio/mohammed_jibreel",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد رشاد الشريف",
  "url": "https://qurango.net/radio/mohammad_rashad_alshareef",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد صالح عالم شاه",
  "url": "https://qurango.net/radio/mohammad_saleh_alim_shah",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد عبدالكريم",
  "url": "https://qurango.net/radio/mohammad_abdullkarem",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمد عثمان خان ( من الهند )",
  "url": "https://qurango.net/radio/mohammed_osman_khan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمود الرفاعي",
  "url": "https://qurango.net/radio/mahmood_al_rifai",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمود علي البنا",
  "url": "https://qurango.net/radio/mahmoud_ali__albanna",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "محمود علي البنا مجود",
  "url": "https://qurango.net/radio/mahmoud_ali__albanna_mojawwad",
  "cats": [
   "قراء"
  ],
  "sub": "مجوّد"
 },
 {
  "name": "مشاري العفاسي",
  "url": "https://qurango.net/radio/mishary_alafasi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "مصطفى اللاهوني",
  "url": "https://qurango.net/radio/mustafa_allahoni",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "مصطفى رعد العزاوي",
  "url": "https://qurango.net/radio/mustafa_raad_alazawy",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "معيض الحارثي",
  "url": "https://qurango.net/radio/moeedh_alharthi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "موسى بلال",
  "url": "https://qurango.net/radio/mousa_bilal",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ناصر العصفور",
  "url": "https://qurango.net/radio/nasser_alosfor",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ناصر القطامي",
  "url": "https://qurango.net/radio/nasser_alqatami",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ناصر الماجد",
  "url": "https://qurango.net/radio/nasser_almajed",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "نبيل الرفاعي",
  "url": "https://qurango.net/radio/nabil_al_rifay",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "نعمة الحسان",
  "url": "https://qurango.net/radio/neamah_alhassan",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "هاني الرفاعي",
  "url": "https://qurango.net/radio/hani_arrifai",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "هيثم الجدعاني",
  "url": "https://qurango.net/radio/hitham_aljadani",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ياسر الدوسري",
  "url": "https://qurango.net/radio/yasser_aldosari",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ياسر القرشي",
  "url": "https://qurango.net/radio/yasser_alqurashi",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "يحيى حوا",
  "url": "https://qurango.net/radio/yahya_hawwa",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "يوسف الشويعي",
  "url": "https://qurango.net/radio/yousef_alshoaey",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "يوسف بن نوح أحمد",
  "url": "https://qurango.net/radio/yousef_bin_noah_ahmad",
  "cats": [
   "قراء"
  ],
  "sub": "مرتّل"
 },
 {
  "name": "ابراهيم الدوسري رواية ورش عن نافع",
  "url": "https://qurango.net/radio/ibrahim_aldosari",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع"
 },
 {
  "name": "أحمد الطرابلسي رواية قالون عن نافع",
  "url": "https://qurango.net/radio/ahmad_khader_altarabulsi",
  "cats": [
   "روايات"
  ],
  "sub": "رواية قالون عن نافع",
  "riwayah": "قالون عن نافع"
 },
 {
  "name": "الدوكالي محمد العالم رواية قالون عن نافع",
  "url": "https://qurango.net/radio/addokali_mohammad_alalim",
  "cats": [
   "روايات"
  ],
  "sub": "رواية قالون عن نافع",
  "riwayah": "قالون عن نافع"
 },
 {
  "name": "العيون الكوشي رواية ورش عن نافع",
  "url": "https://qurango.net/radio/aloyoon_alkoshi",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع"
 },
 {
  "name": "الفاتح محمد الزبير رواية الدوري عن أبي عمرو",
  "url": "https://qurango.net/radio/alfateh_alzubair",
  "cats": [
   "روايات"
  ],
  "sub": "رواية الدوري عن أبي عمرو",
  "riwayah": "الدوري عن أبي عمرو"
 },
 {
  "name": "القارئ ياسين رواية ورش عن نافع",
  "url": "https://qurango.net/radio/alqaria_yassen",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع"
 },
 {
  "name": "طارق دعوب رواية قالون عن نافع",
  "url": "https://qurango.net/radio/tareq_abdulgani_daawob",
  "cats": [
   "روايات"
  ],
  "sub": "رواية قالون عن نافع",
  "riwayah": "قالون عن نافع"
 },
 {
  "name": "عبدالرشيد صوفي رواية السوسي عن أبي عمرو",
  "url": "https://qurango.net/radio/abdulrasheed_soufi_assosi",
  "cats": [
   "روايات"
  ],
  "sub": "رواية السوسي عن أبي عمرو",
  "riwayah": "السوسي عن أبي عمرو"
 },
 {
  "name": "عبدالرشيد صوفي رواية خلف عن حمزة",
  "url": "https://qurango.net/radio/abdulrasheed_soufi_khalaf",
  "cats": [
   "روايات"
  ],
  "sub": "رواية خلف عن حمزة",
  "riwayah": "خلف عن حمزة"
 },
 {
  "name": "عمر القزابري رواية ورش عن نافع",
  "url": "https://qurango.net/radio/omar_alqazabri",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع"
 },
 {
  "name": "محمد عبدالحكيم العبدالله رواية البزي وقنبل عن ابن كثير",
  "url": "https://qurango.net/radio/mohammad_alabdullah_albizi",
  "cats": [
   "روايات"
  ],
  "sub": "رواية البزي وقنبل عن ابن كثير",
  "riwayah": "البزي وقنبل عن ابن كثير"
 },
 {
  "name": "محمد عبدالحكيم العبدالله رواية الدوري عن الكسائي",
  "url": "https://qurango.net/radio/mohammad_alabdullah_aldorai",
  "cats": [
   "روايات"
  ],
  "sub": "رواية الدوري عن الكسائي",
  "riwayah": "الدوري عن الكسائي"
 },
 {
  "name": "محمد عبدالكريم رواية ورش عن نافع من طريق أبي بكر الأصبهاني",
  "url": "https://qurango.net/radio/mohammad_abdullkarem_alasbahani",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع"
 },
 {
  "name": "محمود خليل الحصري رواية ورش عن نافع",
  "url": "https://backup.qurango.net/radio/mahmoud_khalil_alhussary_warsh",
  "cats": [
   "روايات",
   "مصر"
  ],
  "sub": "رواية ورش عن نافع",
  "riwayah": "ورش عن نافع",
  "country": "مصر",
  "eg": true
 },
 {
  "name": "محمود الشيمي رواية الدوري عن الكسائي",
  "url": "https://qurango.net/radio/mahmood_alsheimy",
  "cats": [
   "روايات"
  ],
  "sub": "رواية الدوري عن الكسائي",
  "riwayah": "الدوري عن الكسائي"
 },
 {
  "name": "مفتاح السلطني رواية ابن ذكوان عن ابن عامر",
  "url": "https://qurango.net/radio/muftah_alsaltany_ibn_thakwan_an_ibn_amr",
  "cats": [
   "روايات"
  ],
  "sub": "رواية ابن ذكوان عن ابن عامر",
  "riwayah": "ابن ذكوان عن ابن عامر"
 },
 {
  "name": "مفتاح السلطني رواية الدوري عن أبي عمرو",
  "url": "https://qurango.net/radio/muftah_alsaltany_aldori_an_abi_amr",
  "cats": [
   "روايات"
  ],
  "sub": "رواية الدوري عن أبي عمرو",
  "riwayah": "الدوري عن أبي عمرو"
 },
 {
  "name": "مفتاح السلطني رواية الدوري عن الكسائي",
  "url": "https://qurango.net/radio/muftah_alsaltany_aldorai",
  "cats": [
   "روايات"
  ],
  "sub": "رواية الدوري عن الكسائي",
  "riwayah": "الدوري عن الكسائي"
 },
 {
  "name": "وليد النائحي رواية قالون عن نافع من طريق أبي نشيط",
  "url": "https://qurango.net/radio/waleed_alnaehi",
  "cats": [
   "روايات"
  ],
  "sub": "رواية قالون عن نافع",
  "riwayah": "قالون عن نافع"
 },
 {
  "name": "ياسر المزروعي قراءة يعقوب الحضرمي بروايتي رويس وروح",
  "url": "https://qurango.net/radio/yasser_almazroyee",
  "cats": [
   "روايات"
  ],
  "sub": "قراءة يعقوب الحضرمي",
  "riwayah": "يعقوب الحضرمي"
 },
 {
  "name": "إذاعة آيات السكينة",
  "url": "https://qurango.net/radio/sakeenah",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "إذاعة القرآن الكريم من السعودية",
  "url": "https://stream.radiojar.com/0tpy1h0kxtzuv",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة",
  "country": "السعودية"
 },
 {
  "name": "إذاعة صور من حياة الصحابة رضوان الله عليهم",
  "url": "https://qurango.net/radio/sahabah",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "أذكار الصباح",
  "url": "https://qurango.net/radio/athkar_sabah",
  "cats": [
   "إسلامية"
  ],
  "sub": "أذكار"
 },
 {
  "name": "أذكار المساء",
  "url": "https://qurango.net/radio/athkar_masa",
  "cats": [
   "إسلامية"
  ],
  "sub": "أذكار"
 },
 {
  "name": "الإذاعة العامة - اذاعة متنوعة لمختلف القراء",
  "url": "https://qurango.net/radio/mix",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "الرقية الشرعية",
  "url": "https://qurango.net/radio/roqiah",
  "cats": [
   "إسلامية"
  ],
  "sub": "رقية شرعية"
 },
 {
  "name": "الفتاوى",
  "url": "https://qurango.net/radio/fatwa",
  "cats": [
   "إسلامية"
  ],
  "sub": "فتاوى"
 },
 {
  "name": "المختصر في السيرة النبوية حلقات مختصرة عن سيرة نبيّنا محمد صلى الله عليه وسلم",
  "url": "https://qurango.net/radio/almukhtasar_fi_alsiyra",
  "cats": [
   "إسلامية"
  ],
  "sub": "السيرة النبوية"
 },
 {
  "name": "المختصر في تفسير القرآن الكريم",
  "url": "https://qurango.net/radio/mukhtasartafsir",
  "cats": [
   "إسلامية"
  ],
  "sub": "تفسير"
 },
 {
  "name": "تراتيل قصيرة متميزة",
  "url": "https://qurango.net/radio/tarateel",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "ترجمة معاني القرآن الكريم باللغة الأوردية القارئ عبدالباسط عبدالصمد",
  "url": "https://qurango.net/radio/translation_quran_urdu_basit",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الأسبانية",
  "url": "https://qurango.net/radio/translation_quran_spanish_afs",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الألبانية",
  "url": "https://qurango.net/radio/translation_quran_albanian",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الألمانية",
  "url": "https://qurango.net/radio/translation_quran_german",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الأمازيغية",
  "url": "https://qurango.net/radio/translation_quran_tamazight",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الإنجليزية القارئ عبدالباسط عبدالصمد",
  "url": "https://qurango.net/radio/translation_quran_english_basit",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الإنجليزية القارئ عبدالله صفر",
  "url": "https://qurango.net/radio/translation_quran_english_bsfr",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الإنجليزية ترجمة والك- القارئ عبدالباسط عبدالصمد",
  "url": "https://qurango.net/radio/translation_quran_english_walk_basit",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الأوردية القارئ عبدالرحمن السديس و سعود الشريم",
  "url": "https://qurango.net/radio/translation_quran_urdu_sds_shur",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الأوردية القارئ محمد المنشاوي",
  "url": "https://qurango.net/radio/translation_quran_urdu_minsh",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة البرتغالية",
  "url": "https://qurango.net/radio/translation_quran_portuguese",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة البوسنية",
  "url": "https://qurango.net/radio/translation_quran_bosnia",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة التركية",
  "url": "https://qurango.net/radio/translation_quran_turkish",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الصينية",
  "url": "https://qurango.net/radio/translation_quran_chinese",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الفارسية",
  "url": "https://qurango.net/radio/translation_quran_farsi",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الفرنسية",
  "url": "https://qurango.net/radio/translation_quran_french",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة الكردية",
  "url": "https://qurango.net/radio/translation_quran_kurdish",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة المجرية",
  "url": "https://qurango.net/radio/translation_quran_hungarian",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "ترجمة معاني القرآن باللغة اليونانية",
  "url": "https://qurango.net/radio/translation_quran_greek",
  "cats": [
   "إسلامية"
  ],
  "sub": "ترجمة معاني القرآن"
 },
 {
  "name": "تفسير القرآن الكريم",
  "url": "https://qurango.net/radio/tafseer",
  "cats": [
   "إسلامية"
  ],
  "sub": "تفسير"
 },
 {
  "name": "تلاوات خاشعة",
  "url": "https://qurango.net/radio/salma",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "سورة البقرة لعدد من القراء",
  "url": "https://qurango.net/radio/albaqarah",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 },
 {
  "name": "في ظلال السيرة النبوية 400 حلقة عن سيرة نبينا محمد صلى الله عليه وسلم",
  "url": "https://qurango.net/radio/fi_zilal_alsiyra",
  "cats": [
   "إسلامية"
  ],
  "sub": "السيرة النبوية"
 },
 {
  "name": "كتاب الاختيارات الفقهية في مسائل العبادات والمعاملات من فتاوى الشيخ الإمام ابن باز رحمه لله",
  "url": "https://qurango.net/radio/alaikhtiarat_alfiqhayh_bin_baz",
  "cats": [
   "إسلامية"
  ],
  "sub": "إسلامية متنوعة"
 }
];
