# API Mapping — React-Ready Endpoints

## Classification

### ✅ Already JSON APIs (Directly usable by React)

#### Public APIs (No Auth)
| Method | Endpoint                      | Request               | Response                              | Notes                    |
|--------|------------------------------|----------------------|---------------------------------------|--------------------------|
| GET    | `/api/form/brands?type=X&q=X` | Query params          | `[{ id, name }]`                     | For Tom Select           |
| GET    | `/api/form/models?brand_id=X`  | Query params          | `[{ id, name }]`                     | Flat array               |
| GET    | `/api/form/variants?model_id=X`| Query params          | `[{ id, name }]`                     | Flat array               |
| GET    | `/api/brands?type=X`          | Query params          | `{ brands: [...], counts }`           |                          |
| GET    | `/api/models?brand_id=X`      | Query params          | `[{ id, name }]`                     |                          |
| GET    | `/api/variants?model_id=X`    | Query params          | `[{ id, name }]`                     |                          |
| POST   | `/api/check-duplicate-policy` | `{ email, variant_id }` | `{ duplicate, policyNumber, ... }`  |                          |
| POST   | `/api/form/submit`            | Vehicle form data     | `{ success, data }`                  |                          |
| POST   | `/api/calculate-premium`      | `{ variant_id, year, fuel, city, claim }` | `{ success, premium, idv, breakdown, vehicleInfo }` | Core business logic |
| POST   | `/api/get-plans`              | `{ premium, idv, type }` | `{ success, plans: [...] }`        | 3 plan tiers             |
| POST   | `/api/save-customer-details`  | `{ customer, vehicle, insurance }` | `{ success, policyId }`     | Creates temp policy      |
| POST   | `/api/payment/create-order`   | `{ policyId }`        | `{ success, orderId, amount, ... }`   | Razorpay order           |
| POST   | `/api/payment/verify`         | `{ razorpay_*, policyId }` | `{ success, policyId, paymentId }` | Razorpay verification   |
| POST   | `/api/payment/dummy`          | `{ policyId, action }` | `{ success, policyId }`              | Test mode                |
| POST   | `/api/generate-policy`        | `{ policyId }`        | `{ success, policyNumber, email }`    | Final policy generation  |

#### Customer APIs (user_token Required)
| Method | Endpoint                       | Request               | Response                              |
|--------|-------------------------------|----------------------|---------------------------------------|
| POST   | `/api/user/send-otp`          | `{ email }`           | `{ success, message }`               |
| POST   | `/api/user/verify-otp`        | `{ email, otp }`      | `{ success, redirect }`              |
| POST   | `/api/user/logout`            | (none)                | Redirect                             |
| GET    | `/api/user/policies`          | (none)                | `[{ id, policy_number, vehicle, plan, premium, status, pdf }]` |
| POST   | `/api/user/change-password`   | `{ currentPassword, newPassword, confirmPassword }` | `{ success, message }` |
| GET    | `/api/policies/history/:id`   | URL param             | `[{ id, policy_number, start_date, end_date, ... }]` |
| POST   | `/api/claim/create`           | FormData (multipart)  | `{ success, claimId }`               |

#### Admin APIs (token Required)
| Method | Endpoint                              | Request                    | Response                   |
|--------|---------------------------------------|---------------------------|----------------------------|
| POST   | `/admin/login`                        | `{ email, password }`      | `{ success, message }`     |
| POST   | `/admin/brands`                       | `{ name, type }`           | `{ success, id }`          |
| PUT    | `/admin/brands/:id`                   | `{ name, type }`           | `{ success }`              |
| DELETE | `/admin/brands/:id`                   | (none)                     | `{ success }`              |
| POST   | `/admin/models`                       | `{ brand_id, name }`       | `{ success }`              |
| PUT    | `/admin/models/:id`                   | `{ brand_id, name }`       | `{ success }`              |
| DELETE | `/admin/models/:id`                   | (none)                     | `{ success }`              |
| POST   | `/admin/variants`                     | `{ model_id, name, base_price }` | `{ success }`        |
| PUT    | `/admin/variants/:id`                 | `{ model_id, name, base_price }` | `{ success }`        |
| DELETE | `/admin/variants/:id`                 | (none)                     | `{ success }`              |
| POST   | `/admin/change-password`              | `{ currentPassword, newPassword, confirmPassword }` | `{ success }` |
| POST   | `/api/admin/claim/update-status`      | `{ claimId, status, rejectionReason }` | `{ success }`  |
| POST   | `/api/admin/claim/move-to-review`     | `{ claimId }`              | `{ success }`              |
| POST   | `/api/admin/claim/verify-docs`        | `{ claimId, verifications }` | `{ success }`            |
| POST   | `/api/admin/claim/approve-payout`     | `{ claimId }`              | `{ success, payoutAmount }`|
| POST   | `/api/admin/claim/process-payout`     | `{ claimId }`              | `{ success }`              |

---

### 🔄 Needs API Extraction (Currently EJS-only views)

These routes currently render EJS views. For React, new JSON API endpoints need to be created:

| Current Route              | Data Needed for React                          | Priority |
|---------------------------|-----------------------------------------------|----------|
| GET /admin/dashboard       | Stats, recentVariants, recentPolicies          | HIGH     |
| GET /admin/brands          | Already has `/api/brands` ✅                    | DONE     |
| GET /admin/models          | Already has `?json=true` ✅                     | DONE     |
| GET /admin/variants        | Already has `?json=true` ✅                     | DONE     |
| GET /admin/policies        | Needs `/api/admin/policies` endpoint            | HIGH     |
| GET /admin/claims          | Needs `/api/admin/claims` endpoint              | HIGH     |
| GET /user/dashboard        | User data only (policies loaded via AJAX) ✅    | LOW      |
| GET /user/profile          | Needs `/api/user/profile` endpoint              | MEDIUM   |
| GET /user/policy/:id       | Needs `/api/user/policy/:id` endpoint           | MEDIUM   |
| GET /user/claims           | Needs `/api/user/claims` endpoint               | MEDIUM   |
| GET /user/claim/new/:policyId | Policy data for form pre-fill               | MEDIUM   |
| GET /renew-policy/:id      | Policy data for renewal form                   | MEDIUM   |

---

## Standard Response Format
All JSON APIs follow this pattern:
```json
// Success
{ "success": true, "message": "...", "data": ... }

// Error  
{ "success": false, "message": "...", "errors": [...] }
```

**Note**: Not 100% consistent — some endpoints return arrays directly, others wrap in `{ success, data }`.
