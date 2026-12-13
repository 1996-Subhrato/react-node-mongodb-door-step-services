# Frontend Flow Analysis

## Overview
The frontend uses **EJS server-side rendering** with **Tailwind CSS (CDN)**, extensive **vanilla JavaScript AJAX**, and several client-side libraries. There is no React, Vue, or Angular — all rendering is server-driven with dynamic client-side interactions via `fetch()`.

---

## Layout Architecture

### Public Pages (User-Facing)
```
partials/header.ejs (DOCTYPE, head, nav, flash messages)
  └── [Page Content EJS]
partials/footer.ejs (footer, scripts: SweetAlert2, main.js, ajaxForms.js)
```

### Admin Pages
```
partials/admin-header.ejs (DOCTYPE, head, admin nav, settings dropdown, flash messages)
  └── <div class="flex gap-8">
        partials/admin-sidebar.ejs (sidebar nav with activeTab highlighting)
        └── [Page Content EJS]
      </div>
  └── Toast container, SweetAlert2, ajaxForms.js
```

### User Dashboard Pages
```
partials/header.ejs
  └── <div class="flex min-h-screen bg-gray-50">
        partials/user-sidebar.ejs (sidebar with activeTab highlighting)
        └── [Page Content EJS]
      </div>
partials/footer.ejs
```

---

## Page Inventory

### Public Pages (No Auth Required)
| Page                   | EJS File           | URL                       | Purpose                        |
|------------------------|-------------------|---------------------------|--------------------------------|
| Landing Page           | `landing.ejs`      | `/`                       | Marketing hero, features       |
| Vehicle Insurance Form | `vehicle-form.ejs` | `/vehicle-form?type=car`  | 7-step stepper wizard          |
| Policy Success         | `policy-success.ejs` | `/policy-success?id=X`  | Post-payment confirmation      |
| Home/404               | `home.ejs`         | (fallback)                | Catch-all/404 page             |

### Customer Pages (user_token Required)
| Page                   | EJS File                | URL                       |
|------------------------|------------------------|---------------------------|
| OTP Login              | `otp-login.ejs`         | `/user/login`             |
| Dashboard              | `user-dashboard.ejs`    | `/user/dashboard`         |
| Profile                | `user-profile.ejs`      | `/user/profile`           |
| Change Password        | `user-change-password.ejs` | `/user/change-password` |
| Policy Details         | `user-policy-details.ejs` | `/user/policy/:id`      |
| My Claims              | `user-claims.ejs`       | `/user/claims`            |
| Claim Form             | `claim-form.ejs`        | `/user/claim/new/:policyId` |
| Renew Policy           | `renew-policy.ejs`      | `/renew-policy/:id`       |

### Admin Pages (token Required)
| Page                   | EJS File              | URL                       |
|------------------------|-----------------------|---------------------------|
| Admin Login            | `admin/login.ejs`      | `/admin/login`            |
| Dashboard              | `admin/dashboard.ejs`  | `/admin/dashboard`        |
| Brands Management      | `admin/brands.ejs`     | `/admin/brands`           |
| Models Management      | `admin/models.ejs`     | `/admin/models`           |
| Variants Management    | `admin/variants.ejs`   | `/admin/variants`         |
| Policies List          | `admin/policies.ejs`   | `/admin/policies`         |
| Claims Management      | `admin/claims.ejs`     | `/admin/claims`           |
| Change Password        | `admin/change-password.ejs` | `/admin/change-password` |

---

## Client-Side JavaScript Files

| File                     | Size   | Purpose                                    |
|--------------------------|--------|--------------------------------------------|
| `stepperForm.js`         | 54KB   | **Core**: 7-step vehicle form wizard logic |
| `ajaxForms.js`           | 23KB   | Admin CRUD, toast, login, confirm modal    |
| `renewal.js`             | 9KB    | Policy renewal premium + payment           |
| `claimWorkflow.js`       | 4KB    | Admin claim stage progression              |
| `vehicleSwitchHandler.js`| 2KB    | Car/Bike switch detection + data reset     |
| `stepperState.js`        | 1KB    | localStorage persistence for stepper       |
| `main.js`                | 0.5KB  | Legacy main entry (delegates to stepper)   |

---

## Data Flow Pattern (Frontend ↔ Backend)

### Pattern 1: Server-Rendered Pages
```
Browser → GET /admin/brands → authMiddleware → brandController.getAll() → Brand.getAll() → 
  res.render('admin/brands', { brands, counts, ... })
```

### Pattern 2: AJAX CRUD (Admin)
```
JS: fetch('/admin/brands', { method: 'POST', body }) → 
  Controller returns JSON { success, message } → 
  JS refreshes table via fetch('/api/brands') → Re-renders table DOM
```

### Pattern 3: Multi-Step AJAX (Vehicle Form)
```
Step 1-3: fetch('/api/form/brands') → Select brand → fetch('/api/form/models?brand_id=X') → 
  Select model → fetch('/api/form/variants?model_id=X')
Step 4: fetch('/api/calculate-premium', POST) → fetch('/api/get-plans', POST)
Step 5: Customer details form (client-side validation)
Step 6: fetch('/api/save-customer-details', POST) → fetch('/api/payment/create-order', POST) → 
  Razorpay SDK → fetch('/api/payment/verify', POST)
Step 7: fetch('/api/generate-policy', POST) → redirect to /policy-success
```

---

## Global Frontend Dependencies
- **Tailwind CSS CDN**: Used for ALL styling (no pre-compiled CSS bundle)
- **Font Awesome 6**: Icons throughout
- **Tom Select 2.2**: Searchable select dropdowns (vehicle form)
- **SweetAlert2**: Confirmation/alert modals
- **Razorpay Checkout.js**: Payment widget
- **Google Fonts (Inter)**: Via `style.css` import

---

## Frontend State Management
1. **localStorage** (`insuranceForm` key): Stepper form state persistence via `stepperState.js`
2. **Server Session**: Express session (60 second maxAge — very short-lived, for flash messages only)
3. **JWT Cookies**: `token` (admin), `user_token` (customer) — httpOnly, 24hr expiry
4. **res.locals**: `customer` object populated globally in `app.js` middleware for EJS access
5. **EJS Template Variables**: `activeTab`, `title`, `user`, `customer` passed from controllers

---

## Key Frontend Patterns

### Toast Notification System
- Custom toast implementation in `ajaxForms.js` → `showToast(message, type)`
- Uses Tailwind classes, auto-dismiss after 3s
- Container: `#toastContainer` (present on admin pages)

### Custom Confirm Modal
- `window.customConfirm(message)` → Returns Promise<boolean>
- Used for delete confirmations in admin CRUD

### Tab/Filter Pattern (Admin)
- Filter buttons with `filter-btn` class
- `filterBrands(type)`, `filterModels(type)`, `filterVariants(type)` functions
- Real-time search: `modelSearchInput`, `variantSearchInput` with input debouncing

### Modal Pattern (Admin CRUD)
- Add/Edit modals as hidden `<div class="fixed">` overlays
- `openEditModal(data)` populates form fields
- Forms use `handleFormSubmit()` generic AJAX handler
