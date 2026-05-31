# 🛒 Smart Grocery List & Inventory Manager

A full-stack web application to manage your pantry inventory, track expiry dates, get low-stock alerts, and auto-generate shopping lists.

![Tech Stack](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge&logo=react)
![Backend](https://img.shields.io/badge/Backend-Python%20Flask-3776ab?style=for-the-badge&logo=python)
![Database](https://img.shields.io/badge/Database-SQLite-003b57?style=for-the-badge&logo=sqlite)
![Auth](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens)

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [API Endpoints](#-api-endpoints)
- [How to Run](#-how-to-run)
- [Screenshots](#-screenshots)
- [Learning Outcomes](#-learning-outcomes)
- [Interview Q&A](#-interview-qa)

---

## 🚨 Problem Statement

Every household faces three recurring problems:
1. **Forgetting** to restock items until they run out completely
2. **Wasting food** because expiry dates go unnoticed
3. **Disorganized shopping** — no shared list, duplicate purchases

This app solves all three with a real-time inventory dashboard, smart alerts, and auto-generated shopping lists.

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔐 JWT Auth | Secure register/login with token-based sessions |
| 📦 Inventory CRUD | Add, edit, delete grocery items with categories |
| ➕/➖ Quantity Buttons | Increment/decrement stock instantly |
| ⚠️ Low Stock Alerts | Auto-detect items below minimum stock level |
| ⏳ Expiry Alerts | Warn when items expire within 7 days |
| 🛒 Shopping List | Manual + auto-generated from low-stock items |
| 📊 Dashboard Charts | Pie + bar charts by category (Recharts) |
| 🔍 Search & Filter | Filter inventory by name or category |
| 🌙 Dark UI | Clean dark-themed responsive interface |

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 + Vite | UI framework & dev server |
| React Router v6 | Client-side routing |
| Axios | HTTP requests to backend |
| Recharts | Dashboard pie & bar charts |
| CSS Variables | Custom dark theme |

### Backend
| Technology | Purpose |
|-----------|---------|
| Python 3 + Flask | REST API server |
| Flask-CORS | Cross-origin requests from React |
| SQLite | Lightweight embedded database |
| Custom JWT | Token-based authentication (no extra deps) |
| hashlib / hmac | Password hashing & token signing |

---

## 🏗 Architecture

```
Browser (React SPA)
       │
       │  HTTP/JSON  (localhost:5173 → localhost:5000)
       ▼
┌─────────────────────────────────┐
│        Flask REST API           │
│  /api/auth  /api/items          │
│  /api/shopping  /api/alerts     │
│  /api/dashboard  /api/categories│
└────────────┬────────────────────┘
             │ SQLite queries
             ▼
┌─────────────────────────────────┐
│        SQLite Database          │
│  users  │  grocery_items        │
│          │  shopping_list        │
└─────────────────────────────────┘
```

### Request Flow
```
User Action → React Component → api.js (Axios)
    → Flask Route → Controller Logic → SQLite
    → JSON Response → React State Update → Re-render
```

### Database Schema
```
users
  id, name, email, password, created_at

grocery_items
  id, user_id, name, category, quantity, unit,
  min_stock, expiry_date, price, notes, created_at, updated_at

shopping_list
  id, user_id, item_id, custom_name, quantity,
  unit, checked, source, created_at
```

---

## 📁 Folder Structure

```
smartgrocery/                        ← Root project folder
│
├── smartgrocery/
│   ├── backend/                     ← Python Flask backend
│   │   ├── app.py                   ← Main server + all API routes
│   │   ├── requirements.txt         ← Python dependencies
│   │   └── smartgrocery.db          ← SQLite DB (auto-created on first run)
│   │
│   └── frontend/                    ← React + Vite frontend
│       ├── src/
│       │   ├── components/          ← Reusable UI components
│       │   │   ├── Navbar.jsx       ← Sidebar navigation
│       │   │   ├── ItemCard.jsx     ← Grocery item card with qty buttons
│       │   │   ├── ItemForm.jsx     ← Shared add/edit form
│       │   │   └── Modal.jsx        ← Reusable modal wrapper
│       │   ├── pages/               ← Full page components
│       │   │   ├── Login.jsx        ← Login page
│       │   │   ├── Register.jsx     ← Registration page
│       │   │   ├── Dashboard.jsx    ← Stats + charts overview
│       │   │   ├── Inventory.jsx    ← Full inventory with search/filter
│       │   │   ├── AddItem.jsx      ← Standalone add item page
│       │   │   ├── Shopping.jsx     ← Shopping list manager
│       │   │   └── Alerts.jsx       ← Low-stock & expiry alert tables
│       │   ├── services/
│       │   │   └── api.js           ← All Axios API calls
│       │   ├── context/
│       │   │   └── AuthContext.jsx  ← Global auth state (React Context)
│       │   ├── App.jsx              ← Routes + layout
│       │   ├── main.jsx             ← React entry point
│       │   └── index.css            ← All global styles
│       ├── index.html               ← HTML shell
│       ├── vite.config.js           ← Vite + proxy config
│       └── package.json             ← Node dependencies
│
├── start.bat                        ← One-click start (Windows)
├── start.sh                         ← One-click start (Mac/Linux)
├── .gitignore
└── README.md
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, receive JWT |
| GET  | `/api/auth/me` | Get current user (auth required) |

### Grocery Items
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/items` | List all items (supports `?search=&category=`) |
| POST   | `/api/items` | Create new item |
| PUT    | `/api/items/:id` | Update item |
| DELETE | `/api/items/:id` | Delete item |
| PATCH  | `/api/items/:id/quantity` | Increment/decrement quantity |

### Dashboard & Alerts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Stats, categories, recent activity |
| GET | `/api/alerts/low-stock` | Items at or below min stock |
| GET | `/api/alerts/expiry` | Items expiring within 7 days |

### Shopping List
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/shopping` | Get all shopping list entries |
| POST   | `/api/shopping` | Add item to list |
| POST   | `/api/shopping/generate` | Auto-generate from low-stock items |
| PATCH  | `/api/shopping/:id/check` | Check/uncheck item |
| DELETE | `/api/shopping/:id` | Remove item from list |
| DELETE | `/api/shopping/clear-checked` | Remove all checked items |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | Get all categories for current user |

---

## 🚀 How to Run

### Prerequisites
- **Python 3.8+** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)

### Option A: One-Click Start

**Windows:**
```bat
double-click  start.bat
```

**Mac / Linux:**
```bash
chmod +x start.sh
./start.sh
```

### Option B: Manual Start

**Terminal 1 — Backend**
```bash
cd smartgrocery/backend
pip install -r requirements.txt
python app.py
# Running on http://localhost:5000
```

**Terminal 2 — Frontend**
```bash
cd smartgrocery/frontend
npm install
npm run dev
# Running on http://localhost:5173
```

**Then open:** [http://localhost:5173](http://localhost:5173)

### Environment
No `.env` file needed — everything runs with defaults out of the box.  
For production, set `SECRET_KEY` as an environment variable in `app.py`.

---

## 📸 Screenshots to Capture (for GitHub)

Save these screenshots in a `docs/screenshots/` folder and link them here:

1. `register.png` — Registration page
2. `login.png` — Login page
3. `dashboard.png` — Dashboard with stat cards and charts
4. `inventory.png` — Inventory grid with item cards
5. `add-item.png` — Add item form
6. `edit-item.png` — Edit item modal
7. `low-stock.png` — Low stock alert table
8. `expiry.png` — Expiry alert table
9. `shopping.png` — Shopping list with auto-generate
10. `db.png` — SQLite data (use DB Browser for SQLite)

---

## 🎓 Learning Outcomes

By building this project you have practiced:

- ✅ **Full-Stack Architecture** — Separate frontend/backend with REST API
- ✅ **React Fundamentals** — Components, props, state, hooks (useState, useEffect, useContext, useCallback)
- ✅ **React Router v6** — Protected routes, navigation, redirects
- ✅ **Axios & API Integration** — JWT headers, interceptors, error handling
- ✅ **Flask REST API** — Routes, request/response, JSON, CORS
- ✅ **JWT Authentication** — Token creation, verification, expiry
- ✅ **SQLite + Raw SQL** — Schema design, CRUD, joins, aggregates
- ✅ **Data Visualization** — Recharts PieChart and BarChart
- ✅ **CSS Variables + Dark Theme** — Professional UI without a framework
- ✅ **Git & GitHub** — Commit discipline, .gitignore, README

---

## 💼 Interview Q&A

**Q1: Explain your project.**
> I built a full-stack Smart Grocery Inventory Manager. Users register, log in, and manage their pantry — adding items with quantities, expiry dates, and minimum stock levels. The app automatically detects low-stock and expiring items, displays them as alerts, and can auto-generate a shopping list from low-stock items. The frontend is React with Recharts for dashboards, the backend is Python Flask with SQLite, and authentication uses JWT tokens.

**Q2: What problem does it solve?**
> It prevents food waste from forgotten expiry dates, eliminates stockouts by alerting when items fall below minimum quantity, and removes the mental overhead of remembering what to buy by auto-generating a shopping list.

**Q3: How does JWT authentication work here?**
> On login, the Flask backend hashes the password and compares it to the stored hash. If it matches, it creates a JWT — a base64-encoded header, payload (with user ID and expiry), and HMAC-SHA256 signature. The React frontend stores this token in localStorage and sends it as a `Bearer` header on every API call. Flask verifies the signature before processing protected routes.

**Q4: How do low-stock alerts work?**
> Every grocery item has a `min_stock` field. The `/api/alerts/low-stock` endpoint runs: `SELECT * FROM grocery_items WHERE user_id=? AND quantity <= min_stock`. The Alerts page displays these items in a table with a button to add them directly to the shopping list.

**Q5: How does expiry detection work?**
> The backend computes today's date and adds 7 days to get a threshold. Items where `expiry_date <= threshold` are returned. The frontend calculates `daysLeft` by subtracting today from the expiry date and shows color-coded badges — red for expired, amber for expiring soon.

**Q6: What CRUD operations did you implement?**
> Full CRUD on grocery items — Create (POST /api/items), Read (GET /api/items with search/filter), Update (PUT /api/items/:id), Delete (DELETE /api/items/:id). Plus a PATCH endpoint for quantity delta updates without sending the full object.

**Q7: How is the React state structured?**
> I used React Context (`AuthContext`) for global user state and JWT management. Each page manages its own local state with `useState` and fetches data with `useEffect`. The `useCallback` hook prevents unnecessary re-fetches when search/filter params change in Inventory.

**Q8: Why SQLite instead of PostgreSQL/MongoDB?**
> SQLite requires zero setup — it's a single file, perfect for a portfolio demo that needs to run instantly on any machine. The schema and queries are identical to PostgreSQL, so it demonstrates the same SQL skills and can be swapped to PostgreSQL with one config change.

**Q9: How can this project be extended?**
> Barcode scanning via device camera, receipt OCR to auto-add items, WhatsApp/email reminders for expiry alerts, multi-user household sharing, recipe-based shopping list generation, spending analytics with price history, and a React Native mobile app using the same Flask API.

**Q10: What was the most challenging part?**
> Implementing JWT authentication from scratch without libraries — understanding base64url encoding, HMAC signing, and secure token comparison using `hmac.compare_digest` to prevent timing attacks. Also wiring React Context so the auth state persists correctly on page refresh by re-validating the stored token with `/api/auth/me`.

---

## 🏷 Suggested GitHub Setup

**Repo name:** `smart-grocery-inventory-manager`

**Description:** Full-stack grocery inventory app with React + Flask + SQLite. Features JWT auth, expiry alerts, low-stock detection, and auto-generated shopping lists.

**Tags:** `react` `python` `flask` `sqlite` `jwt` `full-stack` `inventory-management` `vite` `recharts` `portfolio-project`

---

## 📜 License

MIT — free to use, modify, and distribute.
