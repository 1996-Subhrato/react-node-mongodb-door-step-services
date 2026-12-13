# Coding Standards & Conventions

To maintain a production-grade codebase, follow these rules strictly for all new modules.

## 🏷️ Naming Conventions
- **Variables/Functions**: `camelCase` (e.g., `fetchUserData`).
- **Files**:
    - Backend: `camelCase` (e.g., `userController.js`).
    - Frontend Components: `PascalCase` (e.g., `UserProfile.jsx`).
    - CSS Modules: `PascalCase.module.css`.
- **Database**:
    - Tables: `snake_case` (e.g., `purchase_requests`).
    - Columns: `camelCase` for specs, `snake_case` for core metadata (e.g., `fuelType`, `user_id`).

---

## 📡 API Response Format
All API responses must follow this structure:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": { ... },
  "meta": { "total": 100, "page": 1 } // Optional for pagination
}
```

### Error Responses
```json
{
  "success": false,
  "message": "Concise error description",
  "error": "Stack trace or specific error code",
  "errors": [ { "field": "message" } ] // For validation fails
}
```

---

## 🏗️ Backend Rules
- **No ORM**: Use `pool.execute()` for all queries.
- **Safety**: Always use parameterized queries `(?)`.
- **Async/Await**: Use `try-catch` blocks in all controller functions.
- **Validation**: Every POST/PUT request must have an `express-validator` array in the route.

---

## 🎨 Frontend Rules
- **State**: Use Zustand for shared data. Do not over-use Context for everything.
- **Styling**: Never use inline styles. Use CSS Modules.
- **API Calls**: Never call Axios directly in components. Use a service from `services/`.
- **Feedback**: Always provide visual feedback for actions using `react-hot-toast`.
- **Images**: Use the `getImageUrl` helper to handle paths between dev/prod.

---

## 📁 File Structure Rule
Keep logic out of routes.
- **Route**: Define URL and Middleware only.
- **Controller**: Handle request/response and high-level logic.
- **Service/Helper**: Complex data transformations or third-party integrations.
