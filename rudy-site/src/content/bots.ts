/**
 * ربات‌ها و رسانه‌های معرفی‌شده.
 * فقط موارد تأییدشده (verified: true) در سایت نمایش داده می‌شوند.
 */
export interface FeaturedBot { name: string; handle: string; description: string; verified: boolean }

export const featuredBots: FeaturedBot[] = [
  { name: "Inbox | پیام ناشناس", handle: "@inbox", description: "ارسال و دریافت پیام ناشناس با لینک اختصاصی؛ تأییدشده توسط تیم رسمی توسعه ربات‌های رودی.", verified: true },
];

