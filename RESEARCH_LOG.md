# StackPilot – Research Log

This document captures the design research, algorithm decisions, and architectural trade-offs made during development.

---

## 1. Problem Domain Research

### Why Tech Stack Decisions Are Hard

Choosing a tech stack is one of the highest-leverage decisions a startup makes. Common failure modes:

- **Premature optimization** — choosing for scale before validation
- **Team mismatch** — choosing an elegant stack the team can't execute in
- **Hype-driven choice** — following trends without evaluating fit
- **Analysis paralysis** — too many variables, no structured process

### Existing Approaches

| Approach | Problem |
|---|---|
| Blog posts & opinion pieces | Subjective, not tailored to specific startup context |
| Stack Overflow polls | Popularity ≠ fit |
| Vendor comparisons | Biased, incomplete criteria |
| AI chatbot answers | Black-box, not reproducible, context-unaware |
| **MCDA (this system)** | Transparent, deterministic, context-aware ✅ |

---

## 2. Algorithm Selection — MCDA Decision

### Evaluated Options

| Algorithm | Pros | Cons | Chosen? |
|---|---|---|---|
| **Weighted Sum Model (WSM)** | Simple, transparent, auditable | Assumes criteria independence | ✅ Yes |
| AHP (Analytic Hierarchy Process) | Handles pair comparisons | Very complex UX, overkill | No |
| TOPSIS | Considers ideal point | Harder to explain to users | No |
| ELECTRE | Strong ordinal preference | Complex, not intuitive | No |
| Pure AI ranking | Flexible | Non-deterministic, black-box | No |

**Decision: WSM** — best fit for a startup tool where transparency and simplicity are paramount.

### WSM Formula

```
score(stack) = Σ [ w_i_normalized × adjusted_score(stack, criterion_i) ]

where:
  w_i_normalized = w_i / Σ(w_j)        [sums to 1.0]
  adjusted_score = raw_score             [if higherIsBetter]
                 = 10 - raw_score        [if lowerIsBetter, e.g. cost]
```

The `higherIsBetter` flag handles inverting criteria like cost, where a lower number (10 = maximally expensive) should contribute negatively.

---

## 3. Weight Normalization Design

### Decision: Separate raw weight input from normalized computation

**Rationale**: Users should think in *relative* terms ("Performance is twice as important as cost"). If forced to enter percentages that sum to 100%, every adjustment requires re-editing other criteria.

**Implementation**: Raw weights (any positive float) are stored. Normalization happens at decision computation time. Each criterion's effective weight is `w_i / Σ(all weights)`.

---

## 4. Sensitivity Analysis Design

### Purpose

Sensitivity analysis answers: *"How robust is the ranking?"* A decision where the top-2 stacks swap with a 5% weight change is less trustworthy than one where the gap is large.

### Approach

We implemented **single-criterion perturbation**:
1. Take the base ranking
2. For each criterion: create two copies of the criteria list — one with weight +Δ, one with weight −Δ
3. Recompute WSM for both
4. Check if the winner changed → if so, mark criterion as a **swing criterion**

This runs entirely in-memory using the same `computeScores()` function — no DB access, no duplication of logic.

---

## 5. AI Integration Design

### Design Constraint: AI Must Not Compute Rankings

**Rationale**: LLMs are non-deterministic. If AI computed rankings, two users with identical data could get different results. This would undermine the tool's core value proposition: transparency and reproducibility.

### Chosen Approach: Two-Layer Architecture

```
Layer 1 (Always runs): Rule-based explanation engine
  → derives reasoning from score data using deterministic rules
  → output is always reproducible

Layer 2 (Optional): AI polish layer
  → receives already-computed explanation text
  → improves language quality only
  → cannot alter scores, weights, or conclusions
```

### AI Fallback Strategy

If `OPENAI_API_KEY` is absent or the API call fails, the system gracefully returns the raw explanation. The rest of the application is completely unaffected.

---

## 6. Database Schema Decisions

### Why Criterion weights are stored raw, not normalized

See §3 above. This avoids a race condition: if two criteria are being adjusted simultaneously and the API recalculates on every save, intermediate states could produce confusing normalized values.

### Why ratings are stored as a Map on TechStack (not a join table)

A join table for `(stack, criterion) → score` would require 3 models for a simple relationship. Since stacks and criteria are always read together within a project, co-locating ratings on the stack document simplifies queries significantly and avoids N+1 patterns.

### Why Decision stores a criteria snapshot

Criteria weights can change after a decision is saved. The `criteriaSnapshot` field captures the exact state used for that decision, preserving the audit trail even if weights are later modified.

---

## 7. Frontend State Management Decision

### Why Context API instead of Redux or Zustand

StackPilot has a small, linear data flow:
`Project → (Stacks + Criteria) → Decision`

Redux would add significant boilerplate for this moderate complexity. Context API with `useCallback` for memoized handlers provides clean state isolation without overhead.

Zustand was considered but deemed unnecessary given the limited number of global state slices.

---

## 8. Radar Chart Library Selection

| Library | Bundle Size | React Integration | Radar Support |
|---|---|---|---|
| Chart.js + react-chartjs-2 | ~200KB | ✅ Native hooks | ✅ First-class |
| Recharts | ~250KB | ✅ React-first | ✅ Good |
| D3 | ~500KB | Manual wrapping | Custom build required |
| Victory | ~300KB | ✅ React-first | ✅ Limited |

**Decision: Chart.js** — industry-standard, excellent radar chart support, compatible with Vite/ESM.

---

## 9. References & Prior Art

- **MCDA / MCDM**: Hwang, C.L. & Yoon, K. (1981). *Multiple Attribute Decision Making: Methods and Applications*
- **WSM**: Afshari, A. et al. (2010). *Simple Additive Weighting approach to Personnel Selection problem*
- **Sensitivity in MCDM**: Saltelli, A. et al. (2019). *Why So Many Published Sensitivity Analyses Are False*
- **Decision Transparency**: Gunning, D. (2017). *Explainable Artificial Intelligence (XAI)*. DARPA program
- **Startup Tech Decisions**: Kleppmann, M. (2017). *Designing Data-Intensive Applications* — criteria framework for technology evaluation
