# StackPilot – Build Process

This document details every step required to install, configure, and run StackPilot from scratch.

---

## Prerequisites

| Tool | Minimum Version | Purpose |
|---|---|---|
| Node.js | ≥ 18.0.0 | JavaScript runtime for both frontend and backend |
| npm | ≥ 9.0.0 | Package manager |
| MongoDB | ≥ 6.0 | Primary database (Community or Atlas) |
| Git | Any | Source control |

---

## Step 1 — Clone / Navigate to Project

```bash
# If cloning fresh
git clone <repo-url>
cd stackpilot

# Or navigate to existing directory
cd d:\VONNUE\stackpilot
```

---

## Step 2 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Dependencies installed:
# express          — HTTP server framework
# mongoose         — MongoDB ODM
# dotenv           — Environment variable loader
# cors             — Cross-origin resource sharing
# helmet           — HTTP security headers
# express-validator — Input validation
```

### Configure Environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stackpilot
NODE_ENV=development
# OPENAI_API_KEY=sk-...   <- optional: enables AI explanation polishing
```

> **MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string.

### Start Backend

```bash
# Development (auto-restart on file changes — install nodemon optionally)
npm run dev

# Or plain node
node server.js

# Expected output:
# ✅ MongoDB Connected: localhost
# 🚀 StackPilot API running on http://localhost:5000
# AI polishing: ⬜ disabled (no OPENAI_API_KEY)
```

---

## Step 3 — Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Dependencies installed:
# react + react-dom        — UI framework
# react-router-dom v6      — Client-side routing
# react-hot-toast          — Toast notifications
# axios                    — HTTP client
# chart.js + react-chartjs-2 — Radar chart

# Dev dependencies:
# vite + @vitejs/plugin-react — Dev server & bundler
# tailwindcss + autoprefixer + postcss — CSS framework
```

### Start Frontend

```bash
npm run dev

# Expected output:
#   VITE v5.x.x  ready in 400ms
#   Local: http://localhost:5173/
#   Network: http://0.0.0.0:5173/
```

> The Vite dev server proxies all `/api/*` requests to `http://localhost:5000` automatically.

---

## Step 4 — Verify the Full Stack

1. Open `http://localhost:5173` in your browser
2. Check API health: `curl http://localhost:5000/health`
3. Expected response:
   ```json
   { "status": "ok", "service": "StackPilot API", "timestamp": "..." }
   ```

---

## Step 5 — End-to-End Test Flow

```
1. Click "Start New Evaluation"
2. Fill: Name="My SaaS", Stage=MVP, TeamSize=5, Budget=Seed, ProductType=SaaS, Scale=Medium
3. Click "Continue to Evaluation"
4. Add stacks tab: Add "MERN Stack" and "Next.js + Supabase"
5. Rate each stack (click "Star Rate" on each card)
6. Criteria tab: Add "Development Speed" (weight=8), "Cost" (weight=6, lower=better), "Scalability" (weight=7)
7. Click "Run Evaluation →"
8. Results page: Verify ranking table, radar chart, breakdown table appear
9. Adjust weight sliders in Sensitivity panel → verify rankings update
10. Click "Export Summary (JSON)" → verify download
```

---

## Optional: Enable AI Explanation Polishing

```bash
# Add to backend/.env:
OPENAI_API_KEY=sk-your-key-here

# Restart backend
npm run dev
```

The AI call only polishes the explanation text language — scores and rankings are computed before and remain unchanged.

---

## Build for Production

```bash
# Frontend
cd frontend
npm run build
# → outputs to frontend/dist/

# Backend: no build step needed — runs directly with Node.js
# For production, use PM2 or Docker
```

---

## Troubleshooting

| Issue | Solution |
|---|---|
| `MongoDB connection error` | Ensure MongoDB is running: `mongod --dbpath /data/db` |
| `CORS error` in browser | Ensure backend is running on port 5000 |
| `Cannot GET /api/...` | Check backend started successfully |
| Charts not rendering | Ensure Chart.js version ≥ 4 (included in package.json) |
| Tailwind styles missing | Run `npm install` in frontend, ensure PostCSS config exists |
