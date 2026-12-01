# وب‌سایت رودی

وب‌سایت معرفی رودی برای دوره بتای عمومی — Astro + TypeScript + GSAP (ScrollTrigger، MotionPath، DrawSVG).
همه فونت‌ها، تصاویر و اسکریپت‌ها محلی هستند؛ سایت به هیچ CDN یا سرویس خارجی وابسته نیست.

## اجرا

```bash
npm install
npm run dev          # توسعه
npm run build        # خروجی در ../rudy (زیرمسیر /rudy)
BASE=/ OUT_DIR=dist npm run build   # برای میزبانی روی ریشه دامنه rudy.chat
```

## ساختار

| مسیر | محتوا |
|---|---|
| `src/config/site.ts` | **همه لینک‌ها و وضعیت انتشار** (`RudyWebsiteConfig`). لینک مشخص‌نشده = `null` → دکمه «به‌زودی» بدون لینک |
| `src/config/routes.ts` | نقشه سایت، عنوان و توضیحات هر صفحه، منوها |
| `src/content/` | تمام متن‌ها: صفحه اصلی، مزایای بتا، FAQ، اخبار، حریم خصوصی، ربات‌ها |
| `src/scenes/*` | صحنه‌های صفحه اصلی (hero, accessibility, experience, calls, beta, bots, about, download) |
| `src/scripts/home.ts` | کارگردانی حرکتی صفحه اصلی (دسکتاپ / موبایل / کاهش حرکت جدا) |
| `src/scripts/common.ts` | ناوبری، منوی موبایل، انیمیشن‌های عمومی صفحات جانبی |
| `src/components/mascot/` | شخصیت رودی، پاپیون، ربات، سرورها و هدست — بُرداری‌شده از فایل‌های اصلی با اجزای جدا برای انیمیشن |
| `src/assets/screens`, `src/assets/ui` | اسکرین‌شات‌های اصلی و برش‌های لایه‌ای رابط کاربری (خروجی AVIF/WebP خودکار) |
| `src/assets/art` | فایل‌های اصلی تصویرسازی |

## موارد باز پیش از انتشار

- مقداردهی `androidDownload`، `webApp`، `betaRegistrationBot`، `developerDocs` در `site.ts`
- `supportRudy` فعلاً `https://rudy.chat/rudy` فرض شده است — بررسی شود
- املای شناسه تلگرام (`@RudyMessengwe`) بررسی شود
- متن نهایی حریم خصوصی (`privacyApproved` در `content/security.ts`) و قوانین استفاده
- تاریخ اطلاعیه‌ها در `content/news.ts`
