# SilidAklat | Library Management System

Full-stack Library Management System built with **React 19 + Vite + Tailwind CSS v4 + Zustand** (frontend) and **Express + SQLite** (backend API).

## 📋 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Tailwind CSS v4, Zustand, React Router DOM v7 |
| Backend | Express.js, SQLite (sql.js), JWT authentication, bcryptjs |
| Styling | Tailwind CSS v4, Lucide React icons |
| Linting | Oxlint |

---

## 🚀 Quick Start

The frontend uses the local Vite `/api` proxy during development and the deployed Render API in production. If deploying to a different API, set the frontend environment variable `VITE_API_URL` to the full API base URL, including `/api` (for example, `https://your-api.example.com/api`).

### Prerequisites
- **Node.js** v18 or higher
- Two terminal windows (one for API, one for frontend)

### Step 1: Install Dependencies

```bash
# Frontend (project root)
npm install

# Backend (server folder)
cd server
npm install
cd ..
```

### Step 2: Start the API Server (Terminal 1)

```bash
cd server
npm run dev
```

Server binds to `http://0.0.0.0:5000` — browse at **`http://localhost:5000`**

> **Note:** Port 5000 must be free. If a previous Node process is holding it, kill it first:
> ```bash
> # Git Bash
> taskkill //F //IM node.exe
>
> # PowerShell (as Administrator)
> Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
> ```

### Step 3: Start the Frontend (Terminal 2)

```bash
cd "C:\Users\Jampolitos\Downloads\Librar-Management-System"
npm run dev
```

Frontend runs on **`http://localhost:5173`**

### Step 4: Open the App

Visit **`http://localhost:5173`** in your browser.

---

## 🔑 Default Credentials

| Email | Password | Role | Portal |
|-------|----------|------|--------|
| `admin@library.com` | `admin123` | admin | `/admin` |
| *(register yourself)* | *(your choice)* | member | `/member` |

Members register at `/register` with any email and password (min 8 characters).

---

## 🌐 Access from Other Devices (Same LAN)

The server binds to `0.0.0.0:5000`, so it's reachable from any device on the same Wi-Fi.

1. Find the host's LAN IP: run `ipconfig` → look for IPv4 Address (e.g., `192.168.1.42`)
2. Other devices visit: `http://<host-ip>:5000` (API) or `http://<host-ip>:5173` (frontend)
3. Allow port 5000 through Windows Firewall on the host:
   ```powershell
   netsh advfirewall firewall add rule name="Library API" dir=in action=allow protocol=TCP localport=5000
   ```

> **LAN only.** This does not work over the public internet unless you set up port forwarding or a tunnel (ngrok, Cloudflare Tunnel, etc.).

---

## 💾 Database

- **File:** `library.sqlite` (project root, created automatically on first server run)
- **Persistence:** Data survives server restarts — does **not** auto-reset
- **Seed data:** 1 admin account + 12 sample books + default settings (14-day loan period, ₱5/day fine)
- **Git:** `library.sqlite` is **not** gitignored — it can be committed so clones share identical seed data
- **Reset:** Delete `library.sqlite` and restart the server to regenerate from seed

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/health` | Health check | None |
| `POST` | `/api/auth/register` | Register new member | None |
| `POST` | `/api/auth/login` | Login (returns JWT token) | None |
| `POST` | `/api/auth/forgot-password` | Request a one-hour password reset link | None |
| `POST` | `/api/auth/reset-password` | Set a new password with a reset token | None |
| `GET` | `/api/auth/me` | Verify token | Bearer |
| `GET` | `/api/books` | List books (`?q=`, `?category=`, `?available_only=true`) | None |
| `POST` | `/api/books` | Add a book | Admin |
| `PUT` | `/api/books/:id` | Edit a book | Admin |
| `DELETE` | `/api/books/:id` | Delete a book | Admin |
| `GET` | `/api/loans` | List loans (`?user_id=`, `?status=`) | Bearer |
| `POST` | `/api/loans` | Send borrow request | Member |
| `PATCH` | `/api/loans/:id` | Approve or reject request | Admin |
| `PATCH` | `/api/loans/:id/cancel` | Cancel own pending borrow request | Member |
| `PATCH` | `/api/loans/:id/return` | Return book (computes fine if overdue) | Member/Admin |
| `GET` | `/api/users` | List all users | Admin |
| `PATCH` | `/api/users/:id` | Change user role (admin/member) | Admin |
| `PATCH` | `/api/users/me` | Update own profile | Bearer |
| `PATCH` | `/api/users/me/password` | Change own password | Bearer |
| `POST` | `/api/messages` | Send contact message | None |
| `GET` | `/api/reports` | Admin statistics dashboard | Admin |

---

## Password reset email

Configure these API service environment variables in Render to enable email recovery:

- `RESEND_API_KEY`: Resend API key; keep it private.
- `RESEND_FROM_EMAIL`: sender address verified with Resend.
- `FRONTEND_URL`: deployed frontend origin, such as `https://your-library-app.vercel.app`.

Reset links expire after one hour and can only be used once. Until these are configured, users should contact the library administrator.

---

## 🛑 Stop the Servers

```bash
# Git Bash
taskkill //F //IM node.exe

# PowerShell (as Administrator)
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

---

## 🔐 Route Access Matrix

| Route | Required Role | Who Can Access |
|-------|--------------|----------------|
| `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/books`, `/about`, `/contact` | none | Everyone |
| `/member/*` | `member` | Members only |
| `/admin/*` | `admin` | Admin only |

- **Admin portal:** `/admin` → dashboard, manage books, manage members, borrow requests, reports & settings, profile
- **Member portal:** `/member` → dashboard, browse books, my loans, my profile

---

## 🧪 Testing the API (cURL examples)

```bash
# Health check
curl http://localhost:5000/api/health

# Login as admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@library.com","password":"admin123"}'

# Register a member
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@library.com","password":"member1234"}'

# List all books
curl http://localhost:5000/api/books

# List all users (admin only)
curl -H "Authorization: Bearer <YOUR_TOKEN>" http://localhost:5000/api/users

# Admin reports
curl -H "Authorization: Bearer <YOUR_TOKEN>" http://localhost:5000/api/reports
```

---

## 📁 Project Structure

```
Librar-Management-System/
├── server/                 # Express + SQLite API
│   ├── server.js           # Entry point
│   ├── db.js               # SQLite schema, seed, query helpers
│   ├── routes/             # auth, books, loans, users, reports, messages
│   ├── middleware/         # JWT auth, role guard
│   ├── .env                # PORT, JWT_SECRET, DB_PATH
│   └── package.json
├── src/
│   ├── api/                # Axios service layer (client, auth, books, loans, users, reports, messages)
│   ├── components/         # Reusable UI components
│   │   ├── auth/           # AuthLayout, InputField
│   │   ├── common/         # Button, ConfirmModal, Logo, ProtectedRoute
│   │   ├── layout/         # Navbar, Sidebar, Topbar, DashboardLayout, PublicLayout, Footer, PageBanner
│   │   ├── lading/         # Hero, FeatureSection, GetStartedCard, etc.
│   │   └── member/         # BookCard, LoansTable, StatCard, etc.
│   ├── pages/              # Page components
│   │   ├── admin/          # AdminDashboard, AdminBooks, AdminMembers, AdminLoans, AdminSettings, AdminProfile
│   │   ├── member/         # MemberDashboard, MemberBooks, MemberLoans, MemberProfile, BookDetails
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── BrowseBooks.jsx
│   │   ├── AboutPage.jsx
│   │   ├── ContactPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── store/              # Zustand stores (auth, book, loan, message, notification)
│   ├── config/             # navLink.js
│   ├── assets/             # Images
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── vite.config.js          # Vite + Tailwind + API proxy (/api → localhost:5000)
├── vercel.json             # SPA fallback for deployment
├── .oxlintrc.json          # Lint rules
├── package.json
└── README.md
```

---

## 🛠 Troubleshooting

| Problem | Solution |
|---------|----------|
| `EADDRINUSE: address already in use` | Kill existing node: `taskkill //F //IM node.exe` (Git Bash) or `Get-Process -Name node \| Stop-Process -Force` (PowerShell) |
| Frontend won't start (port 5173 busy) | Kill node processes, or run `npm run dev -- --port 5174` |
| "Unauthorized" on `/member/profile` | You're logged in as admin. Admins use `/admin/profile`, members use `/member/profile` |
| Can't access from other devices | Ensure host firewall allows port 5000, and use host's LAN IP (not `localhost`) |
| Data resets on restart | `library.sqlite` persists automatically. Don't delete it unless you want a fresh start |

---

## 📜 License

This is a sample student project. Feel free to use and modify.
