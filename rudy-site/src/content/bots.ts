/**
 * ربات‌ها و رسانه‌های معرفی‌شده.
 * فقط موارد تأییدشده (verified: true) در سایت نمایش داده می‌شوند.
 */
export interface FeaturedBot { name: string; handle: string; description: string; verified: boolean }

export const featuredBots: FeaturedBot[] = [
  { name: "Inbox | پیام ناشناس", handle: "@inbox", description: "ارسال و دریافت پیام ناشناس با لینک اختصاصی؛ تأییدشده توسط تیم رسمی توسعه ربات‌های رودی.", verified: true },
];

export const platformFeatures = [
  { title: "دکمه‌های تعاملی", body: "دکمه‌های Inline زیر پیام برای انجام عملیات بدون خروج از گفت‌وگو." },
  { title: "پروفایل ربات", body: "معرفی، نام کاربری و توضیحات ربات در صفحه پروفایل." },
  { title: "مدیریت گروه و کانال", body: "ربات‌ها می‌توانند به گروه‌ها و کانال‌ها اضافه شوند و آن‌ها را مدیریت کنند." },
  { title: "لینک‌های شروع", body: "لینک‌های اختصاصی برای شروع گفت‌وگو با پارامتر مشخص." },
];
