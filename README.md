# Aurora Frontend — React App

## 🚀 Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start the app (make sure backend is running on port 5000)
```bash
npm start
```

App runs on: `http://localhost:3000`

> **Note:** The `"proxy": "http://localhost:5000"` in package.json automatically forwards all `/api/*` requests to your backend. No CORS issues!

---

## 📁 Project Structure

```
src/
├── App.js                  # Routes setup
├── api.js                  # Axios instance with JWT interceptor
├── index.js / index.css    # Entry point + global styles
├── context/
│   └── AuthContext.js      # Login state, user profile
├── components/
│   ├── Layout.js           # Sidebar + topbar shell
│   └── Layout.css
└── pages/
    ├── Login.js            # Login screen
    ├── Dashboard.js        # Main dashboard
    ├── Tasks.js            # Today's tasks + add/complete/delete
    ├── Analytics.js        # Charts, heatmap, streak stats
    └── Badges.js           # Badges & tier progression
```

---

## 🔐 Default Login
- **Username:** `admin`
- **Password:** `Aurora@2024`

---

## ✨ Features
- JWT auth with auto-redirect on token expiry
- Daily task creation with custom point values
- AI-powered point suggestions (via Claude API)
- Streak tracking with 1-day grace period
- Badge milestones: 3, 7, 14, 21, 31, 42, 63, 90 days
- Tier system: Silver → Gold → Platinum
- GitHub-style activity heatmap
- 14-day points history bar chart
- Responsive, clean design

---

## 🔗 Connecting to Backend
Make sure your backend (`aurora-backend`) is running on port 5000 before starting this app.
