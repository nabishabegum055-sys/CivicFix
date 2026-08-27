# CivicFix AI - Smart Civic Issue Reporting & Resolution Platform

Production-style full-stack civic technology platform connecting citizens, municipal administrators, and department officers for AI-powered issue reporting, automated triage, smart priority scoring, duplicate detection, and transparent resolution tracking.

---

## 🏛️ System Architecture & Folder Structure

```
civicfix-ai/
├── server/                    # Backend API Architecture
│   ├── config/                # Database & Cloudinary configurations
│   ├── controllers/           # Request handlers (auth, issues, admin, officer, etc.)
│   ├── models/                # Mongoose schemas (User, Issue, Comment, Notification, etc.)
│   ├── routes/                # Express REST API routes
│   ├── middleware/            # Auth, role authorization, file upload, error handling
│   ├── services/              # Gemini AI analysis, duplicate detection, priority scoring
│   └── utils/                 # Geocoding, formatting, helper utilities
│
├── src/                       # Frontend Architecture (React + Vite + Tailwind)
│   ├── components/            # Reusable UI (Navbar, MapView, Timeline, Badges, Modals)
│   ├── pages/                 # Route views (Home, Report, IssueDetails, Dashboards)
│   ├── layouts/               # Role-based protected layouts (Citizen, Admin, Officer)
│   ├── services/              # Axios API clients
│   ├── hooks/                 # Custom React hooks (useAuth, useGeolocation, useNotifications)
│   ├── utils/                 # Formatters, distance calculations, badge rules
│   └── types/                 # Shared TypeScript interfaces & types
│
├── uploads/                   # Local image storage fallback
├── server.ts                  # Main Express + Vite integration entry point
├── package.json               # Full-stack dependencies & build scripts
├── metadata.json              # App capabilities & permissions
└── .env.example               # Environment variable declarations
```

---

## 📦 Required Environment Variables

Create a `.env` file based on `.env.example`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/civicfix_ai
JWT_SECRET=civicfix_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key_here
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## 👥 Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Citizen** | `citizen@civicfix.com` | `Citizen@123` |
| **Admin** | `admin@civicfix.com` | `Admin@123` |
| **Department Officer** | `officer@civicfix.com` | `Officer@123` |

---

## 🚀 Installation & Run Commands

```bash
# 1. Install all dependencies
npm install

# 2. Start full-stack development server
npm run dev

# 3. Build for production
npm run build

# 4. Start production server
npm start
```
