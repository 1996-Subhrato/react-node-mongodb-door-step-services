# DriveGuard Insurance — Project Overview

## Application Identity
- **Name**: DriveGuard Insurance (package name: `insurance`)
- **Domain**: Vehicle Insurance Management (Car & Bike)
- **Architecture**: Monolithic MVC (Node.js + Express + EJS + MySQL)
- **Entry Point**: `app.js`
- **Default Port**: 3000

---

## Business Summary
DriveGuard Insurance is a full-stack vehicle insurance web application that provides:
1. **Public-facing portal** — Landing page, vehicle insurance quotation wizard (multi-step stepper form), premium calculation, plan selection, payment (Razorpay + Dummy), and policy generation with PDF.
2. **Customer portal** — OTP-based email login, dashboard (view policies, policy details, renewal flow, claims management, profile, change password).
3. **Admin portal** — Email/password JWT login, dashboard with stats, CRUD management for Brands/Models/Variants, policy listing, claims workflow management (5-stage pipeline), change password.

---

## Technology Stack

| Layer          | Technology                         |
|----------------|------------------------------------|
| Runtime        | Node.js (CommonJS modules)         |
| Framework      | Express 5.x                        |
| Templating     | EJS 5.x                            |
| Database       | MySQL 2 (mysql2/promise, pool)     |
| CSS Framework  | Tailwind CSS (CDN — `cdn.tailwindcss.com`) |
| Custom CSS     | `public/css/style.css` (Inter font, animations) |
| Auth           | JWT (jsonwebtoken) + httpOnly cookies |
| Password Hash  | bcryptjs                           |
| Payments       | Razorpay (test mode) + Dummy simulation |
| Email          | Nodemailer (Gmail SMTP)            |
| PDF            | PDFKit                             |
| File Upload    | Multer                             |
| Logging        | Morgan                             |
| UI Libraries   | Font Awesome 6, Tom Select 2.2, SweetAlert2 |
| Dev Tool       | Nodemon                            |

---

## Two-Role System
| Role     | Auth Method          | Cookie Name    | Middleware           |
|----------|---------------------|---------------|----------------------|
| Admin    | Email + Password → JWT | `token`       | `authMiddleware.js`  |
| Customer | Email → OTP → JWT    | `user_token`  | `userAuthMiddleware.js` |

---

## Project File Count Summary

| Directory     | Files | Purpose                          |
|---------------|-------|----------------------------------|
| `/config`     | 1     | Database pool config             |
| `/controllers`| 14    | Business logic handlers          |
| `/middleware`  | 2     | Auth guards                      |
| `/models`      | 7     | Database ORM-like data layer     |
| `/routes`      | 5     | Route definitions                |
| `/utils`       | 6     | JWT, password, PDF, email, upload |
| `/views`       | 20    | EJS templates (12 user + 8 admin) |
| `/views/partials` | 5  | Reusable layout parts            |
| `/public/css`  | 1     | Custom stylesheet                |
| `/public/js`   | 7     | Client-side scripts              |
| `/public/images` | 3   | Static assets                    |
| `/scripts`     | 2     | DB migration/utility scripts     |

---

## Core Business Flows

### 1. New Policy Purchase Flow
```
Landing Page → Select Car/Bike → Vehicle Form (7-step stepper) →
  Step 1: Brand Selection
  Step 2: Model Selection  
  Step 3: Year, Fuel, City, Claim History
  Step 4: Premium Calculation → Plan Selection + Add-ons
  Step 5: Customer Details (name, email, mobile, address)
  Step 6: Payment (Razorpay/Dummy)
  Step 7: Policy Generation → PDF + Email → Success Page
```

### 2. Customer Dashboard Flow
```
OTP Login → Dashboard (policies list via AJAX) → 
  View Policy Details | Renew Policy | Raise Claim | Profile | Change Password
```

### 3. Admin Management Flow
```
Login → Dashboard (stats + recent items) → 
  Brands CRUD | Models CRUD | Variants CRUD | Policies List | Claims Workflow
```

### 4. Claims Workflow (5-Stage Pipeline)
```
User: Submit Claim → 
Admin: Move to Review → Verify Docs → Approve Payout (90%) → Process Payout (Mark Paid)
At any stage: Admin can Reject with reason
```

### 5. Policy Renewal Flow
```
User Dashboard → Expiring/Expired Policy → Renew → 
  Recalculate Premium → Payment → New Policy (linked to parent)
```

---

## Environment Variables
| Key                   | Purpose                      |
|-----------------------|------------------------------|
| `DB_HOST`             | MySQL host                   |
| `DB_USER`             | MySQL user                   |
| `DB_PASS`             | MySQL password               |
| `APP_DB_NAME`         | Database name                |
| `JWT_SECRET`          | JWT signing secret           |
| `SESSION_SECRET`      | Express session secret       |
| `PORT`                | Server port (default: 3000)  |
| `RAZORPAY_KEY_ID`     | Razorpay test key ID         |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key          |
| `EMAIL_USER`          | Gmail address for SMTP       |
| `EMAIL_PASS`          | Gmail app password           |
