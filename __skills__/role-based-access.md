# Role-Based Access Control

## Roles

| Role     | Table    | Auth Method  | Cookie      | Route Prefix  |
|----------|----------|-------------|-------------|---------------|
| Admin    | `admins` | Email+Pass   | `token`     | `/admin/*`    |
| Customer | `users`  | Email+OTP    | `user_token`| `/user/*`     |
| Public   | —        | None         | —           | `/`, `/api/*` |

---

## Access Control Matrix

### Public Access (No Auth)
- `/` — Landing page
- `/vehicle-form` — Insurance purchase form
- `/policy-success` — Post-payment confirmation
- `/api/form/*` — Form data APIs (brands, models, variants)
- `/api/calculate-premium` — Premium calculation
- `/api/get-plans` — Plan generation
- `/api/save-customer-details` — Create temp policy
- `/api/payment/*` — Payment processing
- `/api/generate-policy` — Policy generation
- `/api/check-duplicate-policy` — Duplicate check

### Customer Access (userAuthMiddleware)
- `/user/dashboard` — Dashboard
- `/user/profile` — Profile
- `/user/change-password` — Change password
- `/user/policy/:id` — Policy details
- `/user/claims` — Claims list
- `/user/claim/new/:policyId` — New claim form
- `/renew-policy/:id` — Policy renewal
- `/api/user/policies` — Policies list API
- `/api/user/change-password` — Change password API
- `/api/policies/history/:id` — Policy lineage API
- `/api/claim/create` — Create claim API

### Admin Access (authMiddleware)
- `/admin/dashboard` — Dashboard with stats
- `/admin/brands` — CRUD brands (GET, POST, PUT, DELETE)
- `/admin/models` — CRUD models
- `/admin/variants` — CRUD variants
- `/admin/policies` — View all policies
- `/admin/claims` — Claims management
- `/admin/change-password` — Change password
- `/api/admin/claim/*` — Claim workflow APIs

---

## Middleware Behavior Summary

### On Unauthorized Access (No Token / Invalid Token)

| Context       | Admin Middleware           | Customer Middleware         |
|---------------|---------------------------|----------------------------|
| Page Request  | Redirect → `/admin/login` | Redirect → `/user/login`   |
| AJAX/API Call | 401 JSON `{ error }`      | 401 JSON `{ error, redirect }` |

---

## Authorization Checks in Business Logic

| Check | Location | Description |
|-------|----------|-------------|
| Policy ownership | claimController.createClaim | `policy.user_id !== userId` → 403 |
| Policy ownership | claimController.renderClaimForm | `policy.user_id !== userId` → redirect |
| Policy ownership | userController.renderPolicyInfo | `policy.customer_email !== email` → 404 |
| Policy ownership | renewalController.renderRenewForm | `policy.customer_email !== email` → 404 |
| Renewal eligibility | renewalController.renderRenewForm | Status + date check |
| Cascade protection | brandController.delete | Check for associated models |
| Cascade protection | modelController.delete | Check for associated variants |
| Claim status guard | claimWorkflowController.* | Status must match expected stage |

---

## Security Gaps

1. **No role in admin JWT**: Admin JWT contains `{ id, email }` without a `role` field — a customer could theoretically access admin routes if they obtained an admin cookie
2. **Public payment APIs**: `/api/save-customer-details`, `/api/payment/*`, `/api/generate-policy` have no auth — anyone can create policies
3. **No rate limiting**: OTP send, login, and payment APIs have no rate limiting
4. **No input sanitization**: No XSS protection beyond EJS auto-escaping
