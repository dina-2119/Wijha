# وجهة | WIJHA

رفيق رقمي لرحلة الحج والعمرة والزيارة: خطة تتكيف مع تغير المواعيد، وست لغات، ومراعاة لكبار السن والأشخاص ذوي الإعاقة، وألبوم شخصي للذكريات. نموذج أولي لهاكاثون رؤية ثون، تحدي رفيق الضيف.

## التشغيل على جهازك

المتطلب: [Node.js](https://nodejs.org) إصدار 22.12 أو أحدث.

```bash
npm install
npm run dev        # ثم افتح العنوان الظاهر في الطرفية
```

| الأمر | الوظيفة |
|---|---|
| `npm run build` | بناء نسخة النشر في مجلد `dist` |
| `npm run preview` | معاينة نسخة النشر محليًا |
| `npm test` | اختبارات محرك إعادة التخطيط والترجمات وحدود المساعد |
| `npm run typecheck` | فحص الأنواع |

لا يعمل `dist/index.html` بالنقر المزدوج؛ شغّله عبر `npm run preview` أو أي استضافة ثابتة.

## النشر المجاني على GitHub Pages

1. اجعل المستودع عامًا: Settings ← General ← Change visibility. الخطة المجانية في GitHub تشترط ذلك.
2. من Settings ← Pages اختر **GitHub Actions** مصدرًا للنشر.
3. من تبويب Actions شغّل «Test and deploy to GitHub Pages».

الرابط يكون `https://<اسم-الحساب>.github.io/wijha/`. المسارات نسبية وتستخدم `#`، فيعمل التحديث والروابط المباشرة دون خادم.

## للمحكمين

من شاشة الدخول اختر «تجربة التطبيق للمحكمين»، ثم «رحلتي»:

- **تقديم الحافلة 45 دقيقة**: يكشف التعارض ويقترح خطة ويعرض مقارنة قبل وبعد.
- **تقديمها 45 دقيقة أخرى** بعد الاعتماد: يرفض التطبيق لأن الموعد يصطدم باجتماع ثابت، ولا يختلق حلًا.

## البنية

```
src/lib/planner/      محرك التخطيط: القوالب، إعادة التخطيط، الاختبارات
src/lib/i18n/         القواميس الست بمفاتيح متطابقة يفحصها TypeScript
src/services/         واجهتا المساعد والصوت الجاهزتان للربط
src/routes/           الشاشات
src/components/       الشعار والتنقل والخط الزمني ومختبر إعادة التخطيط
src/data/             الصور والدليل المعرفي والمصادر
```

## ما يحتاج إلى ربط لاحقًا

| الوظيفة | الوضع الحالي | مكان الربط |
|---|---|---|
| الذكاء الاصطناعي | إجابات جاهزة من الخطة والدليل | `AssistantProvider` في `src/services/assistant.ts` |
| الصوت والميكروفون | يظهر تنبيه بأنه غير متصل | `SpeechProvider` في `src/services/speech.ts` |
| الحسابات | دخول تجريبي، ولا تُحفظ كلمة المرور | `signIn` في `src/components/AppProvider.tsx` |
| جدول الحملة | بيانات تجريبية | `src/lib/planner/templates.ts` |

مفاتيح الخدمات توضع في خادم وسيط، لا في كود الواجهة.

## الخصوصية

تُحفظ البيانات في متصفح المستخدم (localStorage) والصور في IndexedDB. لا يوجد خادم ولا مفاتيح سرية.

## المصادر والتراخيص

الصور من ويكيميديا كومنز، مع اقتصاص وتصغير:

| الصورة | المصور | الترخيص |
|---|---|---|
| [The Kaaba during Hajj](https://commons.wikimedia.org/wiki/File:The_Kaaba_during_Hajj.jpg) | Adli Wahid | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Mina's tents](https://commons.wikimedia.org/wiki/File:Mina%27s_tents.JPG) | Arisdp | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Mount Arafat](https://commons.wikimedia.org/wiki/File:Mount_Arafat(Jabal_ar-Ra%E1%B8%A5mah).jpg) | Edibiz | CC0 |
| [Al-Masjid An-Nabawi](https://commons.wikimedia.org/wiki/File:Al-Masjid_An-Nabawi_(Bird%27s_Eye_View).jpg) | Konevi | CC0 |

- الآية: البقرة 197، من [quran.com](https://quran.com/2/197).
- روابط الدليل: وزارة الحج والعمرة ووزارة الصحة. نصوص الدليل صياغة مختصرة للنموذج، وتحتاج إلى مراجعة جهة مختصة قبل أي استخدام فعلي.
- الخط: IBM Plex Sans Arabic، ترخيص SIL OFL 1.1.
- مواعيد الصلاة والحملة تقريبية وتجريبية.
- شعار وجهة ملك لأصحاب المشروع.
