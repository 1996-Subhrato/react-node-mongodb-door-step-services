# Drive Deal - System Architecture

This document outlines the high-level architecture of the Drive Deal project, serving as a blueprint for the "Rydify" design philosophy.

## 🏗️ Overview
The project follows a **Decoupled Full-Stack Architecture** with a clear separation between the client-side presentation and the server-side business logic.

### 🌐 Frontend (Presentation Layer)
- **Framework**: React 19 (Vite-powered).
- **Paradigm**: Functional components with Hooks.
- **State Management**:
    - **Zustand**: For domain-specific global state (e.g., Car inventory, search filters).
    - **Context API**: For cross-cutting concerns like Authentication.
- **API Layer**: Centralized Axios instance with response interceptors for global error handling and session management.
- **Styling**: CSS Modules for scoped styling, adhering to a "Slate & Amber" SaaS aesthetic.

### 🔌 Backend (Business Logic Layer)
- **Runtime**: Node.js with Express.
- **Architecture**: Controller-Route-Middleware pattern.
- **Persistence**: MySQL (Primary) and MongoDB (In-transition).
- **Communication**: RESTful API emitting JSON responses.
- **Authentication**: Stateless JWT-based authentication with tokens stored in secure, HttpOnly cookies.
- **Validation**: Request-level validation using `express-validator` before hitting controllers.

### 🗄️ Database (Persistence Layer)
- **Primary**: MySQL 8.x.
- **Querying**: Native SQL queries using `mysql2/promise`. 
- **Enforced Rule**: **NO ORM**. Parameterized queries are mandatory to prevent SQL injection.
- **Naming**: `snake_case` for table names, `camelCase` for car spec columns, and `_id` suffix for foreign keys.

---

## 🔄 Request/Response Lifecycle
1. **Frontend**: Component triggers an action (via Zustand or local hook).
2. **Service**: API service calls the backend using `apiClient`.
3. **Middleware**: Backend validates JWT token and request body schema.
4. **Controller**: Business logic processes the request and interacts with the DB.
5. **Database**: Parameterized SQL query executes.
6. **Response**: JSON returned in a standardized format: `{ success, message, data }`.
7. **Frontend**: State updates and UI reflects changes via `react-hot-toast` or component re-renders.
