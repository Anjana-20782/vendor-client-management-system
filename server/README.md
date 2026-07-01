# Vendor Client Management System (VCMS) — Setup Guide

This guide describes how to configure, seed, and run the backend API server and frontend application.

---

## 1. Prerequisites
- **Node.js** (v18 or v20 recommended)
- **MongoDB** (running locally on port 27017 or an Atlas connection string)

---

## 2. Server Installation & Execution

1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Setup environment configuration:
   A `.env` file has been pre-configured for local execution:
   - `PORT=5001` (moved from 5000 to resolve macOS AirPlay Control Center port conflicts).
   - `MONGO_URI=mongodb://127.0.0.1:27017/vcms`
4. **Seed the database** (registers mock credentials and scoped test clients):
   ```bash
   npm run seed
   ```
5. Launch in development mode:
   ```bash
   npm run dev
   ```

---

## 3. Frontend Installation & Execution

1. Navigate back to the root directory.
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at: `http://localhost:5173`.

---

## 4. Test Credentials
- **Password (all roles):** `password`
- **Super Admin (global access):** `superadmin@vcms.com`
- **Admin (scoped vendors):** `admin@vcms.com`
- **Vendor (scoped clients):** `vendor@vcms.com`
- *Or use the click-login Developer Sandbox drawer on the login screen.*
