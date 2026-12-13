# Routes Analysis

## Route File Mapping

### 1. viewRoutes.js — Public View Routes
Mounted at: `/`

| Method | Path                | Controller/Handler       | Auth | Response Type | Purpose                   |
|--------|---------------------|-------------------------|------|---------------|---------------------------|
| GET    | `/`                 | Inline                   | None | EJS render    | Landing page              |
| GET    | `/vehicle-form`     | Inline                   | None | EJS render    | Vehicle form (query: type)|
| GET    | `/policy-success`   | Inline (async)           | None | EJS render    | Payment success page      |

### 2. adminRoutes.js — Admin Routes
Mounted at: `/admin`

| Method | Path                | Controller               | Auth  | Response Type | Purpose                    |
|--------|---------------------|--------------------------|-------|---------------|----------------------------|
| GET    | `/login`            | authController.getLogin   | None  | EJS render    | Login page                 |
| POST   | `/login`            | authController.login      | None  | JSON          | Authenticate admin         |
| GET    | `/logout`           | authController.logout     | None  | Redirect      | Clear cookie               |
| GET    | `/dashboard`        | Inline (async)            | Admin | EJS render    | Dashboard with stats       |
| GET    | `/brands`           | brandController.getAll    | Admin | EJS render    | Brands list                |
| POST   | `/brands`           | brandController.create    | Admin | JSON          | Create brand               |
| PUT    | `/brands/:id`       | brandController.update    | Admin | JSON          | Update brand               |
| DELETE | `/brands/:id`       | brandController.delete    | Admin | JSON          | Delete brand               |
| GET    | `/models`           | modelController.getAll    | Admin | EJS/JSON      | Models list                |
| POST   | `/models`           | modelController.create    | Admin | JSON          | Create model               |
| PUT    | `/models/:id`       | modelController.update    | Admin | JSON          | Update model               |
| DELETE | `/models/:id`       | modelController.delete    | Admin | JSON          | Delete model               |
| GET    | `/variants`         | variantController.getAll  | Admin | EJS/JSON      | Variants list              |
| POST   | `/variants`         | variantController.create  | Admin | JSON          | Create variant             |
| PUT    | `/variants/:id`     | variantController.update  | Admin | JSON          | Update variant             |
| DELETE | `/variants/:id`     | variantController.delete  | Admin | JSON          | Delete variant             |
| GET    | `/policies`         | policyController.adminGetAll | Admin | EJS render | Policies list             |
| GET    | `/change-password`  | authController.getChangePassword | Admin | EJS render | Change password form |
| POST   | `/change-password`  | authController.changePassword | Admin | JSON       | Update password            |

### 3. apiRoutes.js — Public API Routes
Mounted at: `/api`

| Method | Path                     | Controller                         | Auth | Purpose                      |
|--------|-------------------------|-----------------------------------|------|------------------------------|
| GET    | `/form/brands`           | vehicleFormController.getBrands    | None | Brand list for form select   |
| GET    | `/form/models`           | vehicleFormController.getModels    | None | Model list by brand_id       |
| GET    | `/form/variants`         | vehicleFormController.getVariants  | None | Variant list by model_id     |
| GET    | `/brands`                | brandController.apiGetBrands       | None | Full brand data + counts     |
| GET    | `/models`                | modelController.apiGetModels       | None | Models by brand_id           |
| GET    | `/variants`              | variantController.apiGetVariants   | None | Variants by model_id         |
| POST   | `/check-duplicate-policy`| policyCheckController.checkDuplicate | None | Check existing policy      |
| POST   | `/form/submit`           | vehicleFormController.submitVehicleDetails | None | Submit vehicle details  |
| POST   | `/calculate-premium`     | premiumController.calculate        | None | Calculate premium            |
| POST   | `/get-plans`             | premiumController.getPlans         | None | Get 3 plan options           |
| POST   | `/save-customer-details` | customerController.save            | None | Save customer + create policy|
| POST   | `/payment/create-order`  | paymentController.createOrder      | None | Create Razorpay order        |
| POST   | `/payment/verify`        | paymentController.verify           | None | Verify Razorpay signature    |
| POST   | `/payment/dummy`         | paymentController.dummy            | None | Simulate payment             |
| POST   | `/generate-policy`       | policyController.generatePolicy    | None | Generate final policy        |

### 4. userRoutes.js — Customer Routes
Mounted at: `/`

| Method | Path                         | Controller                      | Auth     | Response Type | Purpose               |
|--------|------------------------------|--------------------------------|----------|---------------|------------------------|
| POST   | `/api/user/send-otp`         | userController.sendOtp          | None     | JSON          | Send OTP email         |
| POST   | `/api/user/verify-otp`       | userController.verifyOtp        | None     | JSON          | Verify OTP → JWT       |
| POST   | `/api/user/logout`           | userController.logout           | None     | Redirect      | Clear user_token       |
| GET    | `/api/user/policies`         | userController.getUserPolicies  | Customer | JSON          | Get user's policies    |
| POST   | `/api/user/change-password`  | userController.changePassword   | Customer | JSON          | Change password        |
| GET    | `/api/policies/history/:id`  | renewalController.getPolicyHistory | Customer | JSON       | Policy lineage         |
| GET    | `/user/login`                | Inline                          | None     | EJS render    | Login page             |
| GET    | `/user/dashboard`            | userController.renderDashboard  | Customer | EJS render    | Dashboard              |
| GET    | `/user/profile`              | userController.renderProfile    | Customer | EJS render    | Profile page           |
| GET    | `/user/change-password`      | userController.getChangePassword| Customer | EJS render    | Change password page   |
| GET    | `/user/policy/:id`           | userController.renderPolicyInfo | Customer | EJS render    | Policy details         |
| GET    | `/renew-policy/:id`          | renewalController.renderRenewForm | Customer | EJS render | Renewal form           |

### 5. claimRoutes.js — Claim Routes
Mounted at: `/`

| Method | Path                              | Controller                          | Auth     | Response Type | Purpose                |
|--------|----------------------------------|-------------------------------------|----------|---------------|------------------------|
| GET    | `/user/claims`                    | claimController.renderUserClaims    | Customer | EJS render    | User's claims list     |
| GET    | `/user/claim/new/:policyId`       | claimController.renderClaimForm     | Customer | EJS render    | Claim submission form  |
| POST   | `/api/claim/create`               | claimController.createClaim         | Customer | JSON          | Create claim + upload  |
| GET    | `/admin/claims`                   | claimController.adminGetClaims      | Admin    | EJS render    | Admin claims list      |
| POST   | `/api/admin/claim/update-status`  | claimController.updateStatus        | Admin    | JSON          | Update claim status    |
| POST   | `/api/admin/claim/move-to-review` | claimWorkflowController.moveToReview| Admin    | JSON          | Stage 1→2              |
| POST   | `/api/admin/claim/verify-docs`    | claimWorkflowController.verifyDocuments | Admin | JSON       | Verify documents       |
| POST   | `/api/admin/claim/approve-payout` | claimWorkflowController.approveClaim| Admin    | JSON          | Approve + calculate payout |
| POST   | `/api/admin/claim/process-payout` | claimWorkflowController.processPayout| Admin   | JSON          | Mark as paid           |

---

## Route Hierarchy Summary

```
/                           → Landing page
/vehicle-form?type=car|bike → Vehicle insurance form
/policy-success?id=X        → Policy success page
/user/login                 → Customer OTP login
/user/dashboard             → Customer dashboard
/user/profile               → Customer profile
/user/change-password       → Customer change password
/user/policy/:id            → Customer policy details
/user/claims                → Customer claims list
/user/claim/new/:policyId   → Customer claim form
/renew-policy/:id           → Policy renewal form
/admin/login                → Admin login
/admin/dashboard            → Admin dashboard
/admin/brands               → Admin brands CRUD
/admin/models               → Admin models CRUD
/admin/variants             → Admin variants CRUD
/admin/policies             → Admin policies list
/admin/claims               → Admin claims management
/admin/change-password      → Admin change password
/api/...                    → All JSON API endpoints
```

---

## Important Notes for React Migration
1. **Mixed Route Files**: `claimRoutes.js` mounts both user and admin routes — needs separation for React
2. **Admin Dashboard**: Dashboard logic is inline in `adminRoutes.js`, not in a controller — needs extraction
3. **Dual Response**: `modelController.getAll` and `variantController.getAll` support `?json=true` for JSON — these can directly serve React
4. **No API Versioning**: All APIs are under `/api/` without versioning
5. **Public APIs**: Most form/payment APIs have NO authentication — security concern for React SPA
