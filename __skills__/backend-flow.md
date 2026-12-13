# Backend Flow Analysis

## Architecture Pattern
The backend follows a **Model-Controller-Route (MCR)** pattern (no dedicated service layer). Controllers directly call Models which execute raw SQL queries via the `mysql2/promise` pool.

```
Routes → (Middleware) → Controllers → Models → MySQL (via pool)
                                    → Utils (PDF, Email, Upload, JWT)
```

---

## Entry Point: `app.js`

### Middleware Stack (in order)
1. `morgan('dev')` — HTTP request logging
2. `express.json()` — JSON body parsing
3. `express.urlencoded({ extended: true })` — Form body parsing
4. `cookieParser()` — Cookie parsing
5. `express.static('public')` — Static file serving
6. `express-session` — Session (60s maxAge, for flash messages only)
7. `express-flash` — Flash message support
8. **Global User Middleware** — Decodes `user_token` cookie, sets `res.locals.customer`

### Route Mounting Order
1. `/` → `viewRoutes.js` (landing, vehicle-form, policy-success)
2. `/admin` → `adminRoutes.js` (all admin routes)
3. `/api` → `apiRoutes.js` (public API endpoints)
4. `/` → `userRoutes.js` (user auth + dashboard routes)
5. `/` → `claimRoutes.js` (user + admin claim routes)
6. **404 handler** → Renders `home.ejs`

---

## Controllers Summary

### authController.js
| Method           | Route                | Type | Auth     | Purpose                    |
|------------------|---------------------|------|----------|----------------------------|
| `getLogin`       | GET /admin/login     | View | None     | Render admin login page    |
| `login`          | POST /admin/login    | JSON | None     | Validate credentials → JWT |
| `logout`         | GET /admin/logout    | Redirect | Admin | Clear cookie, redirect     |
| `getChangePassword` | GET /admin/change-password | View | Admin | Render change password |
| `changePassword` | POST /admin/change-password | JSON | Admin | Validate + update password |

### brandController.js
| Method        | Route              | Type | Auth  | Purpose              |
|---------------|-------------------|------|-------|----------------------|
| `getAll`      | GET /admin/brands  | View | Admin | List with filters    |
| `create`      | POST /admin/brands | JSON | Admin | Create brand         |
| `update`      | PUT /admin/brands/:id | JSON | Admin | Update brand      |
| `delete`      | DELETE /admin/brands/:id | JSON | Admin | Delete (with cascade check) |
| `apiGetBrands`| GET /api/brands    | JSON | None  | Public API for brands |

### modelController.js
| Method        | Route              | Type | Auth  | Purpose                |
|---------------|-------------------|------|-------|------------------------|
| `getAll`      | GET /admin/models  | View/JSON | Admin | List (supports `?json=true`) |
| `create`      | POST /admin/models | JSON | Admin | Create model           |
| `update`      | PUT /admin/models/:id | JSON | Admin | Update model        |
| `delete`      | DELETE /admin/models/:id | JSON | Admin | Delete (cascade check) |
| `apiGetModels`| GET /api/models    | JSON | None  | Public API for models  |

### variantController.js
| Method          | Route                | Type | Auth  | Purpose                |
|-----------------|---------------------|------|-------|------------------------|
| `getAll`        | GET /admin/variants  | View/JSON | Admin | List (supports `?json=true`) |
| `create`        | POST /admin/variants | JSON | Admin | Create variant         |
| `update`        | PUT /admin/variants/:id | JSON | Admin | Update variant      |
| `delete`        | DELETE /admin/variants/:id | JSON | Admin | Delete variant     |
| `apiGetVariants`| GET /api/variants    | JSON | None  | Public API for variants |

### vehicleFormController.js
| Method               | Route                | Type | Auth | Purpose                     |
|----------------------|---------------------|------|------|-----------------------------|
| `getBrands`          | GET /api/form/brands | JSON | None | Flat array for Tom Select   |
| `getModels`          | GET /api/form/models | JSON | None | Flat array by brand_id      |
| `getVariants`        | GET /api/form/variants | JSON | None | Flat array by model_id    |
| `submitVehicleDetails` | POST /api/form/submit | JSON | None | Log + return vehicle data |

### premiumController.js
| Method      | Route                  | Type | Auth | Purpose                        |
|-------------|------------------------|------|------|--------------------------------|
| `calculate` | POST /api/calculate-premium | JSON | None | Calculate IDV + premium with factors |
| `getPlans`  | POST /api/get-plans    | JSON | None | Generate 3 plan tiers          |

### customerController.js
| Method | Route                       | Type | Auth | Purpose                          |
|--------|-----------------------------|------|------|----------------------------------|
| `save` | POST /api/save-customer-details | JSON | None | Validate + create temp policy |

### paymentController.js
| Method        | Route                      | Type | Auth | Purpose                     |
|---------------|---------------------------|------|------|-----------------------------|
| `createOrder` | POST /api/payment/create-order | JSON | None | Create Razorpay order    |
| `verify`      | POST /api/payment/verify   | JSON | None | Verify Razorpay signature   |
| `dummy`       | POST /api/payment/dummy    | JSON | None | Simulate payment            |

### policyController.js
| Method          | Route                    | Type | Auth  | Purpose                        |
|-----------------|-------------------------|------|-------|--------------------------------|
| `generatePolicy`| POST /api/generate-policy | JSON | None | Move temp→final, generate PDF, email |
| `adminGetAll`   | GET /admin/policies      | View | Admin | List all finalized policies    |

### policyCheckController.js
| Method          | Route                         | Type | Auth | Purpose                    |
|-----------------|-------------------------------|------|------|----------------------------|
| `checkDuplicate`| POST /api/check-duplicate-policy | JSON | None | Detect existing active policy |

### userController.js
| Method            | Route                       | Type     | Auth     | Purpose                    |
|-------------------|----------------------------|----------|----------|----------------------------|
| `sendOtp`         | POST /api/user/send-otp     | JSON     | None     | Generate + email OTP       |
| `verifyOtp`       | POST /api/user/verify-otp   | JSON     | None     | Verify OTP → issue JWT     |
| `logout`          | POST /api/user/logout       | Redirect | Customer | Clear cookie               |
| `getUserPolicies` | GET /api/user/policies      | JSON     | Customer | Fetch user's policies      |
| `changePassword`  | POST /api/user/change-password | JSON  | Customer | Update password            |
| `renderDashboard` | GET /user/dashboard         | View     | Customer | Render dashboard           |
| `renderProfile`   | GET /user/profile           | View     | Customer | Render profile             |
| `getChangePassword`| GET /user/change-password  | View     | Customer | Render change password     |
| `renderPolicyInfo`| GET /user/policy/:id        | View     | Customer | Render policy details      |

### claimController.js
| Method             | Route                        | Type | Auth     | Purpose                   |
|--------------------|------------------------------|------|----------|---------------------------|
| `createClaim`      | POST /api/claim/create       | JSON | Customer | Submit claim with files    |
| `renderUserClaims` | GET /user/claims             | View | Customer | List user's claims         |
| `renderClaimForm`  | GET /user/claim/new/:policyId | View | Customer | Render claim form         |
| `adminGetClaims`   | GET /admin/claims            | View | Admin    | List all claims (filterable) |
| `updateStatus`     | POST /api/admin/claim/update-status | JSON | Admin | Update claim status   |

### claimWorkflowController.js
| Method          | Route                              | Type | Auth  | Purpose                     |
|-----------------|-----------------------------------|------|-------|-----------------------------|
| `moveToReview`  | POST /api/admin/claim/move-to-review | JSON | Admin | Stage 1→2                |
| `verifyDocuments`| POST /api/admin/claim/verify-docs | JSON | Admin | Verify individual docs     |
| `approveClaim`  | POST /api/admin/claim/approve-payout | JSON | Admin | Stage 3→4 (90% payout)   |
| `processPayout` | POST /api/admin/claim/process-payout | JSON | Admin | Stage 4→5 (mark paid)    |

### renewalController.js
| Method             | Route                          | Type | Auth     | Purpose                  |
|--------------------|-------------------------------|------|----------|--------------------------|
| `renderRenewForm`  | GET /renew-policy/:id          | View | Customer | Render renewal form      |
| `getPolicyHistory` | GET /api/policies/history/:id  | JSON | Customer | Get policy lineage       |

---

## Error Handling Pattern
- Controllers use try/catch → return `{ success: false, message }` with appropriate HTTP codes
- View routes redirect to home/login on error
- No centralized error middleware (each controller handles errors individually)
- Console.error logging throughout (no structured logger)

---

## Business Logic Location
| Logic                        | Location                     |
|------------------------------|------------------------------|
| Premium calculation engine   | `premiumController.js`       |
| Plan tier generation         | `premiumController.js`       |
| Policy number generation     | `policyController.js`        |
| Temp→Final policy migration  | `policyModel.js` (transaction) |
| Claim amount validation      | `claimController.js`         |
| Claim payout calculation (90%)| `claimWorkflowController.js` |
| Duplicate policy detection   | `policyCheckController.js`   |
| Customer form validation     | `customerController.js`      |
| Renewal eligibility check    | `renewalController.js`       |
| Policy status mapping        | `userController.js`          |
| Auto user account creation   | `policyController.js`        |
