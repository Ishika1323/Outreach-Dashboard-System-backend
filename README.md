# OutreachHub: Outreach Management Dashboard

A high-performance, scalable Outreach Management System designed for large-scale calling operations. Built with a focus on data integrity, concurrent access, and seamless agent workflows.

## 🚀 Key Features

- **Advanced RBAC**: Granular role-based access control for Admins and 19+ concurrent Agents.
- **Admin Command Center**: 
  - Real-time analytics and conversion tracking.
  - Individual agent performance monitoring.
  - Bulk lead distribution via Excel uploads.
- **Agent Portal**:
  - Simplified broad-view leads management.
  - One-click status updates (Interested, Follow-up, Registered/Conversion).
  - Clean, focused interface for high-volume outreach.
- **Optimized Performance**:
  - Support for **19+ simultaneous users** with optimized database connection pooling.
  - Enhanced rate limiting for shared office network environments.
  - Professional dark-mode UI with smooth micro-animations.

## 🛠 Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Shadcn UI, Lucide Icons.
- **Backend**: Node.js, Express.js, TypeScript.
- **Database**: PostgreSQL with Prisma ORM.
- **Auth**: JWT (7-day session stability).

---

## ⚙️ Installation & Setup

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL Database (Local or Supabase)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your DATABASE_URL
npx prisma migrate dev
npm run prisma:seed # Initializes admin and 19 agent accounts
npm run dev
```
*API runs on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
*Web app runs on `http://localhost:3000`*

---

## 🔐 Authentication & Demo Accounts

The system is pre-seeded with the following credentials. All accounts use the same password for testing.

**Password**: `Password123!`

| Role | Email |
|------|-------|
| **Admin** | `admin@outreach.com` |
| **Agent (Bushra)** | `bushra@outreach.com` |
| **Agent (Pragya)** | `pragya@outreach.com` |
| **Agent (Aman)** | `aman@outreach.com` |
*(Total 24 pre-seeded accounts available)*

---

## 📝 Recent Audit & Stability Improvements
The system has recently undergone a full technical audit and hardening:
1. **Fixed Excel Uploads**: Resolved critical bugs in FormData handling for lead imports.
2. **Session Stability**: Extended JWT TTL and fixed 401 interceptor "Session Expired" loops.
3. **Data Integrity**: Corrected conversion rate calculations to reflect real business outcomes.
4. **Concurrency Hardened**: Implemented Prisma Singleton pattern and optimized PgBouncer connection limits to support 19+ simultaneous agent logins.
