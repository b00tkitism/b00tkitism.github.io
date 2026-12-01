/** نقشه سایت — ترتیب، عنوان و توضیحات هر صفحه */
export interface RouteInfo {
  path: string;
  title: string;
  description: string;
}

export const routes = {
  home: { path: "/", title: "رودی", description: "رودی، پیام‌رسانی سریع و روان؛ قابل استفاده از طریق اینترنت و شبکه ملی اطلاعات، بدون نیاز به فیلترشکن." },
  download: { path: "/download/", title: "دریافت رودی", description: "دانلود مستقیم رودی، نسخه وب و شرایط ایجاد حساب در دوره بتای عمومی." },
  beta: { path: "/beta/", title: "بتای عمومی", description: "مزایا، مراحل درخواست و شرایط عضویت در بتای عمومی رودی." },
  premium: { path: "/premium/", title: "رودی پرمیوم", description: "اشتراک پرمیوم رودی و شرایط پرمیوم رایگان کاربران بتای عمومی." },
  developers: { path: "/developers/", title: "توسعه‌دهندگان", description: "پلتفرم ربات‌های رودی برای توسعه خدمات تعاملی و ابزارهای کاربردی." },
  about: { path: "/about/", title: "درباره رودی", description: "رودی، پیام‌رسانی مستقل که توسط تیمی متخصص در نرم‌افزار، شبکه و زیرساخت توسعه می‌یابد." },
  news: { path: "/news/", title: "اخبار و اطلاعیه‌ها", description: "اطلاعیه‌ها، انتشار نسخه‌ها و به‌روزرسانی‌های رودی." },
  faq: { path: "/faq/", title: "سؤالات متداول", description: "پاسخ سؤالات رایج درباره دسترسی، دانلود، بتای عمومی، پرمیوم و اطلاعات کاربران رودی." },
  privacy: { path: "/privacy/", title: "حریم خصوصی", description: "سیاست جمع‌آوری، پردازش، نگهداری و حذف داده‌ها در رودی." },
  terms: { path: "/terms/", title: "قوانین استفاده", description: "شرایط استفاده از رودی." },
  support: { path: "/support/", title: "پشتیبانی", description: "کانال‌های رسمی ارتباط با رودی." },
} satisfies Record<string, RouteInfo>;

export type RouteKey = keyof typeof routes;

export const primaryNav: RouteKey[] = ["beta", "premium", "developers", "about"];

export const footerNav: { title: string; items: ({ route: RouteKey } | { label: string; link: "webApp" })[] }[] = [
  { title: "محصول", items: [{ route: "download" }, { label: "نسخه وب", link: "webApp" }, { route: "premium" }, { route: "beta" }] },
  { title: "مجموعه", items: [{ route: "about" }, { route: "news" }, { route: "developers" }, { route: "support" }] },
  { title: "اطلاعات", items: [{ route: "faq" }, { route: "privacy" }, { route: "terms" }] },
];
