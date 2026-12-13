# 🛠️ CareCall — On-Demand Door Step Services Platform

[![Node.js Version](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.9-brightgreen.svg)](https://www.mongodb.com/)
[![Security Audit](https://img.shields.io/badge/Security%20Audit-32%2F32%20Passed-success.svg)](#-security-audit--loopholes-remediated)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](https://opensource.org/licenses/ISC)

CareCall is a production-grade, secure, and reliable full-stack **MERN** on-demand doorstep service marketplace. It connects homeowners and customers with verified local service professionals (electricians, plumbers, house cleaners, appliance repair technicians, etc.), managed via an administrative console.

---

## 📋 Table of Contents
- [Architecture Overview](#-architecture-overview)
- [Key Features by Role](#-key-features-by-role)
- [Technology Stack](#-technology-stack)
- [Security Audit & Loopholes Remediated](#-security-audit--loopholes-remediated)
- [Project Directory Structure](#-project-directory-structure)
- [Environment Configuration](#-environment-configuration)
- [Installation & Quickstart](#-installation--quickstart)
- [API Reference](#-api-reference)
- [Automated Security Test Suite](#-automated-security-test-suite)
- [Contributing & Code Standards](#-contributing--code-standards)

---

## 🏗️ Architecture Overview

The application follows a **Decoupled Full-Stack Architecture** adhering to clean separation of concerns:

```
┌────────────────────────────────────────────────────────┐
│                   React 18 SPA (Vite)                  │
│   React Router v6 │ Axios Client │ React Hook Form    │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP / JSON (Bearer Token)
┌───────────────────────────▼────────────────────────────┐
│                    Express.js Backend                  │
│  Helmet │ CORS │ Rate Limiter │ Auth & Validation MW   │
├────────────────────────────────────────────────────────┤
│             Modular Express Routers & Controllers      │
│     Admin Routes │ User Routes │ Partner Routes        │
├────────────────────────────────────────────────────────┤
│                   Data Access Layer                    │
│      MongoDB Driver (Connection Pooling)               │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                 MongoDB Database (CareCall)            │
│  Admins │ Users │ Partners │ Categories │ Bookings     │
└────────────────────────────────────────────────────────┘
```

---

## 👥 Key Features by Role

### 1. 🌐 Public Customer Portal
- **Service Catalog**: Browse hierarchical service categories (e.g., Home Maintenance, Cleaning, Appliance Care) and specialized subcategories.
- **Provider Showcase**: Inspect active service partners with hourly pricing, working hours, and contact ratings.
- **Responsive Layout**: Designed with fluid CSS and Bootstrap grid for mobile and desktop viewports.

### 2. 👤 Customer / User Portal
- **Secure Authentication**: Bcrypt-encrypted password registration and stateless JWT authentication.
- **Profile Management**: Update profile details, change passwords, and upload profile pictures with mime/size validation.
- **Slot Booking Engine**: Select target service dates and hourly time slots with real-time conflict checking.
- **Order Management ("My Orders")**: Track current and historical service bookings with partner contact details and status updates.
- **Zero-Bypass Password Recovery**: Secure server-generated OTP email verification flow with replay attack prevention.

### 3. 💼 Service Partner / Provider Portal
- **Partner Registration & Vetting**: Sign up with geographical assignment (State & City), category specialization, working hours, and base pricing.
- **Availability Schedule**: Dynamic hourly slot generation (`generateHourlySlots`) that cross-references active bookings.
- **Booking Management**: View assigned customer bookings and update order status (`Completed` / `Canceled`) with strict IDOR protections.
- **Account Controls**: Profile editing and secure OTP-assisted password recovery.

### 4. 🛡️ Administrative Portal
- **Analytics & Oversight**: View all registered partners, customers, and active bookings across the platform.
- **Catalog Lifecycle Management**: Complete CRUD controls for categories and subcategories with cascade deletion protection.
- **Geographic Hierarchy**: Add, view, and manage States and Cities with relational integrity checks.
- **Partner Moderation**: Toggle service partner status (`Active` / `In-active`) or remove accounts.
- **Protected Administrator Bootstrap**: Rogue admin registration prevention requiring existing admin credentials.

---

## 💻 Technology Stack

| Layer | Technologies | Description |
|---|---|---|
| **Frontend** | React 18, Vite 5, React Router v6 | High-performance SPA with lazy-loaded code-splitting |
| **UI Components** | React Bootstrap, Bootstrap 5, React Icons | Modern responsive components and styling |
| **Forms & State** | React Hook Form, React Toastify | High-performance uncontrolled forms & instant notifications |
| **Backend Runtime** | Node.js (v18+), Express 4.21 | Modular, event-driven REST API server |
| **Database** | MongoDB 6.x / Native Driver | Document database with native aggregation pipelines |
| **Security & Auth**| JWT (`jsonwebtoken`), `bcryptjs`, `helmet` | Stateless token auth, Bcrypt salt=10, secure headers |
| **Traffic Defense**| `express-rate-limit`, `cors` | Brute-force throttling and strict origin validation |
| **File Processing**| `express-fileupload`, `path` | MIME type whitelist, file size limit (5MB), unique safe filenames |
| **Messaging** | `nodemailer` | Server-side OTP dispatch via SMTP with dev fallback |

---

## 🔒 Security Audit & Loopholes Remediated

During the architectural security audit, several vulnerabilities were identified, exploited in controlled analysis, and permanently remediated:

| # | Vulnerability Category | Risk / Impact | Status | Remediation Details |
|---|---|---|---|---|
| **1** | **Hardcoded Secrets & API Keys** | Critical | **RESOLVED** | Migrated `JWT_SECRET`, database connection URIs, SMTP credentials, and API keys to environment variables (`.env`). Added `.env.example` templates. |
| **2** | **Broken Access Control (RBAC)** | Critical | **RESOLVED** | Enforced strict `role` claims in JWT tokens (`admin`, `user`, `partner`). Auth middlewares now verify signature AND role match before granting endpoint access. |
| **3** | **Unauthenticated Admin Creation** | Critical | **RESOLVED** | Secured `POST /manage-admin`. Only authenticated admins can create additional admins (initial bootstrap permitted only when admin collection count is zero). |
| **4** | **Plaintext Password Storage** | Critical | **RESOLVED** | Replaced plaintext DB storage with `bcryptjs` (salt rounds = 10). Added automatic transparent hashing migration for existing records upon login. |
| **5** | **Password Reset Bypass (Client OTP)** | Critical | **RESOLVED** | Removed client-supplied OTP generation. Server now cryptographically generates 6-digit OTPs (`crypto.randomInt`), enforces a 10-minute TTL, and strictly requires verified OTP state before allowing password resets. |
| **6** | **Insecure Direct Object Reference (IDOR)** | High | **RESOLVED** | Bound partner order updates (`/change-status-complete/:id`, `/change-status-cancle/:id`) to `req.partnerInfo.id`. Partners can no longer modify bookings assigned to other providers. |
| **7** | **Arbitrary File Upload & Path Traversal** | High | **RESOLVED** | Implemented `processUploadedPhoto` helper: verifies file existence, enforces 5MB limit, validates whitelist of image extensions (`.png`, `.jpg`, `.jpeg`, `.webp`), and generates collision-resistant random filenames. |
| **8** | **Malformed ObjectId Server Crashing (DoS)** | Medium | **RESOLVED** | Integrated `isValidObjectId` validation on all route parameters. Rejects malformed IDs with `400 Bad Request` instead of throwing unhandled `BSONError` server crashes. |
| **9** | **Booking Race Condition / Double Booking** | Medium | **RESOLVED** | Added atomic conflict-checking during `AddBookingDetails`. Rejects duplicate slot bookings on the same date with `409 Conflict`. |
| **10** | **Brute-Force & Denial of Service** | Medium | **RESOLVED** | Added `helmet` security headers (XSS, MIME-sniffing, clickjacking protection) and `express-rate-limit` on all authentication and password-reset endpoints. |

---

## 📁 Project Directory Structure

```
Door_Step_Service/
├── .gitignore                      # Production git ignore configuration
├── README.md                       # Master project documentation
├── ERD.png                         # Entity-Relationship diagram
├── api/                            # Express.js REST API
│   ├── .env                        # Private environment variables (gitignored)
│   ├── .env.example                # Environment variables template
│   ├── app.js                      # Express application entry point
│   ├── package.json                # Backend dependencies and scripts
│   ├── test_suite.js               # 32-assertion automated security test suite
│   ├── config/
│   │   └── connection.js           # MongoDB native client pool configuration
│   ├── controllers/
│   │   ├── adminController.js      # Admin business logic & moderation
│   │   ├── userController.js       # Customer business logic & bookings
│   │   └── partnerController.js    # Provider business logic & slots
│   ├── middlewares/
│   │   ├── authMiddleware.js       # RBAC token guards (admin, user, partner)
│   │   ├── rateLimiter.js          # Express rate limiting middleware
│   │   └── validationMiddleware.js # Express validator handler
│   ├── routes/
│   │   ├── adminRoutes.js          # Admin endpoints (/manage-category, etc.)
│   │   ├── userRoutes.js           # User endpoints (/manage-user, bookings)
│   │   ├── partnerRoutes.js        # Partner endpoints (/manage-partner, slots)
│   │   └── publicRoutes.js         # Public service inspection routes
│   ├── utils/
│   │   ├── jwt.js                  # Token signing & verification
│   │   ├── password.js             # Bcrypt hashing & verification
│   │   ├── emailService.js         # Nodemailer OTP email dispatch
│   │   ├── responseHelper.js       # Unified API response envelopes
│   │   └── validators.js           # ObjectId checks & safe file uploads
│   └── public/
│       └── images/                 # Uploaded media assets
└── client/                         # React 18 SPA (Vite)
    ├── .env                        # Frontend environment variables
    ├── .env.example                # Frontend environment template
    ├── index.html                  # HTML entry point
    ├── vite.config.js              # Vite bundler configuration
    ├── package.json                # Frontend dependencies
    └── src/
        ├── App.jsx                 # Centralized routing & lazy-loaded layouts
        ├── main.jsx                # React root mount
        ├── components/             # Reusable Navbars, Footers, and TopBars
        ├── layout/                 # Layout wrappers with auth route guards
        ├── pages/
        │   ├── Admin/              # Admin console pages
        │   ├── User/               # Customer dashboard & booking pages
        │   ├── partner/            # Provider dashboard & scheduling pages
        │   └── public/             # Public landing, catalog & detail views
        ├── services/
        │   └── apiClient.js        # Central Axios client with interceptors
        └── utils/
            ├── config.js           # Dynamic server URL resolution
            ├── formatters.js       # Currency & image URL formatting
            ├── module.js           # Cookie & session helpers
            └── Toasthelper.js      # Toast notifications
```

---

## ⚙️ Environment Configuration

### Backend (`api/.env`)
Create `api/.env` based on `api/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017
DB_NAME=CareCall
JWT_SECRET=your_super_secret_jwt_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### Frontend (`client/.env`)
Create `client/.env` based on `client/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000
```

---

## 🚀 Installation & Quickstart

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [MongoDB](https://www.mongodb.com/) Community Server running locally on port 27017 (or MongoDB Atlas URI)

### 1. Clone & Set Up Backend
```bash
cd api
npm install
npm test       # Run automated security test suite to verify system health
npm run dev    # Start server in development mode (with nodemon)
```
The API server will listen on `http://localhost:5000`.

### 2. Set Up Frontend
```bash
cd client
npm install
npm run dev    # Start Vite development server
```
The client app will be available at `http://localhost:5173`.

---

## 📡 API Reference

All successful responses follow the backward-compatible production envelope:
```json
{
  "success": true,
  "error": false,
  "message": "Human readable message",
  "data": { ... },
  "result": { ... }
}
```

### 1. Authentication Endpoints
| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/admin-login` | Public | Admin login, returns JWT token with `role: 'admin'` |
| `POST` | `/manage-admin` | Admin / Bootstrap | Initial bootstrap or admin-authenticated registration |
| `POST` | `/user-login` | Public | Customer login, returns JWT token with `role: 'user'` |
| `POST` | `/manage-user` | Public | Customer registration with Bcrypt password hashing |
| `POST` | `/partner-login` | Public | Provider login, returns JWT token with `role: 'partner'` |
| `POST` | `/manage-partner` | Public | Provider registration with Bcrypt password hashing |

### 2. Password Recovery (Zero-Bypass)
| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/admin-forgot-password` | Public | Triggers server-generated 6-digit OTP for admin |
| `POST` | `/admin-verify-otp` | Public | Verifies OTP and activates a 15-minute reset window |
| `POST` | `/admin-reset-password` | Public | Resets admin password (requires verified OTP state) |
| `POST` | `/user-forgot-password` | Public | Triggers server-generated OTP for customer |
| `POST` | `/user-verify-otp` | Public | Verifies customer OTP |
| `POST` | `/user-reset-password` | Public | Resets customer password (requires verified OTP state) |
| `POST` | `/partner-forgot-password` | Public | Triggers server-generated OTP for provider |
| `POST` | `/partner-verify-otp` | Public | Verifies provider OTP |
| `POST` | `/partner-reset-password` | Public | Resets provider password (requires verified OTP state) |

### 3. Category & Catalog Management
| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/manage-category` | Admin | List all categories with administrative metadata |
| `POST` | `/manage-category` | Admin | Create a new category |
| `DELETE`| `/manage-category/:id` | Admin | Delete category (with cascading subcategory/partner check) |
| `GET` | `/manage-subcategory` | Admin | View subcategories with category join |
| `POST` | `/manage-subcategory` | Admin | Create a new subcategory linked to a category |
| `GET` | `/view-category-partner` | Public | Public category catalog for visitors and customers |
| `GET` | `/show-all-partner-public` | Public | List all active verified partners with services |

### 4. Booking & Scheduling Engine
| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/check-available-slots` | Public | Calculate open hourly slots for provider on a date |
| `POST` | `/add-booking-details/:id`| User | Create booking with conflict & double-booking prevention |
| `GET` | `/user-booking-data` | User | Customer retrieves their order history and statuses |
| `GET` | `/partner-booking-data` | Partner | Provider retrieves bookings assigned to them |
| `PUT` | `/change-status-complete/:id`| Partner | Mark booking completed (IDOR protected) |
| `PUT` | `/change-status-cancle/:id` | Partner | Cancel booking and release slot (IDOR protected) |
| `GET` | `/admin-booking-data` | Admin | Administrator view of all platform bookings |

---

## 🧪 Automated Security Test Suite

The backend includes an automated end-to-end integration and security test suite located at `api/test_suite.js`.

To execute the test suite:
```bash
cd api
npm test
```

### Verification Coverage (32/32 Passed)
- **Health & Headers**: Verified `GET /health` status and `Helmet` `X-Content-Type-Options: nosniff`.
- **Rogue Admin Defense**: Verified bootstrap creation succeeds, while subsequent unauthenticated admin registration attempts are blocked with `403 Forbidden`.
- **Bcrypt Password Encryption**: Verified that passwords in `Admin`, `User`, and `Partner` collections are stored as salt=10 Bcrypt hashes and never in plain text.
- **RBAC Enforcement**: Verified that standard users and partners receive `403 Forbidden` when attempting to access admin management endpoints.
- **Password Reset Protection**: Verified that direct password reset attempts without OTP verification are rejected (`403 Forbidden`), server-generated OTPs are required, and replay attacks are blocked.
- **Cascade Deletion Integrity**: Verified that deleting categories linked to existing subcategories or partners is rejected with `400 Bad Request`.
- **Input Sanitization & DoS Defense**: Verified that malformed/non-hex ObjectIds are caught gracefully without crashing the server.
- **Double Booking Prevention**: Verified that booking a slot already reserved on that date returns `409 Conflict`.
- **IDOR / BOLA Protection**: Verified that partner A cannot cancel or complete a booking assigned to partner B.

---

## 📜 Contributing & Code Standards
1. **No Plaintext Secrets**: Never commit `.env` files or credentials.
2. **Strict Validation**: Always sanitize input and check `isValidObjectId` before database queries.
3. **Role Checks**: Protect routes with the appropriate auth middleware (`adminAuthMiddleware`, `userAuthMiddleware`, or `partnerAuthMiddleware`).
4. **Parameterized Responses**: Use `sendSuccess` and `sendError` from `utils/responseHelper.js` for consistent API envelopes.
