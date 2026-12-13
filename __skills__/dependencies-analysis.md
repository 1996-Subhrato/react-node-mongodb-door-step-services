# Dependencies Analysis

## Production Dependencies

| Package | Version | Purpose | React Migration |
|---------|---------|---------|-----------------|
| `express` | ^5.2.1 | Web framework | Keep (backend) |
| `ejs` | ^5.0.1 | Template engine | Remove (replace with React) |
| `mysql2` | ^3.20.0 | MySQL driver | Keep (backend) |
| `bcryptjs` | ^3.0.3 | Password hashing | Keep (backend) |
| `jsonwebtoken` | ^9.0.3 | JWT auth | Keep (backend) |
| `cookie-parser` | ^1.4.7 | Cookie parsing | Keep (if using cookies) |
| `express-session` | ^1.19.0 | Session management | Remove (only used for flash) |
| `express-flash` | ^0.0.2 | Flash messages | Remove |
| `body-parser` | ^2.2.2 | Body parsing | Remove (express.json() suffices) |
| `morgan` | ^1.10.1 | HTTP logging | Keep (backend) |
| `multer` | ^2.1.1 | File uploads | Keep (backend) |
| `nodemailer` | ^8.0.4 | Email sending | Keep (backend) |
| `pdfkit` | ^0.18.0 | PDF generation | Keep (backend) |
| `razorpay` | ^2.9.6 | Payment SDK | Keep (backend) |
| `dotenv` | ^17.4.0 | Env vars | Keep (backend) |
| `nodemon` | ^3.1.14 | Dev auto-restart | Keep (dev) |

## CDN Dependencies (Frontend)

| Library | Version | Purpose | React Equivalent |
|---------|---------|---------|------------------|
| Tailwind CSS | CDN (latest) | Utility CSS | Install via npm + PostCSS |
| Font Awesome | 6.0.0 | Icons | `@fortawesome/react-fontawesome` or `react-icons` |
| Tom Select | 2.2.2 | Searchable dropdowns | `react-select` or `@headlessui/react` |
| SweetAlert2 | 11 | Modals/Alerts | Custom modal components or `@radix-ui/dialog` |
| Razorpay Checkout.js | v1 | Payment widget | Same CDN script (dynamic load) |
| Google Fonts (Inter) | — | Typography | CSS import or `@fontsource/inter` |

## Dev Dependencies (Implicit)
- No explicit devDependencies in package.json
- `nodemon` is listed as a production dependency (should be devDependency)

---

## New Dependencies for React Migration

### Frontend (React App)
| Package | Purpose |
|---------|---------|
| `react` + `react-dom` | Core |
| `react-router-dom` | Client-side routing |
| `axios` or native `fetch` | HTTP client |
| `zustand` or `@tanstack/react-query` | State/cache management |
| `react-hook-form` + `zod` | Form handling + validation |
| `tailwindcss` | Styling (npm install) |
| `react-select` | Searchable dropdowns |
| `react-icons` | Icons |
| `react-hot-toast` or `sonner` | Toast notifications |
| `react-dropzone` | File uploads |
| `@radix-ui/react-dialog` | Modal dialogs |
| `date-fns` or `dayjs` | Date formatting |

### Backend Additions
| Package | Purpose |
|---------|---------|
| `cors` | CORS for SPA requests |
| `express-rate-limit` | Rate limiting |
| `helmet` | Security headers |
