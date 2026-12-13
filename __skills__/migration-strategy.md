# React Migration Strategy

## Executive Summary
The migration of DriveGuard Insurance from EJS to React will follow an **Incremental Migration Pattern**. The goal is to transform the monolith into a Decoupled Architecture (Node.js API + React SPA) while ensuring zero downtime for core business logic (Premium Calculation & PDF Generation).

---

## Phase 0: Backend Stabilization & API Preparation
Before starting the React frontend, the backend must be prepared to act as a pure JSON API.

1.  **CORS Integration**: Install and configure `cors` middleware to allow requests from the React dev server (e.g., localhost:5173).
2.  **API Extraction**: Move logic from EJS-only routes (like Admin Dashboard stats) into dedicated `/api/admin/dashboard` endpoints.
3.  **Auth Standardization**: Ensure all JWT middlewares support both `Cookie` and `Authorization: Bearer` headers.
4.  **Error Handling**: Standardize all API responses to follow the `{ success, message, data }` pattern.
5.  **Security Audit**: Add authentication guards to the public-facing payment and policy generation APIs.

---

## Phase 1: Tech Stack Selection (Recommended)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Build Tool** | Vite | Fast HMR and modern build pipeline. |
| **Framework** | React 18+ | High component reusability for insurance forms. |
| **State Management** | TanStack Query (v5) | Perfect for managing server-state (policies, claims). |
| **Global State** | Zustand | Lightweight for UI state and multi-step form persistence. |
| **Routing** | React Router 6 | Handles nested admin/user layouts efficiently. |
| **Form Handling** | React Hook Form + Zod | Critical for the 7-step vehicle insurance stepper. |
| **Styling** | Tailwind CSS (PostCSS) | Maintain current aesthetic with better developer experience. |
| **API Client** | Axios | Interceptors for easy JWT header injection. |

---

## Phase 2: Implementation Sequence

### Step 1: Admin Portal Migration
**Why first?** Lower traffic, lower risk, and CRUD-heavy (e.g., Brands/Models/Variants) which is easiest to map to React.
- Implement the `<AdminLayout>` with Sidebar.
- Build the Brand/Model/Variant CRUD pages using standardized Table components.
- Implement the 5-stage Claims Workflow UI.

### Step 2: Customer Portal Migration
- Implement OTP Login flow in React.
- Dashboard with Policy cards and real-time status updates.
- Claim submission with multi-file upload support.
- Policy Renewal flow integration.

### Step 3: Public Stepper Form (The Core)
- This is the most complex part. Use a "Wizard" component pattern.
- Port the calculation logic from `stepperForm.js` into a specialized React hook (e.g., `usePremiumCalculator`).
- Implement persistence using `localStorage` via a Zustand middleware.
- Integrate Razorpay Checkout SDK via a dynamic script loader.

---

## Phase 4: Authentication Strategy
**Hybrid Approach**:
- **Development**: Use `Authorization: Bearer` headers stored in memory (React state) + `localStorage` for persistence (if required) or HttpOnly cookies via proxy.
- **Production**: Recommended to keep **HttpOnly Cookies** for security (XSS protection), using a proxy (Nginx or Vite proxy) to solve CORS.

---

## Phase 5: Testing & Verification
1.  **Unit Testing**: Test the port of the premium calculation logic (crucial).
2.  **Integration Testing**: Verify the 7-step flow from Brand selection to PDF generation.
3.  **End-to-End Testing**: Use Playwright/Cypress to simulate a full customer purchase.
4.  **Load Testing**: Ensure the API can handle the increased overhead of many small JSON requests vs few large HTML requests.

---

## Key Challenges & Mitigations

| Challenge | Mitigation |
|-----------|------------|
| **Multi-step state** | Use Zustand with `persist` middleware to ensure progress isn't lost on refresh. |
| **Razorpay Integration** | Use a dedicated `useRazorpay` hook to handle the global `window.Razorpay` instance safely. |
| **PDF Generation** | Keep this entirely on the backend; React will simply trigger the download of the generated static file. |
| **Complex Logic** | Port the complex logic from `stepperForm.js` incrementally, testing each segment (IDV, Depreciation, Plans) against the legacy EJS output. |
