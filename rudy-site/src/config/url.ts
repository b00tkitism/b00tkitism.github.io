import { site } from "./site";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** آدرس داخلی با در نظر گرفتن base (برای میزبانی در زیرمسیر) */
export const href = (path: string) => `${base}${path.startsWith("/") ? path : `/${path}`}`;

/** آدرس کانونیکال روی دامنه اصلی */
export const canonical = (path: string) => `https://${site.brand.domain}${path}`;
