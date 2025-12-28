# API مدیریت تیم

یک RESTful API برای مدیریت تیم‌ها با استفاده از **Role-Based Access Control (RBAC)** که با **Next.js 16** پیاده‌سازی شده است.

---

## معرفی پروژه

این API برای مدیریت کاربران، تیم‌ها و نقش‌ها طراحی شده است.
دسترسی به مسیرها با استفاده از معماری **RBAC** کنترل می‌شود.

---

## تکنولوژی‌ها

- Next.js 16 (App Router)
- TypeScript
- Prisma
- PostgreSQL (Neon Database)
- احراز هویت JWT با Cookie امن (HttpOnly)
- معماری RBAC

---

## احراز هویت

در این پروژه از **JWT ذخیره‌شده در Cookie از نوع HttpOnly** استفاده شده است.

پس از لاگین یا ثبت‌نام موفق، توکن به‌صورت خودکار توسط بک‌اند در Cookie ذخیره می‌شود.
در درخواست‌های محافظت‌شده، فقط کافی است کوکی‌ها ارسال شوند.

---

## بررسی سلامت API

### GET `/api/health`

بررسی اتصال API به دیتابیس.

---

## احراز هویت

### ثبت‌نام

**POST** `/api/auth/register`

```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "مهدی معروفی"
}
```

---

### ورود

**POST** `/api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

---

### دریافت اطلاعات کاربر جاری

**GET** `/api/auth/me`

```js
fetch("/api/auth/me", {
  credentials: "include"
});
```

---

### خروج

**POST** `/api/auth/logout`

---

## کاربران

### دریافت کاربران

**GET** `/api/user`

- ادمین: دریافت همه کاربران
- سایر نقش‌ها: کاربران تیم خودشان

---

## تخصیص نقش

### تغییر نقش کاربر

**PATCH** `/api/user/{userId}/role`

```json
{
  "role": "ADMIN"
}
```

نقش‌ها:
`ADMIN` ، `USER` ، `MANAGER`

---

## تخصیص تیم

### افزودن کاربر به تیم

**PATCH** `/api/user/{userId}/team`

```json
{
  "teamId": "team_id_here"
}
```

---

## تیم‌ها

### ایجاد تیم جدید

**POST** `/api/team`

فقط ادمین.

---

### حذف تیم

**DELETE** `/api/team/{teamId}`

فقط ادمین.

---


### نکته بسیار مهم (ارسال Cookie)

از آنجایی که احراز هویت با **JWT داخل Cookie (HttpOnly)** انجام می‌شود،
در **تمام درخواست‌های fetch یا axios** که شامل موارد زیر هستند،
باید حتماً این گزینه تنظیم شود:

```js
credentials: "include"
```

موارد الزامی:
- دریافت اطلاعات (GET)
- ارسال یا ویرایش اطلاعات (POST / PATCH / DELETE)

در صورت ست نکردن `credentials: "include"`، کوکی احراز هویت ارسال نمی‌شود
و درخواست با خطای **401 Unauthorized** مواجه خواهد شد.

---

## مثال مشترک Fetch (Common Fetch Example)

از آنجایی که احراز هویت با **JWT داخل Cookie (HttpOnly)** انجام می‌شود،
تمام درخواست‌های محافظت‌شده باید شامل `credentials: "include"` باشند.

### درخواست GET
```js
fetch("/api/user", {
  method: "GET",
  credentials: "include"
});
```

### درخواست POST / PATCH / DELETE
```js
fetch("/api/team", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    name: "Frontend Team",
    code: "FRONT-2024"
  })
});
```

> ⚠️ در صورت نبودن `credentials: "include"`، کوکی احراز هویت ارسال نمی‌شود
و درخواست با خطای **401 Unauthorized** مواجه خواهد شد.

---

## راه‌اندازی پروژه

### 1. کلون پروژه

```bash
git clone https://github.com/your-username/team-management-rbac-api.git
cd team-management-rbac-api
```

### 2. نصب وابستگی‌ها

```bash
pnpm install
```

### 3. تنظیم متغیرهای محیطی

فایل `.env` بسازید:

```env
DATABASE_URL=""
JWT_SECRET=""
```

### 4. اجرای Prisma

```bash
pnpm prisma generate
pnpm prisma migrate dev
```

### 5. اجرای پروژه

```bash
pnpm dev
```

API در آدرس زیر در دسترس است:

```
http://localhost:3000
```

---

## نکات امنیتی

- توکن JWT در Cookie امن (HttpOnly) ذخیره می‌شود
- جلوگیری از XSS
- کنترل سطح دسترسی با RBAC

---

## لایسنس

MIT

---
