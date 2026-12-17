import { TestScenario, BugReport, SubscriptionPlan } from "../types";

export const INITIAL_TESTS: TestScenario[] = [
  {
    id: "test-1",
    title: "تست رگرسیون پرداخت آنلاین (درگاه شتاب)",
    type: "regression",
    status: "success",
    duration: "۴۵ ثانیه",
    lastRun: "۵ دقیقه پیش",
    author: "سارا احمدی (QA)",
    steps: [
      { id: "s1", action: "ورود", target: "صفحه سبد خرید", value: "کاربر تایید شده" },
      { id: "s2", action: "کلیک", target: "دکمه پرداخت نهایی", value: "درگاه بانکی" },
      { id: "s3", action: "بررسی", target: "رسید موفقیت تراکنش", value: "وضعیت 200" }
    ]
  },
  {
    id: "test-2",
    title: "تست جریان ورود کاربر و احراز هویت دوفاکتوره",
    type: "smoke",
    status: "failed",
    duration: "۳۲ ثانیه",
    lastRun: "۱۲ دقیقه پیش",
    author: "رضا کریمی",
    steps: [
      { id: "s1", action: "وارد کردن", target: "فیلد ایمیل", value: "test@testsaas.ir" },
      { id: "s2", action: "وارد کردن", target: "فیلد رمز عبور", value: "••••••••" },
      { id: "s3", action: "کلیک", target: "دکمه ورود", value: "تایم‌اوت در دریافت پیامک OTP" }
    ]
  },
  {
    id: "test-3",
    title: "تست بارگذاری API کاتالوگ محصولات (نسخه v2)",
    type: "api",
    status: "success",
    duration: "۱۲ ثانیه",
    lastRun: "۱ ساعت پیش",
    author: "تیم اتوماسیون",
    steps: [
      { id: "s1", action: "ارسال GET", target: "/api/v2/products", value: "پارامتر limit=50" },
      { id: "s2", action: "اعتبارسنجی", target: "اسکیما JSON", value: "بدون خطای نوع داده" }
    ]
  },
  {
    id: "test-4",
    title: "تست واکنش‌گرایی صفحه داشبورد در سایز موبایل",
    type: "ui",
    status: "success",
    duration: "۵۸ ثانیه",
    lastRun: "۳ ساعت پیش",
    author: "سارا احمدی",
    steps: [
      { id: "s1", action: "تغییر سایز", target: "Viewport", value: "375x812px" },
      { id: "s2", action: "بررسی", target: "منوی همبرگری", value: "باز شدن کشو بدون اسکرول افقی" }
    ]
  }
];

export const INITIAL_BUGS: BugReport[] = [
  {
    id: "bug-1",
    testId: "test-2",
    title: "خطای تایم‌اوت سرور در دریافت کد یکبار مصرف OTP",
    severity: "critical",
    screenshotUrl: "/__l5e/assets-v1/37676bb5-fabf-42e6-97a0-a98cdbd1de16/prototype-workplace.jpg",
    status: "open",
    timestamp: "۱۲ دقیقه پیش"
  },
  {
    id: "bug-2",
    testId: "test-5",
    title: "مغایرت نرخ ارز در سبد خرید چندارزی بین‌المللی",
    severity: "high",
    screenshotUrl: "/__l5e/assets-v1/223c68d9-64db-4c3c-a572-34b853d2ec54/prototype-commerce.jpg",
    status: "in_review",
    timestamp: "۲ ساعت پیش"
  },
  {
    id: "bug-3",
    testId: "test-6",
    title: "تاخیر در رندر شدن نمودار میله‌ای داشبورد مالی",
    severity: "medium",
    screenshotUrl: "/__l5e/assets-v1/37676bb5-fabf-42e6-97a0-a98cdbd1de16/prototype-workplace.jpg",
    status: "resolved",
    timestamp: "دیروز"
  }
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "starter",
    planName: "پلن پایه (Starter)",
    price: 49,
    currency: "دلار",
    period: "ماهانه",
    testLimit: "تا ۵۰۰ تست در ماه",
    features: [
      "تست‌های خودکار رگرسیون",
      "گزارش‌گیری خودکار اسکرین‌شات خطا",
      "پشتیبانی ایمیلی استاندارد",
      "۱ کاربر همکار"
    ],
    popular: false
  },
  {
    id: "pro",
    planName: "پلن حرفه‌ای (Pro)",
    price: 149,
    currency: "دلار",
    period: "ماهانه",
    testLimit: "تست‌های نامحدود و موازی (Parallel)",
    features: [
      "اجرای موازی تست‌ها روی ۵ مرورگر",
      "هوش مصنوعی تحلیلگر خطا",
      "گزارش‌های پیشرفته و تست API",
      "یکپارچه‌سازی با جیرا و گیت‌هاب",
      "پشتیبانی آنلاین اولویت‌دار"
    ],
    popular: true
  },
  {
    id: "enterprise",
    planName: "پلن سازمانی (Enterprise)",
    price: 499,
    currency: "دلار",
    period: "ماهانه",
    testLimit: "تست‌های نامحدود اختصاصی",
    features: [
      "سرورهای اختصاصی ایزوله",
      "SLA تضمین شده ۹۹.۹٪",
      "مدیر موفقیت اختصاصی (CSM)",
      "امنیت پیشرفته SSO و SAML",
      "سفارشی‌سازی کامل سناریوها"
    ],
    popular: false
  }
];

export const FAQ_ITEMS = [
  {
    q: "آیا برای کار با TestSaaS به دانش برنامه‌نویسی نیاز است؟",
    a: "خیر! طراح تست بصری TestSaaS به شما اجازه می‌دهد سناریوها را با چند کلیک و به صورت گرافیکی بسازید."
  },
  {
    q: "تست‌های موازی (Parallel Testing) چگونه سرعت را افزایش می‌دهند؟",
    a: "با اجرای همزمان سناریوها روی چندین مرورگر و دستگاه ابری مختلف، زمان اجرای کل تست‌ها تا ۸۰٪ کاهش می‌یابد."
  },
  {
    q: "چگونه درخواست خرید پلن تأیید می‌شود؟",
    a: "پس از ثبت درخواست از طریق پنل، تیم فروش و مالی ما درخواست شما را بررسی کرده و ظرف کمتر از ۲ ساعت پلن را فعال می‌کنند."
  },
  {
    q: "آیا امکان اتصال به ابزارهای CI/CD مانند GitHub Actions وجود دارد؟",
    a: "بله، TestSaaS دارای Webhook و CLI اختصاصی برای اتصال مستقیم به پایپ‌لاین‌های توسعه شماست."
  }
];
