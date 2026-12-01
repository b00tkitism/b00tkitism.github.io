/**
 * تنظیمات مرکزی وب‌سایت رودی
 * ----------------------------------------------------------------
 * تمام آدرس‌ها و وضعیت انتشار فقط از همین فایل خوانده می‌شوند.
 * لینک‌های مشخص‌نشده باید null بمانند؛ در این حالت دکمه‌ها به‌صورت
 * «به‌زودی» و بدون لینک نمایش داده می‌شوند (هیچ لینک ساختگی ساخته نمی‌شود).
 */
export interface RudyWebsiteConfig {
  brand: {
    name: string;
    domain: string;
  };
  release: {
    phase: "closed-beta" | "public-beta" | "stable";
    requiresApproval: boolean;
  };
  links: {
    androidDownload: string | null;
    iosDownload: string | null;
    webApp: string | null;
    betaRegistrationBot: string | null;
    developerDocs: string | null;
    supportRudy: string;
    supportTelegram: string;
  };
  availability: {
    android: boolean;
    ios: boolean;
    web: boolean;
  };
  /** شناسه‌های رسمی برای نمایش متنی */
  handles: {
    rudy: string;
    /** املای این شناسه باید پیش از انتشار بررسی شود. */
    telegram: string;
  };
}

export const site: RudyWebsiteConfig = {
  brand: {
    name: "رودی",
    domain: "rudy.chat",
  },
  release: {
    phase: "public-beta",
    requiresApproval: true,
  },
  links: {
    androidDownload: null, // TODO: آدرس دانلود مستقیم
    iosDownload: null, // وضعیت انتشار iOS هنوز قطعی نیست
    webApp: null, // TODO: آدرس نسخه وب
    betaRegistrationBot: null, // TODO: آدرس ربات درخواست عضویت در تلگرام
    developerDocs: null, // TODO: آدرس مستندات توسعه‌دهندگان
    supportRudy: "https://rudy.chat/rudy",
    supportTelegram: "https://t.me/RudyMessengwe",
  },
  availability: {
    android: true,
    ios: false,
    web: true,
  },
  handles: {
    rudy: "@rudy",
    telegram: "@RudyMessengwe",
  },
};

export const phaseLabel: Record<RudyWebsiteConfig["release"]["phase"], string> = {
  "closed-beta": "بتای بسته",
  "public-beta": "بتای عمومی",
  stable: "نسخه رسمی",
};

export const isBeta = site.release.phase !== "stable";
