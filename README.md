# Playwright Automation Framework

<div dir="rtl">

مشروع أتوميشن كامل بـ **Playwright + TypeScript** يغطي:

| النوع | الموقع | عدد الاختبارات تقريباً |
|---|---|---|
| UI Testing | [SauceDemo](https://www.saucedemo.com) | ~50 |
| API Testing | [Restful-Booker](https://restful-booker.herokuapp.com) | 14 |

## ⚡ التشغيل بأسرع طريقة

1. نزّلي **Node.js (LTS)** من https://nodejs.org وثبّتيه (مرة وحدة بس).
2. فكّي الضغط عن المجلد.
3. **ويندوز:** دبل كليك على `run.bat`
   **ماك / لينكس:** افتحي Terminal بالمجلد واكتبي `bash run.sh`
4. أول مرة رح ينزّل الباكجات والمتصفحات (بدها نت، تقريباً 5 دقايق).
5. رح تطلعلك قائمة، اختاري:
   - **2** إذا بدك تشوفي المتصفح وهو بيشتغل قدامك 👀
   - **3** للـ UI Mode التفاعلي (أحلى خيار للعرض: بتختاري التست وبتشوفي كل خطوة)
   - **1** لتشغيل كل شي بسرعة

بعد ما يخلص التشغيل، التقرير بيفتح لحاله بالمتصفح.

## 🧪 الأوامر يدوياً (من Terminal)

```bash
npm install
npx playwright install

npm test                    # UI (Chrome) + API
npm run test:headed         # تشوفي المتصفح وهو شغال
npm run test:ui             # UI Mode التفاعلي
npm run test:smoke          # Smoke بس
npm run test:regression     # Regression
npm run test:api            # API بس
npm run test:cross-browser  # Chrome + Firefox + Safari
npm run test:mobile         # موبايل (Pixel 5)
npm run report              # فتح آخر تقرير
npm run codegen             # تسجيل تست جديد بالماوس
```

تشغيل تست واحد: `npx playwright test tests/ui/login.spec.ts --headed`

## 📁 هيكل المشروع

```
├── api/                    # API client (BookingApi)
├── fixtures/               # Custom fixtures (loggedInPage, page objects)
├── pages/                  # Page Object Model
│   ├── components/Header.ts
│   ├── LoginPage.ts  InventoryPage.ts  ProductPage.ts
│   ├── CartPage.ts   CheckoutPage.ts
├── test-data/              # users, products, messages, booking builder
├── tests/
│   ├── ui/
│   │   ├── login.spec.ts                 # إيجابي + سلبي data-driven + logout + security
│   │   ├── inventory.spec.ts             # عرض المنتجات، الترتيب ×4، السلة، التفاصيل
│   │   ├── cart.spec.ts                  # إضافة/حذف، reload، continue shopping
│   │   ├── checkout.spec.ts              # validation، حساب الضريبة والمجموع، إتمام الطلب
│   │   ├── e2e-purchase.spec.ts          # رحلة كاملة بخطوات + screenshots
│   │   ├── special-users.spec.ts         # اكتشاف bugs حقيقية (problem_user)
│   │   ├── network-and-performance.spec.ts # mocking، 5xx، زمن التحميل
│   │   └── accessibility.spec.ts         # فحص axe (تقرير فقط)
│   └── api/booking.spec.ts               # CRUD كامل + auth + negative
├── utils/helpers.ts
├── playwright.config.ts
├── .github/workflows/playwright.yml      # CI على GitHub Actions
├── run.bat / run.sh                      # تشغيل بضغطة
```

## 🏷️ Tags

`@smoke` `@regression` `@e2e` `@api` `@performance` `@a11y` `@bug`
مثال: `npx playwright test --grep @smoke`

## 📊 التقارير والنتائج

كلها بمجلد `reports/`:
- `reports/html/` تقرير HTML تفاعلي (خطوات، screenshots، فيديو، trace)
- `reports/junit.xml` لأدوات CI / Jira
- `reports/results.json`
- عند الفشل: **Screenshot + Video + Trace** تلقائياً. افتحي الـ trace من التقرير لتشوفي كل خطوة (DOM، network، console).

## ℹ️ ملاحظات

- اختبارات `special-users` مكتوبة بـ `test.fail()` لأنها بتكشف bugs موجودة عن قصد بالموقع، فبتظهر **expected to fail** (يعني الأتوميشن مسك البق ✅).
- اختبارات الـ Accessibility للتقرير بس وما بتفشّل التشغيل، النتائج بالـ annotations والـ attachments.
- Restful-Booker سيرفر مجاني وأحياناً بطيء أو بيوقع، إذا فشلت تستات الـ API فجأة جربي كمان مرة.
- لتغيير الموقع: `BASE_URL=https://... npm test` أو عدّلي `playwright.config.ts`.

## ✍️ إضافة تست جديد

```ts
import { test, expect } from '../../fixtures/test-fixtures';

test('my new test', { tag: '@regression' }, async ({ loggedInPage, header }) => {
  await loggedInPage.addToCart('Sauce Labs Onesie');
  await header.expectCartCount(1);
});
```

</div>
