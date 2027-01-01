# العب واتعلّم — Quran Heaven Games

موقع ألعاب تعليمية للأطفال بالعربي والإنجليزي، مع تسجيل برقم واتساب ولي الأمر وسجل للإعلان لاحقًا.

- **الموقع:** https://quran-heaven-games.pages.dev
- **لوحة التسجيلات:** https://quran-heaven-games.pages.dev/admin
- **API (Worker):** https://qhg-api.mohamedelkhodary16.workers.dev

## البنية

| الجزء | فين | إيه اللي فيه |
|---|---|---|
| الواجهة | Cloudflare Pages — مشروع `quran-heaven-games` | `site/index.html`, `site/styles.css`, `site/app.js`, `site/admin.html` |
| المنطق والسجل | Cloudflare Worker — `qhg-api` | `worker.js` (بنك الأسئلة، الإجابات، التصحيح، النقاط، التسجيل، لوحة الإدارة) |
| قاعدة البيانات | Cloudflare KV — `kids-games-registry` | `p:<id>` لاعب، `ph:<رقم>` فهرس الأرقام، `r:<id>` جولة مؤقتة، `bk:<يوم>` نسخة احتياطية |

المحتوى والإجابات الصحيحة موجودة في `worker.js` فقط، والمتصفح ما بيستلمش الإجابة قبل ما الطفل يجاوب، والتصحيح والنقاط بيتحسبوا على السيرفر.

## النشر

```bash
npm install
# 1) الواجهة
npx wrangler pages deploy site --project-name=quran-heaven-games --branch=main
# 2) الـWorker (يحتاج توكن Cloudflare في متغير البيئة CLOUDFLARE_API_TOKEN)
curl -X PUT "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/workers/scripts/qhg-api" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -F 'metadata={"main_module":"worker.js","compatibility_date":"2026-01-01","bindings":[{"type":"kv_namespace","name":"KV","namespace_id":"40495233152742b8b1087d2196e07138"}]};type=application/json' \
  -F "worker.js=@worker.js;type=application/javascript+module"
```

بعد أي تعديل على `worker.js` انشر ثم استنى ٥–١٠ ثواني قبل الاختبار (النشر بياخد لحظة لحد ما ينتشر).

## الأسرار

كلمة مرور لوحة `/admin` (المستخدم `admin`) متخزنة في خزنة Instinct باسم «Quran Heaven Games — لوحة التسجيلات (admin)»، وفي الكود نسخة مشفّرة (SHA-256) بس.

## النسخ الاحتياطي

- الكود: الريبو ده + أرشيف على الدرايف في فولدر المشروع.
- البيانات: سجل التسجيلات (KV) بيتصدّر من `/api/admin/list` أو CSV من لوحة `/admin`، والنسخة الحالية على الدرايف.
- حساب Cloudflare على الخطة المجانية وصل لحد أقصى ٥ cron triggers، فالمزامنة التلقائية مرتين يوميًا محتاجة وكيل مجدول أو Apps Script (مش متظبطة لحد دلوقتي).

## حقوق

© Mohamed Hussein — Dr Greenish · أكاديمية جنة القرءان. كل الحقوق محفوظة.
