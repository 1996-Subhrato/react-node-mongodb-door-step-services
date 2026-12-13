# EJS Pages Analysis

## Template Structure Summary
All EJS pages use `<%- include('partials/...') %>` for layout composition. There are no layout inheritance or block systems — just include-based composition.

---

## Detailed Page Analysis

### landing.ejs (20KB)
- **URL**: `/`
- **Variables**: `{ title }`
- **Layout**: header + footer partials
- **Content**: Full marketing landing page with hero section, feature cards, vehicle type selection (car/bike CTAs), testimonials, stats, CTA sections
- **Inline JS**: None significant
- **Inline CSS**: Tailwind utility classes only
- **Interactive Elements**: Car/Bike selection links → `/vehicle-form?type=car|bike`
- **Complexity**: LOW (static marketing content)

### vehicle-form.ejs (28KB — Largest EJS file)
- **URL**: `/vehicle-form?type=car|bike`
- **Variables**: `{ title, type, razorpayKey }`
- **Layout**: header + footer partials
- **Content**: 7-step stepper wizard form for insurance purchase
- **Scripts Loaded**: `stepperState.js`, `vehicleSwitchHandler.js`, `stepperForm.js`
- **Inline JS**: `<script>` block initializing `vehicleType` and `RAZORPAY_KEY`
- **Interactive Elements**: Brand/Model/Variant dropdowns (Tom Select), radio cards, step navigation, premium display, plan cards, addon toggles, customer form, payment triggers
- **AJAX Calls**: 8+ different API endpoints throughout stepper
- **Complexity**: VERY HIGH (most complex page, heavily coupled to stepperForm.js)

### otp-login.ejs (13KB)
- **URL**: `/user/login`
- **Variables**: `{ title }`
- **Layout**: Standalone (includes own head, no header/footer partials)
- **Content**: Two-stage OTP login (email input → OTP verification)
- **Inline JS**: ~200 lines handling send-otp, verify-otp, countdown timer, input auto-focus
- **Interactive Elements**: Email field, Send OTP button, 6-digit OTP inputs, resend timer
- **AJAX Calls**: POST `/api/user/send-otp`, POST `/api/user/verify-otp`
- **Complexity**: MEDIUM (self-contained auth flow)

### user-dashboard.ejs (11KB)
- **URL**: `/user/dashboard`
- **Variables**: `{ title, user, activeTab }`
- **Layout**: header + user-sidebar + footer
- **Content**: Policy cards grid (loaded via AJAX), summary stats
- **Inline JS**: ~150 lines for fetching policies, rendering policy cards, status badges
- **AJAX Calls**: GET `/api/user/policies`
- **Interactive Elements**: Policy cards with action buttons (View, Download PDF, Renew, Raise Claim)
- **Complexity**: MEDIUM

### user-policy-details.ejs (14KB)
- **URL**: `/user/policy/:id`
- **Variables**: `{ title, policy, addons, user }`
- **Layout**: header + user-sidebar + footer
- **Content**: Full policy details display, vehicle info, premium breakdown, add-ons list, policy history (via AJAX)
- **Inline JS**: ~50 lines for policy history accordion
- **AJAX Calls**: GET `/api/policies/history/:id`
- **Complexity**: MEDIUM

### user-profile.ejs (7KB)
- **URL**: `/user/profile`
- **Variables**: `{ title, user, activeTab }`
- **Layout**: header + user-sidebar + footer
- **Content**: User profile info display (read-only)
- **Inline JS**: Minimal
- **Complexity**: LOW

### user-change-password.ejs (10KB)
- **URL**: `/user/change-password`
- **Variables**: `{ title, user, activeTab }`
- **Layout**: header + user-sidebar + footer
- **Content**: Change password form with strength meter
- **Inline JS**: ~100 lines for password strength calculation, AJAX submission
- **AJAX Calls**: POST `/api/user/change-password`
- **Complexity**: LOW-MEDIUM

### user-claims.ejs (11KB)
- **URL**: `/user/claims`
- **Variables**: `{ title, claims, activeTab }`
- **Layout**: header + user-sidebar + footer
- **Content**: Claims list with status badges, stage indicators, detail expansion
- **Inline JS**: ~50 lines for expandable claim details
- **Server-rendered data**: `claims` array from controller
- **Complexity**: MEDIUM

### claim-form.ejs (8KB)
- **URL**: `/user/claim/new/:policyId`
- **Variables**: `{ title, policy, activeTab }`
- **Layout**: header + footer
- **Content**: Claim submission form with file uploads (RC copy, driving license, damage photos)
- **Inline JS**: ~100 lines for file upload preview, AJAX form submission
- **AJAX Calls**: POST `/api/claim/create` (FormData/multipart)
- **Interactive Elements**: File upload previews, form validation
- **Complexity**: MEDIUM

### renew-policy.ejs (6KB)
- **URL**: `/renew-policy/:id`
- **Variables**: `{ title, policy, razorpayKey }`
- **Layout**: header + footer
- **Scripts Loaded**: `renewal.js`
- **Inline JS**: `<script>` block setting `window.POLICY_DATA`, `window.OLD_PREMIUM`, `window.RAZORPAY_TEST_KEY`
- **Content**: Renewal summary card, new premium calculation, pay button
- **Complexity**: MEDIUM (relies on renewal.js for AJAX + payment)

### policy-success.ejs (12KB)
- **URL**: `/policy-success?id=X`
- **Variables**: `{ title, policy, email }`
- **Layout**: header + footer
- **Content**: Success confirmation page with animated checkmark, policy summary, PDF download link
- **Inline JS**: Confetti animation (~30 lines)
- **Complexity**: LOW

### home.ejs (4KB)
- **URL**: 404 fallback
- **Variables**: `{ title, message }`
- **Layout**: header + footer
- **Content**: Simple info/error page with optional message display
- **Complexity**: LOW

---

## Admin Pages

### admin/login.ejs (3KB)
- **URL**: `/admin/login`
- **Variables**: `{ error, title }`
- **Layout**: Standalone (no header/footer/sidebar)
- **Content**: Login form (email + password)
- **Inline JS**: Login handled by `ajaxForms.js` (`#loginForm`)
- **Complexity**: LOW

### admin/dashboard.ejs (15KB)
- **URL**: `/admin/dashboard`
- **Variables**: `{ title, stats, recentVariants, recentPolicies, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: 6 stat cards, recent variants table, recent policies table
- **Server-rendered**: All data server-rendered (no AJAX on this page)
- **Complexity**: MEDIUM

### admin/brands.ejs (9KB)
- **URL**: `/admin/brands`
- **Variables**: `{ brands, counts, title, currentType, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: Filter tabs (All/Car/Bike), brands table, add modal, edit modal, toast container
- **Inline JS**: `openEditModal(brand)`, modal toggle functions
- **AJAX Operations**: All CRUD via `ajaxForms.js`
- **Complexity**: MEDIUM

### admin/models.ejs (12KB)
- **URL**: `/admin/models`
- **Variables**: `{ models, counts, brands, currentType, title, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: Same pattern as brands + search input, brand dropdown for add form
- **Inline JS**: `openEditModal(model)`, modal toggles
- **Complexity**: MEDIUM

### admin/variants.ejs (21KB)
- **URL**: `/admin/variants`
- **Variables**: `{ variants, counts, models, brands, currentType, title, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: Same pattern as models + cascading brand→model dropdowns in add/edit forms, base_price field
- **Inline JS**: ~100 lines for cascading dropdowns, modal management
- **Complexity**: MEDIUM-HIGH

### admin/policies.ejs (8KB)
- **URL**: `/admin/policies`
- **Variables**: `{ title, policies, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: Policies table (read-only), PDF download links, status badges
- **Server-rendered**: Full table from server
- **Complexity**: LOW-MEDIUM

### admin/claims.ejs (12KB)
- **URL**: `/admin/claims`
- **Variables**: `{ title, claims, activeTab, currentFilter }`
- **Layout**: admin-header + admin-sidebar
- **Scripts Loaded**: `claimWorkflow.js`
- **Content**: Claims table with stage progress indicator, document verification, workflow action buttons (per-stage), rejection modal
- **Inline JS**: Filter tab handlers
- **AJAX Operations**: Via `claimWorkflow.js` (advanceStage, verifyDoc, rejectClaim)
- **Complexity**: HIGH (5-stage workflow UI)

### admin/change-password.ejs (9KB)
- **URL**: `/admin/change-password`
- **Variables**: `{ title, activeTab }`
- **Layout**: admin-header + admin-sidebar
- **Content**: Change password form with strength meter
- **AJAX Operations**: Via `ajaxForms.js` change-password section
- **Complexity**: LOW-MEDIUM
