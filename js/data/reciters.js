// ============================================================
//  إعدادات المصحف ومواقيت الصلاة والسبحة
// ============================================================

// قرّاء المصحف: server هو رابط مجلد السور (يُضاف إليه 001.mp3 ... 114.mp3)
window.SURAH_RECITERS = [
 {
  "name": "مشاري العفاسي",
  "server": "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/"
 },
 {
  "name": "عبد الباسط عبد الصمد (مرتّل)",
  "server": "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/"
 },
 {
  "name": "محمد صديق المنشاوي (مرتّل)",
  "server": "https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/"
 },
 {
  "name": "محمود خليل الحصري (مرتّل)",
  "server": "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/"
 },
 {
  "name": "ماهر المعيقلي",
  "server": "https://cdn.mp3quran.net/audio/maher-muaiqly/r1/"
 },
 {
  "name": "عبد الرحمن السديس",
  "server": "https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/"
 },
 {
  "name": "سعود الشريم",
  "server": "https://cdn.mp3quran.net/audio/saud-shuraim/r1/"
 },
 {
  "name": "ياسر الدوسري",
  "server": "https://cdn.mp3quran.net/audio/yasser-dosari/r1/"
 },
 {
  "name": "سعد الغامدي",
  "server": "https://cdn.mp3quran.net/audio/saad-ghamdi/r1/"
 },
 {
  "name": "أحمد بن علي العجمي",
  "server": "https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/"
 },
 {
  "name": "مصطفى إسماعيل (مرتّل)",
  "server": "https://cdn.mp3quran.net/audio/mustafa-ismail/r1/"
 },
 {
  "name": "أبو بكر الشاطري",
  "server": "https://cdn.mp3quran.net/audio/abubakr-shatri/r1/"
 },
 {
  "name": "محمد الطبلاوي",
  "server": "https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/"
 },
 {
  "name": "أحمد نعينع",
  "server": "https://cdn.mp3quran.net/audio/ahmad-naina/r1/"
 },
 {
  "name": "هاني الرفاعي",
  "server": "https://cdn.mp3quran.net/audio/hani-rifai/r1/"
 },
 {
  "name": "علي حجاج السويسي",
  "server": "https://cdn.mp3quran.net/audio/ali-souissi/r1/"
 }
];

// مدن مواقيت الصلاة: [الاسم العربي، اسم Aladhan، خط العرض، خط الطول]
window.PRAYER_CITIES = [["القاهرة","Cairo",30.0444,31.2357],["الإسكندرية","Alexandria",31.2001,29.9187],["الجيزة","Giza",30.0131,31.2089],["المنصورة","Mansoura",31.0409,31.3785],["طنطا","Tanta",30.7865,31.0004],["أسيوط","Asyut",27.1783,31.1859],["الأقصر","Luxor",25.6872,32.6396],["أسوان","Aswan",24.0889,32.8998],["بورسعيد","Port Said",31.2653,32.3019],["السويس","Suez",29.9668,32.5498],["الإسماعيلية","Ismailia",30.5965,32.2715],["دمياط","Damietta",31.4165,31.8133],["المنيا","Minya",28.1099,30.7503],["سوهاج","Sohag",26.5591,31.6957],["قنا","Qena",26.1551,32.716],["بني سويف","Beni Suef",29.0661,31.0994],["الفيوم","Fayoum",29.3084,30.8428],["شرم الشيخ","Sharm El Sheikh",27.9158,34.33],["الغردقة","Hurghada",27.2579,33.8116],["مرسى مطروح","Marsa Matrouh",31.3543,27.2373],["الزقازيق","Zagazig",30.5877,31.502],["دمنهور","Damanhour",31.0341,30.4682],["كفر الشيخ","Kafr El Sheikh",31.1107,30.9388],["بنها","Banha",30.466,31.1848],["العريش","Arish",31.1316,33.7984]];

// أذكار السبحة الإلكترونية: [الذكر، العدد المستهدف]
window.TASBIH_PRESETS = [["سُبْحَانَ اللَّهِ",33],["الْحَمْدُ لِلَّهِ",33],["اللَّهُ أَكْبَرُ",33],["لَا إِلَهَ إِلَّا اللَّهُ",100],["أَسْتَغْفِرُ اللَّهَ",100],["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",100],["لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",100],["اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",100]];
