# DriveGuard Insurance — React Migration Analysis Hub

Welcome to the comprehensive architectural analysis of the DriveGuard Insurance application. This documentation serves as the primary roadmap for migrating the current **Node.js + EJS + MySQL** monolith to a modern **Node.js API + React SPA** architecture.

## 📌 Documentation Index

### 1. Project Foundations
- [**Project Overview**](project-overview.md) — High-level summary of the app, tech stack, and business flows.
- [**Database Analysis**](database-analysis.md) — Schema, table relationships, and query patterns.
- [**Dependencies Analysis**](dependencies-analysis.md) — Current production/dev packages and React equivalents.

### 2. Architectural Flows
- [**Frontend Flow**](frontend-flow.md) — EJS layouts, page inventory, and client-side JS structure.
- [**Backend Flow**](backend-flow.md) — Controllers, models, and server-side logic distribution.
- [**Routes Analysis**](routes-analysis.md) — Mapping of every endpoint and its auth requirements.
- [**Data & State Flow**](state-and-session-flow.md) — Session, cookies, and localStorage lifecycle.

### 3. Business & Security Logic
- [**Authentication Flow**](authentication-flow.md) — OTP and Password systems, JWT configuration.
- [**Role-Based Access Control**](role-based-access.md) — Admin vs. Customer permissions and security gaps.
- [**Reusable Business Logic**](reusable-business-logic.md) — Identification of logic to keep vs. port to React.
- [**Forms & Validations**](forms-and-validations.md) — Detailed mapping of every form and its validation rules.

### 4. Migration & UI Strategy
- [**UI Components Analysis**](ui-components-analysis.md) — Mapping EJS partials to modern React components.
- [**API Mapping**](api-mapping.md) — Ready-to-use endpoints vs. new endpoints needed for React.
- [**EJS Pages Deep-Dive**](ejs-pages-analysis.md) — Technical breakdown of every view file.
- [**Migration Strategy**](migration-strategy.md) — 🏁 **The Master Plan**: Phase-wise approach and tech stack recommendations.

---

## 🚀 Getting Started
To begin the migration, it is recommended to start with the [**Migration Strategy**](migration-strategy.md) to understand the phase-wise approach, then refer to the [**UI Components Analysis**](ui-components-analysis.md) for the frontend build.

---
*Documented by Antigravity AI — Senior Full Stack Architect*
