# 🎓 Academic Performance Analytics System (APAS)

A full-stack AI-powered web application for analyzing student academic performance using attendance, internal marks, semester results, lab performance, and placement readiness data. Provides AI-driven insights, risk predictions, weak subject detection, and personalized recommendations.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 8 |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Animations | Framer Motion |
| Backend | Flask (Python) |
| Database | SQLite (default) / MySQL |
| AI/Analytics | Pandas + Scikit-learn |

---

## 📁 Project Structure

```
academic-analytics/
├── frontend-app/          ← React + Vite Frontend
│   ├── src/
│   │   ├── pages/         ← 16 pages
│   │   ├── components/
│   │   │   ├── layout/    ← Navbar, Sidebar, Layout
│   │   │   ├── ui/        ← GlassCard, Button, Badge, Modal, DataTable, ProgressCircle, StatCard
│   │   │   └── charts/    ← Bar, Pie, Line, Area, Heatmap widgets
│   │   ├── context/       ← AuthContext, ThemeContext
│   │   └── services/      ← api.js (Axios)
│   └── package.json
│
└── backend/               ← Flask API
    ├── app/
    │   ├── models/        ← Student, Attendance, Marks, Lab, Placement
    │   └── routes/        ← auth, students, attendance, marks, analytics, predictions, reports
    ├── seed_data.py        ← Seeds 80 realistic students
    ├── requirements.txt
    └── run.py
```

---

## ⚡ Quick Start

### 1. Start the Frontend

```bash
cd frontend-app
npm install       # already done if you followed setup
npm run dev
```

Open → **http://localhost:5173**

> **The frontend works 100% standalone with built-in mock data — no backend required!**

---

### 2. Start the Backend (Optional — for live data)

**Install Python dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

**Run Flask server (auto-seeds SQLite DB on first start):**
```bash
python run.py
```

Backend runs on → **http://localhost:5000**

**To use MySQL instead of SQLite:**
```bash
set USE_SQLITE=false
set DB_USER=root
set DB_PASS=your_password
set DB_NAME=academic_analytics
python run.py
```

---

## 🔑 Demo Login

```
Email:    any@email.com
Password: demo123
```

---

## 📱 Pages & Features

| Page | Route | Description |
|---|---|---|
| 🏠 Home | `/` | Landing page with hero, stats counters, feature showcase |
| 🔐 Login | `/login` | Glassmorphism auth form |
| 📝 Signup | `/signup` | Registration form |
| 📊 Dashboard | `/dashboard` | Main analytics dashboard with 6 summary cards + 4 charts |
| 📅 Attendance | `/attendance` | Subject-wise tracking, alerts, trend charts |
| 📝 Marks | `/marks` | Tabbed view: Internal, Semester, CGPA, Grade Distribution |
| 📈 Performance | `/performance` | Full analytics: bar, pie, line, heatmap, rankings |
| 🔬 Labs | `/labs` | Lab scores, progress circles, experiment records |
| 💼 Placement | `/placement` | Readiness score, skill breakdown, suggestions |
| 🤖 Predictions | `/predictions` | AI risk predictions with confidence scores |
| ⚠️ Weak Subjects | `/weak-subjects` | AI-detected weak areas with improvement tips |
| 💡 Recommendations | `/recommendations` | Personalized AI action plans |
| 👥 Students | `/students` | Full CRUD student management with modals |
| 📋 Reports | `/reports` | Generate & preview 5 report types |
| ❓ Help | `/help` | AI chat assistant, FAQ accordion, contact form |
| ⚙️ Settings | `/settings` | Profile, notifications, security |

---

## 🎨 Design System

- **Background:** `#0A0A0A` / `#161616`
- **Accent:** `#FF8C00` (Orange) / `#FFB347` (Amber)
- **Text:** `#EDE9DD` / `#DCC9A9`
- **Style:** Glassmorphism cards, orange glow effects, smooth Framer Motion animations
- **Font:** Inter (Google Fonts)

---

## 🤖 AI Features

- **Risk Prediction** — Rule-based + ML scoring across attendance, marks, CGPA, lab performance
- **Weak Subject Detection** — Identifies subjects with avg < 60% or fail rate > 20%
- **Placement Readiness** — Weighted composite score across 5 skill dimensions
- **Recommendations** — Personalized action plans based on individual performance gaps

---

## 📦 Build for Production

```bash
cd frontend-app
npm run build
# Output: dist/
```
