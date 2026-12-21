# فلو — مدیریت هوشمند فرآیندها

یک محیط فارسی و راست‌چین برای طراحی فلوچارت و پیگیری وضعیت فرآیندها. رابط کاربری با React 19، TypeScript strict، Zustand persist، Tailwind CSS v4 و React Flow پیاده‌سازی شده است. پوشه `backend/` شامل API دات‌نت ۱۰ با تفکیک Domain / Application / Infrastructure / API، مدل دامنه و use caseهای CQRS است.

## اجرای رابط کاربری

```bash
npm install
npm run dev
```

## ساخت Production

```bash
npm run build
```

## اجرای API (نیازمند .NET 10 SDK)

```bash
dotnet run --project backend/src/ProcessFlow.Api
```

API در `/api/processes` شامل فهرست، دریافت، ایجاد، تغییر نام و ذخیره گراف فرآیند است؛ پایگاه‌داده توسعه SQLite بوده و در اجرای نخست ساخته می‌شود. مستندات OpenAPI در محیط Development از `/openapi/v1.json` در دسترس است.

## امکانات رابط

- بوم قابل جابه‌جایی، بزرگ‌نمایی، انتخاب چندگانه، اتصال گره‌ها، مینی‌مپ و چیدمان شبکه‌ای
- افزودن گره‌های شروع، اجرا، تصمیم، تأیید، انتظار و پایان؛ پنل جزئیات و وضعیت
- نمای جدولی، جستجو، KPI و به‌روزرسانی وضعیت درجا
- ذخیره محلی خودکار با Zustand، تم روشن/تاریک، ورود/خروج JSON و شبیه‌ساز پایه
