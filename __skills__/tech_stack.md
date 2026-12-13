## 🛠️ Backend Architecture

The backend is built using **Node.js** with the **Express** framework, following a standard Controller-Route-Middleware pattern. It supports both **MySQL** (primary) and **MongoDB** (in-transition) databases.

### 📂 Folder Structure
- `app.js`: Entry point of the application.
- `controllers/`: Contains business logic and database operations (Admin, Seller, User).
- `routes/`: Express route definitions mapping URLs to controllers.
- `middleware/`: Custom middleware for authentication, validation, and file handling.
- `mysql.config.js`: Configuration for the MySQL database pool.
- `mongodb.config.js`: Configuration for MongoDB connection.
- `db.sql`: Primary MySQL database schema.
- `public/`: Static files and user-uploaded content (car photos, profile pictures).
- `utils/`: Utility functions like email service (Nodemailer).

### 📚 Key Libraries (Dependencies)
- **express**: Web framework.
- **mysql2**: MySQL client for Node.js (Promise-based).
- **mongoose**: MongoDB object modeling tool.
- **jsonwebtoken**: For secure JWT-based authentication.
- **express-validator**: For request data validation and sanitization.
- **express-fileupload**: For handling multipart/form-data (uploads).
- **nodemailer**: For sending email notifications.
- **cors**: For enabling Cross-Origin Resource Sharing.
- **cookie-parser**: For parsing HTTP cookies.
- **morgan**: HTTP request logger middleware.

---

## 💻 Frontend Architecture

The frontend is a modern **React** application built with **Vite**, utilizing a modular component architecture and centralized state management.

### 📂 Folder Structure (src/)
- `main.jsx` & `App.jsx`: Root initialization and component entry.
- `pages/`: Full-page components (Admin, Seller, User dashboards).
- `components/`: Reusable UI elements (Buttons, Cards, Modals).
- `layouts/`: Master layouts for different user roles (Navbar, Sidebar).
- `routes/`: Centralized routing configuration using React Router.
- `store/`: State management using **Zustand**.
- `context/`: React Context for global Auth state.
- `services/`: API service layer for communicating with the backend (Axios).
- `hooks/`: Custom React hooks for reusable logic.
- `assets/`: Static assets like images and global CSS.

### 📚 Key Libraries (Dependencies)
- **react**: Core library for building the UI.
- **react-router-dom**: For client-side routing and navigation.
- **zustand**: Lightweight and fast state management.
- **axios**: For making HTTP requests to the backend.
- **react-hook-form**: For efficient form handling and validation.
- **react-hot-toast**: For beautiful, responsive toast notifications.
- **jwt-decode**: For decoding JWT tokens on the client side.
- **vite**: Build tool and dev server.

---

## ⚙️ Core Design System
- **Styling**: Modular CSS (`.module.css`) for component-specific styles.
- **Icons**: FontAwesome 5/6 for consistent iconography.
- **Typography**: Outfit & Inter (Google Fonts).
- **Themes**: High-fidelity SaaS aesthetic (Amber & Slate color palette).
