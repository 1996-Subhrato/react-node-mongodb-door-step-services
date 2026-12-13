# Forms and Validations Analysis

## Form Inventory

### 1. Vehicle Insurance Stepper Form (vehicle-form.ejs + stepperForm.js)
- **Steps**: 7 steps, wizard-style with progress indicator
- **Validation**: Client-side (each step validated before advancing)
- **Submission**: Multi-step AJAX (each step hits different API)

| Step | Fields | Validation | API Call |
|------|--------|-----------|----------|
| 1 | Brand select (Tom Select) | Required | GET /api/form/brands |
| 2 | Model select | Required | GET /api/form/models |
| 3 | Year, Fuel (radio), City, Claim history (radio) | All required | None |
| 4 | Variant select → View Premium → Select Plan → Add-ons | Required | POST /api/calculate-premium, POST /api/get-plans |
| 5 | Name, Email, Mobile, Address (line1, line2), City, State, Pincode | Full validation | POST /api/check-duplicate-policy |
| 6 | Payment (Razorpay/Dummy) | N/A | POST /api/save-customer-details, POST /api/payment/* |
| 7 | Policy generation | N/A | POST /api/generate-policy |

### 2. Admin Login Form (admin/login.ejs)
| Field | Type | Validation |
|-------|------|-----------|
| Email | text/email | Required |
| Password | password | Required |
- **Handler**: `ajaxForms.js` #loginForm → POST /admin/login (JSON)

### 3. OTP Login Form (otp-login.ejs)
| Stage | Fields | Validation |
|-------|--------|-----------|
| Email Input | Email | Required, basic format check |
| OTP Input | 6 individual digit inputs | All required, auto-focus next |
- **Handler**: Inline JS → POST /api/user/send-otp, POST /api/user/verify-otp

### 4. Brand Add/Edit Forms (admin/brands.ejs)
| Field | Type | Validation |
|-------|------|-----------|
| Name | text | Required (server-side) |
| Type | select (car/bike) | Required (server-side) |
- **Handler**: `ajaxForms.js` handleFormSubmit → POST/PUT /admin/brands

### 5. Model Add/Edit Forms (admin/models.ejs)
| Field | Type | Validation |
|-------|------|-----------|
| Brand | select | Required |
| Name | text | Required |
- **Handler**: `ajaxForms.js` handleFormSubmit → POST/PUT /admin/models

### 6. Variant Add/Edit Forms (admin/variants.ejs)
| Field | Type | Validation |
|-------|------|-----------|
| Brand | select (cascade filter) | Required |
| Model | select (filtered by brand) | Required |
| Name | text | Required |
| Base Price | number | Optional (default: 500000) |
- **Handler**: `ajaxForms.js` handleFormSubmit → POST/PUT /admin/variants

### 7. Change Password Form (admin + user)
| Field | Type | Validation |
|-------|------|-----------|
| Current Password | password | Required |
| New Password | password | Required, min 6 chars |
| Confirm Password | password | Must match new password |
- **Handler**: AJAX → POST /admin/change-password or POST /api/user/change-password

### 8. Claim Submission Form (claim-form.ejs)
| Field | Type | Validation |
|-------|------|-----------|
| Claim Reason | select | Required |
| Description | textarea | Optional |
| Claim Amount | number | Required, ≤ policy IDV |
| RC Copy | file (image/pdf) | Optional |
| Driving License | file | Optional |
| Damage Photos | file (multiple) | Optional |
- **Handler**: Inline JS → POST /api/claim/create (FormData/multipart)
- **File Constraints**: Max 5MB, JPEG/PNG/PDF only

---

## Validation Patterns

### Client-Side Validation
- **Stepper form**: Custom validation per step in `stepperForm.js`
- **Password strength**: Visual strength meter with regex checks
- **Email**: Basic regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- **Mobile**: Indian format `/^[6-9]\d{9}$/`
- **Pincode**: 6 digits `/^\d{6}$/`

### Server-Side Validation (customerController.js)
```javascript
// Validation helper functions
validateEmail(email)   // Regex check
validateMobile(mobile) // Regex check
validatePincode(pincode) // Regex check

// Returns error array with { field, message } format
```

### Error Display
- **Admin forms**: Toast notification (`showToast()`)
- **Vehicle form**: Inline error messages with `.validation-error` class
- **Customer form (Step 5)**: Field-level `.input-error` class + error text
- **OTP form**: Inline error paragraph

---

## Migration Notes
1. **Form state**: Stepper uses `localStorage` (via stepperState.js) for persistence → React: use Zustand/Context
2. **Multi-part upload**: Claim form uses `FormData` → React: use react-dropzone or similar
3. **Cascading selects**: Brand→Model→Variant dependency → React: use dependent select hooks
4. **Tom Select**: Replace with React Select or Headless UI Combobox
5. **SweetAlert2**: Replace with custom modal components or Radix Dialog
6. **Validation library**: Consider react-hook-form + zod for React migration
