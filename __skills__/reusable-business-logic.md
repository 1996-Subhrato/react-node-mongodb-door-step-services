# Reusable Business Logic

## Backend (Keep As-Is — Consumed via API)

### Premium Calculation Engine (`premiumController.js`)
- IDV with depreciation (5%/yr, max 70%), fuel/city/claim factors
- Cap at ₹4,50,000. Returns `{ premium, idv, breakdown }`

### Plan Generator (`premiumController.getPlans`)
- 3 tiers: Basic (1x), Standard (1.25x car / 1.20x bike), Premium (1.50x / 1.40x)

### Policy Number Generation — `POL{YEAR}{0001}` sequential

### Temp→Final Migration (`policyModel.moveToFinal`) — Transaction-based

### Claim Payout — 90% of claim_amount

### Validators (`customerController.js`) — email, mobile, pincode regex

### Duplicate Check — Active policy by email + variant_id

### Status Mapping — active → expiring (≤15 days) → expired

---

## Frontend Logic (Must Migrate to React Components)

1. **Stepper Form** (54KB `stepperForm.js`) — 7-step wizard, most complex piece
2. **Vehicle Switch** — Car↔Bike detection + state reset
3. **Admin CRUD Tables** — Generic handler + table refresh pattern
4. **Toast System** — showToast(), customConfirm()
5. **OTP Login** — Two-phase UI with countdown timer
6. **Renewal** — Premium recalculation + Razorpay integration
7. **Claim Workflow** — Stage actions with SweetAlert2
8. **Password Strength Meter** — Visual regex-based indicator
