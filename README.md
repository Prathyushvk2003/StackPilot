# StackPilot – Tech Stack Decision Companion

> A transparent, data-driven full‑stack web application that helps startup founders choose the right technology stack using a deterministic **Multi-Criteria Decision Analysis (MCDA)** model.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🏗️ Startup Profile | Define stage, team size, budget, product type & scalability |
| 🧱 Stack Input | Add N candidate stacks with per-criterion ratings (0–10) |
| ⚙️ Criteria & Weights | Add weighted evaluation criteria with live normalization |
| 🧮 MCDA Engine | Deterministic Weighted Sum Model — zero black-box logic |
| 🕸️ Radar Chart | Chart.js radar comparing all stacks across all criteria |
| 🔬 Score Breakdown | Transparent per-criterion weighted contribution matrix |
| 🔄 Sensitivity Analysis | Live ranking updates as you drag weight sliders |
| 📝 Rule-based Explanations | Deterministic human-readable reasoning, no AI required |
| 🤖 Optional AI Polish | GPT polishes explanation text (scores never changed by AI) |
| 💾 Export | Full decision summary as downloadable JSON |

---

## 🏛️ Architecture

```
stackpilot/
├── backend/              # Node.js + Express + MongoDB
│   ├── config/db.js      # MongoDB connection
│   ├── models/           # Project, TechStack, Criterion, Decision
│   ├── engine/           # decisionEngine · normalizer · sensitivityAnalysis · explanationEngine
│   ├── ai/               # aiPolisher (optional, language only)
│   ├── routes/           # projects · stacks · criteria · decisions · export
│   ├── middleware/        # validate · errorHandler
│   └── server.js         # Express entry point
│
└── frontend/             # React + Vite + Tailwind + Chart.js
    └── src/
        ├── api/          # Axios client — all API calls centralised
        ├── context/      # DecisionContext — global state
        ├── pages/        # Home · NewProject · Evaluate · Results
        └── components/   # Navbar · StackInput · CriteriaManager · RadarChart
                          # ExplanationPanel · SensitivityPanel · ExportButton
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally on `mongodb://localhost:27017` (or update `MONGO_URI`)

### 1. Backend
```bash
cd stackpilot/backend
npm install
# Configure .env if needed (MONGO_URI, OPENAI_API_KEY)
npm run dev
# → http://localhost:5000
```

### 2. Frontend
```bash
cd stackpilot/frontend
npm install
npm run dev
# → http://localhost:5173
```

### 3. Use the App
1. Open `http://localhost:5173`
2. Click **"Start New Evaluation"**
3. Fill in startup profile → continue
4. Add ≥ 2 tech stacks, rate each criterion
5. Add ≥ 1 criterion with a weight
6. Click **"Run Evaluation"**
7. View ranking, radar chart, sensitivity, and explanation
8. Export your decision as JSON

---

## 🔑 Environment Variables (backend/.env)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | API server port |
| `MONGO_URI` | Yes | `mongodb://localhost:27017/stackpilot` | MongoDB connection string |
| `OPENAI_API_KEY` | Optional | — | Enables AI explanation polishing |
| `NODE_ENV` | No | `development` | Environment mode |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create startup profile |
| GET | `/api/projects` | List all projects |
| GET/PUT/DELETE | `/api/projects/:id` | Manage project |
| POST/GET | `/api/projects/:id/stacks` | Add/list stacks |
| PUT/DELETE | `/api/projects/:id/stacks/:sid` | Edit/remove stack |
| POST/GET | `/api/projects/:id/criteria` | Add/list criteria |
| PUT/DELETE | `/api/projects/:id/criteria/:cid` | Edit/remove criterion |
| POST | `/api/projects/:id/decide` | **Run MCDA engine** |
| POST | `/api/projects/:id/sensitivity` | Sensitivity analysis |
| GET | `/api/projects/:id/decisions` | List past decisions |
| GET | `/api/projects/:id/export` | Download JSON summary |

---

## 🧠 Decision Algorithm

The ranking uses the **Weighted Sum Model (WSM)**:

```
score(stack) = Σ [ normalizedWeight(criterion_i) × adjustedScore(stack, criterion_i) ]
```

Where:
- `normalizedWeight = rawWeight / Σ(allRawWeights)` — always sums to 1.0
- `adjustedScore = rawScore` if `higherIsBetter=true`, else `10 - rawScore`
- Stacks are ranked highest-score-first

**AI is never involved in computing scores.** It optionally improves explanation text language only.

---

## 🛡️ Design Principles

- **Explainability over black-box logic** — every score contribution is visible
- **Determinism** — same inputs always produce same output
- **Clean separation** — engine / AI / persistence are independent modules
- **No hardcoded outcomes** — all rankings computed from user inputs only

---

## 📁 See Also
- [BUILD_PROCESS.md](./BUILD_PROCESS.md)
- [RESEARCH_LOG.md](./RESEARCH_LOG.md)
