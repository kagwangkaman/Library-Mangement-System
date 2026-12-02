# SilidAklat | Library Management System

Full-stack Library Management System with **React 19 + Vite + Tailwind CSS v4 + Zustand** (frontend) and **Express + SQLite** (backend API).

## 📋 Prerequisites

- **Node.js** v18 or higher
- Two terminal windows (one for API server, one for frontend)

---

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
# Frontend (project root)
npm install

# Backend (server folder)
cd server
npm install
cd ..
```

### Step 2: Kill Any Stuck Processes (if ports are in use)

**PowerShell (run as Administrator):**
```powershell
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

**Git Bash / MSYS2:**
```bash
taskkill //F //IM node.exe
```

### Step 3: Start the API Server (Terminal 1)

```bash
cd server
npm run dev
```

Server runs on `http://0.0.0.0:5000` — browse at **`http://localhost:5000`**

### Step 4: Start the Frontend (Terminal 2)

```bash
npm run dev
```

Frontend runs on **`http://localhost:5173`**

### Step 5: Open the App

Visit **`http://localhost:5173`** in your browser.

---

## 🔑 Default Credentials

| Email | Password | Role | Portal |
|-------|----------|------|--------|
| `admin@library.com` | `admin123` | admin | `/admin` |
| *(register yourself)* | *(your choice)* | member | `/member` |

Members register at `/register` with any email and password (min 8 characters).

### Demo accounts

The demo deployment seeds 10 sample members with different request, loan, overdue, return, cancellation, and fine-payment states. All demo accounts use `DemoLibrary123!`:

`demo.member01@example.test` through `demo.member10@example.test`

These are fictitious accounts using the reserved `.test` domain. Demo data is enabled on Render with `ENABLE_DEMO_DATA=true`; in local development it is enabled by default unless explicitly disabled with `ENABLE_DEMO_DATA=false`.

### Password reset email

Configure these environment variables on the API server to enable password reset:

- `RESEND_API_KEY`: Resend API key (keep it private; do not commit it).
- `RESEND_FROM_EMAIL`: sender address verified with Resend.
- `FRONTEND_URL`: deployed frontend origin, such as `https://your-library-app.vercel.app`.

Reset links expire after one hour and can only be used once. Until these values are configured, users should contact the library administrator to recover access.

### Fine payments

The **Pay fine (Demo)** button records the fine as paid for demonstration only. It does not collect or transfer real money. When offline, saved loan details and demo payments are kept in this browser; pending demo payments sync automatically when the connection returns. The member must have loaded their loan list at least once before going offline. For real cash payments, the librarian should verify the cash received before marking the fine paid.

---

## 🌐 Access from Other Devices (Same LAN)

The server binds to `0.0.0.0:5000`, reachable from any device on the same Wi-Fi.

1. Find host's LAN IP: run `ipconfig` → IPv4 Address (e.g., `192.168.1.42`)
2. Other devices visit: `http://<host-ip>:5000` (API) or `http://<host-ip>:5173` (frontend)
3. Allow port 5000 through Windows Firewall:
   ```powershell
   netsh advfirewall firewall add rule name="Library API" dir=in action=allow protocol=TCP localport=5000
   ```

> **LAN only.** Not accessible over the public internet without port forwarding or a tunnel.

---

## 💾 Database

- **File:** `library.sqlite` (project root, created on first server run)
- **Persistence:** Survives server restarts — does **not** auto-reset
- **Seed data:** 1 admin + 12 general books with original local cover art + 10 original Philippine folklore stories + default settings (14-day loan, ₱5/day fine). Demo mode also seeds 10 fictitious members and sample loan/fine scenarios.
- **Reset:** Delete `library.sqlite` and restart the server to regenerate from seed

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/health` | Health check | None |
| `POST` | `/api/auth/register` | Register member | None |
| `POST` | `/api/auth/login` | Login (returns JWT) | None |
| `POST` | `/api/auth/forgot-password` | Email a one-hour password reset link through Resend | None |
| `POST` | `/api/auth/reset-password` | Set a new password with a reset token | None |
| `GET` | `/api/auth/me` | Verify token | Bearer |
| `GET` | `/api/books` | List books (`?q=`, `?category=`, `?available_only=true`) | None |
| `POST` | `/api/books` | Add book | Admin |
| `PUT` | `/api/books/:id` | Edit book | Admin |
| `DELETE` | `/api/books/:id` | Delete book | Admin |
| `GET` | `/api/loans` | List loans (`?user_id=`, `?status=`) | Bearer |
| `POST` | `/api/loans` | Borrow request | Member |
| `PATCH` | `/api/loans/:id` | Approve/Reject request | Admin |
| `PATCH` | `/api/loans/:id/cancel` | Cancel own pending borrow request | Member |
| `PATCH` | `/api/loans/:id/return` | Return book (+ fine if overdue) | Member/Admin |
| `PATCH` | `/api/loans/:id/pay-fine` | Record a demo fine payment (no money charged) | Member |
| `GET` | `/api/users` | List all users | Admin |
| `PATCH` | `/api/users/:id` | Change role (admin/member) | Admin |
| `PATCH` | `/api/users/me` | Update own profile | Bearer |
| `PATCH` | `/api/users/me/password` | Change own password | Bearer |
| `POST` | `/api/messages` | Send contact message | None |
| `GET` | `/api/reports` | Admin statistics | Admin |
| `PATCH` | `/api/reports/settings` | Update loan period and overdue fine | Admin |

---

## 🛑 Stop the Servers

**PowerShell (as Administrator):**
```powershell
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

**Git Bash:**
```bash
taskkill //F //IM node.exe
```

---

## 🔐 Route Access Matrix

| Route | Required Role | Access |
|-------|--------------|--------|
| `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/books`, `/about`, `/contact` | none | Everyone |
| `/member/*` | `member` | Members only |
| `/admin/*` | `admin` | Admin only |

- **Admin portal:** `/admin` → dashboard, manage books, manage members, borrow requests, reports & settings, profile
- **Member portal:** `/member` → dashboard, browse books, my loans, my profile

---

## 🧪 Testing cURL Examples

```bash
# Health check
curl http://localhost:5000/api/health

# Login admin
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@library.com","password":"admin123"}'

# Register member
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d '{"name":"John Doe","email":"john@library.com","password":"member1234"}'

# List books
curl http://localhost:5000/api/books | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).length+' books'))"

# List all users (admin token required)
curl -H "Authorization: Bearer <TOKEN>" http://localhost:5000/api/users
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
│   ├── api/                # Axios service layer
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   │   ├── admin/          # AdminDashboard, AdminBooks, AdminMembers, AdminLoans, AdminSettings, AdminProfile
│   │   └── member/         # MemberDashboard, MemberBooks, MemberLoans, MemberProfile, BookDetails
│   ├── store/              # Zustand stores
│   ├── App.jsx
│   └── main.jsx
├── vite.config.js          # Vite + Tailwind + API proxy
├── vercel.json             # SPA fallback for deployment
├── DEPLOYMENT.md           # Detailed deployment guide
├── package.json
└── README.md
```

---

## 🛠 Troubleshooting

| Problem | Solution |
|---------|----------|
| `EADDRINUSE: address already in use` | Kill node processes (see Step 2 above) |
| Frontend won't start (port 5173 busy) | Kill node processes, or run `npm run dev -- --port 5174` |
| Blank page after login | Open browser DevTools (F12) → Console to see error; ensure server is running on port 5000 |
| Can't access from other devices | Ensure firewall allows port 5000; use host's LAN IP |
| Data resets on restart | `library.sqlite` persists automatically — don't delete unless resetting |

---

## 📜 License

Sample student project — free to use and modify.
