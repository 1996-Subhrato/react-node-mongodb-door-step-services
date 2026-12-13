# State and Session Flow

## State Management Layers

### 1. Server-Side Session (Express)
- **Config**: `express-session` with 60-second maxAge
- **Purpose**: Flash messages ONLY (success/error notifications)
- **Storage**: In-memory (default MemoryStore)
- **Used by**: Flash messages rendered in header/admin-header partials
- **Migration**: Eliminate entirely — React uses client-side toast state

### 2. JWT Cookies (Authentication State)
| Cookie | Role | httpOnly | Secure | MaxAge | Payload |
|--------|------|----------|--------|--------|---------|
| `token` | Admin | Yes | No | 24h | `{ id, email }` |
| `user_token` | Customer | Yes | Production | 24h | `{ id, email, role: 'customer' }` |

- **Set by**: `authController.login` (admin), `userController.verifyOtp` (customer)
- **Read by**: Middleware (authMiddleware, userAuthMiddleware), app.js global middleware
- **Cleared by**: Logout endpoints

### 3. localStorage (Client-Side Persistence)
- **Key**: `insuranceForm` — Stores entire stepper form state
- **Managed by**: `stepperState.js` — `save()`, `load()`, `clear()`
- **Data stored**: `{ vehicleType, step, brand, model, variant, year, fuel, city, claim, plan, planName, planPrice, addons, addonsCost, finalPremium, ... }`
- **Cleared**: On successful policy generation or vehicle type switch

### 4. res.locals (Per-Request Template Variables)
- `res.locals.customer` — Set by global middleware in `app.js`, available in ALL EJS templates
- `res.locals.user` — Set by `authMiddleware.js` for admin pages

### 5. Template Variables (Controller → EJS)
Each controller passes specific data to its EJS view:
- `title` — Page title (all pages)
- `activeTab` — Sidebar active state (admin/user dashboard pages)
- `user` / `customer` — Auth context
- Domain data: `brands`, `models`, `variants`, `policies`, `claims`, `stats`, etc.

---

## Data Flow Diagrams

### Public Purchase Flow Data Flow
```
localStorage ←→ stepperForm.js
                    ↓
                fetch() AJAX calls
                    ↓
  /api/form/* → JSON response → Update DOM + localStorage
  /api/calculate-premium → JSON → Update DOM
  /api/get-plans → JSON → Update DOM
  /api/save-customer-details → JSON (policyId) → Store in localStorage
  /api/payment/* → JSON → Razorpay SDK → JSON → Store status
  /api/generate-policy → JSON (policyNumber) → Redirect to success page
```

### Admin CRUD Data Flow
```
Page Load: Server renders EJS with initial data
    ↓
User Action (Add/Edit/Delete): ajaxForms.js → fetch() AJAX
    ↓
JSON response → showToast() notification
    ↓
refreshTable() → fetch() /api/* → JSON → Re-render table DOM
```

### User Dashboard Data Flow
```
Page Load: Server renders EJS (user data only)
    ↓
DOMContentLoaded: fetch('/api/user/policies')
    ↓
JSON response → Dynamically build policy cards via innerHTML
```

---

## Session/Cookie Security Characteristics

| Characteristic | Current State | React Migration Impact |
|---------------|---------------|----------------------|
| CSRF Protection | None | Must add CORS config + JWT in headers |
| Cookie Security | httpOnly, no Secure for admin | Switch to Bearer token pattern |
| Session Storage | In-memory (lost on restart) | Remove sessions entirely |
| Token Refresh | None (24h hard expiry) | Consider refresh token pattern |
| Concurrent Sessions | Unlimited | Consider session management |
