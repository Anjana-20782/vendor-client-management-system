# VCMS — Vendor Client Management System

VCMS is a premium, role-based **MERN Stack** (MongoDB, Express, React, Node) multi-tenant portal designed for corporate administrative management. It enforces strict data isolation and scoping boundaries for Super Admins, Admins, and Vendors.

---

## 🚀 Key Features

*   **Hierarchical Scoping Matrix (Data Isolation)**:
    *   *Super Admin*: Global access to configure system administrators and overview system metrics.
    *   *Admin*: Scoped read/write permissions for Vendors they registered; read-only access for Clients belonging to those Vendors.
    *   *Vendor*: Scoped read/write permissions to manage and register their own Client portfolio.
*   **Security & Session Hardening**:
    *   JWT Access Token rotation in-memory.
    *   Long-lived (7-day) Refresh Tokens stored in secure, `HttpOnly`, `SameSite: Strict` cookies.
    *   Automated session rotation interceptors on frontend Axios requests.
    *   Password salting using `Bcrypt` and API route security headers configured with `Helmet` and `CORS`.
*   **Analytics & Reporting Dashboard**:
    *   Role-scoped widgets showing active enrollments.
    *   Interactive SVG chart visualizations indicating client distributions per quarter.
    *   Real-time system audit logs displaying tracking histories.
    *   One-click CSV report exports of client portfolios.
*   **Modern UI/UX Design System**:
    *   Clean, premium light mode inspired by Stripe, Clerk, and Linear (pure white cards, `#F8FAFC` off-white background, subtle drop shadows, and blue gradients).
    *   Fully integrated Dark Mode supporting smooth transitions.
    *   Dynamic sidebars, responsive layouts, and elegant toast feedback.

---

## 🛠️ Tech Stack

*   **Frontend**: React (Vite), Tailwind CSS v4, Axios, React Hook Form, Zod (validation schemas), React Router DOM, React Icons, React Hot Toast.
*   **Backend**: Node.js, Express.js, MongoDB (Mongoose schemas with auto Time-To-Live indexing for tokens), Winston (centralized log manager), Morgan (HTTP logger), Express Validator (sanitizers), Cookie Parser.

---

## 📁 Repository Structure

```text
├── server/                     # Backend Express API Source
│   ├── config/                 # Mongoose connections & DB seeding scripts
│   ├── controllers/            # Auth, Admin, Vendor, Client, Dashboard logic
│   ├── middleware/             # RBAC Authorization, Scope filters, Error handler
│   ├── models/                 # Mongoose collection schemas
│   ├── routes/                 # Express REST endpoint maps
│   ├── utils/                  # Winston logger, JWT token utilities
│   └── server.js               # Root entry server file
├── src/                        # Frontend React Source
│   ├── api/                    # Axios clients & refresh token interceptors
│   ├── components/             # Reusable UI elements, Navbars, Sidebars
│   ├── context/                # Context hooks (AuthContext, ThemeContext)
│   ├── features/               # Module pages (Dashboard, Admins, Vendors, Clients, Settings)
│   ├── routes/                 # Navigation guard routers
│   ├── index.css               # Design system rules & color variable themes
│   └── main.jsx                # React app mounter
├── package.json                # Project dependencies and workspace scripts
└── README.md                   # Project documentation
```

---

## ⚙️ Local Setup Instructions

### 1. Prerequisites
- Install [Node.js](https://nodejs.org) (v18 or v20).
- Ensure a local instance of [MongoDB](https://www.mongodb.com/try/download/community) is running (default port: `27017`).

### 2. Backend Configuration & Setup
1.  Navigate into the `server/` directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure variables inside `server/.env`:
    ```env
    PORT=5001
    MONGO_URI=mongodb://127.0.0.1:27017/vcms
    JWT_SECRET=super_secret_access_key
    JWT_REFRESH_SECRET=super_secret_refresh_key
    NODE_ENV=development
    ```
4.  **Seed the database** (cleans and inserts initial test data, link records, and mock scoping):
    ```bash
    npm run seed
    ```
5.  Start the Express server:
    ```bash
    npm run dev
    ```

### 3. Frontend Configuration & Setup
1.  Open a new terminal in the project root directory.
2.  Install client dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite development server:
    ```bash
    npm run dev
    ```
4.  Open your browser and navigate to: `http://localhost:5173`.

---

## 🔑 Demo Sandbox Credentials

You can log in using the **Developer Sandbox drawer** on the login page, or manually enter the following credentials:

*   **Common Password** (for all accounts): `password`
*   **Super Admin (Global Scope)**: `superadmin@vcms.com`
*   **Admin (Scoped Vendors)**: `admin@vcms.com`
*   **Vendor (Scoped Clients)**: `vendor@vcms.com`

---

## ☁️ Deployment Guidelines

For deploying the production stack:
- **Database**: Host a free shared database on **MongoDB Atlas**.
- **Backend API**: Deploy the `server/` directory on **Render** (as a Web Service). Make sure to set `FRONTEND_URL` environment variable to point to your client.
- **Frontend Client**: Deploy the React project on **Vercel**. Link `VITE_API_URL` to your Render API endpoints.
- *Detailed instructions can be reviewed inside the `deployment_plan.md` file in the root directory.*
