# Authentication Flow

## Two Separate Auth Systems

### 1. Admin Authentication (Email + Password)
```
Flow: admin/login.ejs → POST /admin/login → authController.login → 
  Admin.findByEmail(email) → bcrypt.compare(password, hash) → 
  signToken({ id, email }) → res.cookie('token', jwt, { httpOnly: true, maxAge: 24h })
```

**Cookie**: `token` (httpOnly, 24-hour expiry)
**JWT Payload**: `{ id, email }` (no role field)
**Middleware**: `authMiddleware.js` reads `req.cookies.token` OR `Authorization: Bearer <token>` header

### 2. Customer Authentication (OTP-based)
```
Flow: otp-login.ejs → POST /api/user/send-otp → 
  Generate 6-digit OTP → Store in otp_verifications table (5-min expiry) → 
  Send via Nodemailer (Gmail SMTP) → 

  POST /api/user/verify-otp → 
  Validate OTP from DB → Delete OTP → Mark user is_verified=true → 
  signToken({ id, email, role: 'customer' }) → 
  res.cookie('user_token', jwt, { httpOnly: true, secure: production, maxAge: 24h })
```

**Cookie**: `user_token` (httpOnly, secure in production, 24-hour expiry)
**JWT Payload**: `{ id, email, role: 'customer' }`
**Middleware**: `userAuthMiddleware.js` reads `req.cookies.user_token` OR `Authorization: Bearer <token>` header, validates `decoded.role === 'customer'`

---

## Auth Middleware Details

### authMiddleware.js (Admin)
```javascript
// Token source: req.cookies.token || req.headers['authorization']?.split(' ')[1]
// On failure:
//   - AJAX/API → 401 JSON { error: 'Unauthorized' }
//   - Page request → redirect to /admin/login
// On success: req.user = decoded, res.locals.user = decoded
```

### userAuthMiddleware.js (Customer)
```javascript
// Token source: req.cookies.user_token || req.headers['authorization']?.split(' ')[1]
// Validates: decoded.role === 'customer'
// On failure:
//   - AJAX/API → 401 JSON { error, redirect: '/user/login' }
//   - Page request → redirect to /user/login
// On success: req.customer = decoded, res.locals.customer = decoded
```

### Inline User Auth (claimRoutes.js)
```javascript
// Duplicate middleware defined inline:
const userAuth = (req, res, next) => {
    const token = req.cookies.user_token;
    if (!token) return res.redirect('/user/login');
    const decoded = verifyToken(token);
    req.customer = decoded;
    next();
};
```
**⚠ Technical Debt**: Duplicate auth logic in `claimRoutes.js` — should use `userAuthMiddleware.js`

---

## Global User Context (app.js)
```javascript
// Runs on EVERY request, before any routes:
app.use((req, res, next) => {
    const token = req.cookies.user_token;
    if (token) {
        const decoded = verifyToken(token);
        if (decoded && decoded.role === 'customer') {
            res.locals.customer = decoded;
        } else {
            res.locals.customer = null;
        }
    } else {
        res.locals.customer = null;
    }
    next();
});
```
This makes `customer` available in ALL EJS templates for conditional rendering (e.g., header shows user dropdown vs login link).

---

## JWT Configuration
- **Library**: `jsonwebtoken`
- **Secret**: `process.env.JWT_SECRET` (fallback: `'your_fallback_secret'`)
- **Expiry**: `1d` (24 hours)
- **Algorithm**: Default (HS256)

---

## Password Management
- **Hashing**: `bcryptjs` with salt rounds = 10
- **Change Password Flow**:
  1. Validate current password via `bcrypt.compare()`
  2. Validate new password (min 6 chars, match confirmation)
  3. Hash new password → update DB

---

## Auto-Account Creation
When a policy is generated (`policyController.generatePolicy`), if no user exists for the customer email:
1. Auto-creates a user account with `password = null`
2. Links the policy via `user_id`
3. Customer can later login via OTP (no password needed)

---

## Session Usage
- **express-session**: Configured with 60-second maxAge (very short)
- **Purpose**: Only for `express-flash` messages (success/error notifications)
- **NOT used for authentication** (JWT cookies handle auth)

---

## Security Observations for React Migration

| Issue | Description | Migration Impact |
|-------|-------------|-----------------|
| ⚠ Public APIs | Premium calc, payment, policy generation have NO auth | Must add auth or CSRF protection |
| ⚠ No CSRF | No CSRF token protection on forms | React SPA needs CORS + JWT headers |
| ⚠ Cookie-based JWT | httpOnly cookies work for SSR but complicate SPA | Consider switching to Bearer token header auth |
| ⚠ Admin JWT payload | No `role` field in admin JWT | Add role to distinguish from customer |
| ⚠ Short session | 60s session maxAge may lose flash messages | Not relevant for React (remove sessions) |
| ✅ Bearer support | Both middlewares already support `Authorization` header | React can use this directly |
