// بيانات المكتبة الإسلامية: أبواب كتاب «السيرة النبوية من الصحيحين».
// كل إشارة: b = مفتاح الكتاب في js/data/sunnah (bukhari أو muslim)، n = رقم الحديث وفق ترقيم sunnah.com.
// النصوص تُقرأ وقت العرض من ملفات السنة المحلية نفسها، ولا يُكتب هنا أي نص حديث من عندنا.
window.LIBRARY_EXTRA = {
  seerah: {
    id: 'seerah-sahihayn',
    title: 'السيرة النبوية من الصحيحين',
    author: 'مقتطفات من صحيح البخاري وصحيح مسلم',
    desc: 'أبواب مختارة من السيرة النبوية: النسب والاصطفاء، وبدء الوحي، والدعوة والاضطهاد، والإسراء والمعراج، والهجرة، والغزوات والفتح، وحجة الوداع والوفاة. نصوص الأحاديث كما وردت في صحيح البخاري وصحيح مسلم مع أرقامها وروابط مصادرها.',
    source: 'صحيح البخاري وصحيح مسلم — النصوص من ملفات السنة المضمّنة في الموقع (hadith-api عن sunnah.com)، والترقيم وفق sunnah.com/bukhari و sunnah.com/muslim. الاختيار والترتيب الموضوعي من تحرير الموقع، والمتن دون تغيير.',
    chapters: [
      {
        id: 'lineage',
        title: '١. النسب الشريف والاصطفاء',
        items: [
          { b: 'muslim', n: 5938 },
          { b: 'muslim', n: 6108 }
        ]
      },
      {
        id: 'revelation',
        title: '٢. بدء الوحي',
        items: [
          { b: 'bukhari', n: 3 },
          { b: 'bukhari', n: 3392 },
          { b: 'bukhari', n: 4922 }
        ]
      },
      {
        id: 'dawa',
        title: '٣. الدعوة في مكة',
        items: [
          { b: 'bukhari', n: 3863 }
        ]
      },
      {
        id: 'isra',
        title: '٤. الإسراء والمعراج وفرض الصلاة',
        items: [
          { b: 'bukhari', n: 349 },
          { b: 'bukhari', n: 3935 }
        ]
      },
      {
        id: 'hijra',
        title: '٥. الهجرة إلى المدينة',
        items: [
          { b: 'bukhari', n: 3905 },
          { b: 'bukhari', n: 3922 }
        ]
      },
      {
        id: 'ghazawat',
        title: '٦. الغزوات والفتح',
        items: [
          { b: 'bukhari', n: 3953 },
          { b: 'bukhari', n: 3988 },
          { b: 'bukhari', n: 4041 },
          { b: 'bukhari', n: 3797 },
          { b: 'bukhari', n: 4154 },
          { b: 'bukhari', n: 4280 }
        ]
      },
      {
        id: 'wada',
        title: '٧. حجة الوداع والوفاة',
        items: [
          { b: 'bukhari', n: 4407 },
          { b: 'bukhari', n: 4442 },
          { b: 'bukhari', n: 4449 },
          { b: 'bukhari', n: 4452 },
          { b: 'bukhari', n: 4462 }
        ]
      }
    ]
  }
};
