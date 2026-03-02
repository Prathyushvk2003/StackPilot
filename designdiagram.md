# StackPilot – Design & Architecture Diagrams

This document contains the Graphviz (DOT language) source code for the architectural diagrams of the StackPilot system.
You can view these diagrams by pasting the code into any Graphviz viewer (such as [GraphvizOnline](https://dreampuf.github.io/GraphvizOnline/) or [WebGraphviz](http://www.webgraphviz.com/)).

---

## 1. Data Flow Diagram (DFD)

This diagram maps how data (Projects, Stacks, Criteria, and Weights) flows from the user interface down through the APIs and into the decision engine to produce the final rankings.

![Data Flow Diagram](./data-flow-diagram.png)

```dot
digraph DataFlowDiagram {
    rankdir=LR;
    node [shape=record, fontname="Arial", style="filled", fillcolor="#f8f9fa"];
    edge [fontname="Arial", fontsize=10, color="#4f46e5"];

    // External Entity
    User [shape=ellipse, fillcolor="#eef2ff", label="User (Startup Founder)"];

    // Processes (Frontend -> API -> Engine)
    subgraph cluster_Frontend {
        label="Frontend Application";
        style=dashed;
        color="#818cf8";
        captureProfile [label="1.0\nCapture Startup Profile" shape=circle];
        captureInputs [label="2.0\nCapture Stacks & Criteria\n(with raw weights)" shape=circle];
        displayResults [label="6.0\nDisplay Ranked Results\n& Visualizations" shape=circle];
    }

    subgraph cluster_Backend {
        label="Backend Server";
        style=dashed;
        color="#ec4899";
        APIRouting [label="3.0\nAPI Routing & Validation" shape=circle];
        MCDAEngine [label="4.0\nMCDA Decision Engine" shape=circle fillcolor="#e0e7ff"];
        AILayer [label="5.0\nAI Polisher (Optional)" shape=circle fillcolor="#fdf4ff"];
    }

    // Data Stores (MongoDB)
    DB_Projects [shape=cylinder, fillcolor="#d1fae5", label="Projects DB"];
    DB_Stacks [shape=cylinder, fillcolor="#d1fae5", label="TechStacks DB"];
    DB_Criteria [shape=cylinder, fillcolor="#d1fae5", label="Criteria DB"];
    DB_Decisions [shape=cylinder, fillcolor="#d1fae5", label="Decisions DB"];

    // Flows
    User -> captureProfile [label=" Profile Data"];
    captureProfile -> APIRouting [label=" POST /projects"];
    APIRouting -> DB_Projects [label=" Save Profile"];

    User -> captureInputs [label=" Candidates & Ratings"];
    captureInputs -> APIRouting [label=" POST /stacks\nPOST /criteria"];
    APIRouting -> DB_Stacks [label=" Save Stacks"];
    APIRouting -> DB_Criteria [label=" Save Criteria\n& Raw Weights"];

    User -> APIRouting [label=" Run Evaluation\n(POST /decide)"];
    
    APIRouting -> MCDAEngine [label=" Trigger Decision"];
    DB_Stacks -> MCDAEngine [label=" Read Stacks\n& Ratings"];
    DB_Criteria -> MCDAEngine [label=" Read Criteria"];
    
    MCDAEngine -> AILayer [label=" Raw Explanation Text"];
    AILayer -> APIRouting [label=" Polished Text"];
    MCDAEngine -> APIRouting [label=" Ranked Stacks\n& Normalized Weights"];
    
    APIRouting -> DB_Decisions [label=" Save Audit Trail"];
    APIRouting -> displayResults [label=" JSON Decision Payload"];
    displayResults -> User [label=" Visual Rankings\n& Radar Chart"];
}
```

---

## 2. Component Diagram

This diagram shows the modular structure of the full-stack system, highlighting the strict separation between the API routes, the pure-function decision engine, the AI layer, and database models.

![Component Diagram](./component-diagram.png)

```dot
digraph ComponentDiagram {
    rankdir=TB;
    node [shape=component, fontname="Arial", style="filled", fillcolor="#f1f5f9", margin=0.2];
    edge [fontname="Arial", fontsize=10];

    // Frontend Nodes
    subgraph cluster_Client {
        label="Frontend Client (React/Vite)";
        style=rounded;
        bgcolor="#f8fafc";
        UI_Pages [label="React Pages\n(Home, Eval, Results)"];
        UI_Components [label="React Components\n(RadarChart, Forms)"];
        Context [label="DecisionContext\n(Global State)"];
        API_Client [label="Axios API Client"];

        UI_Pages -> UI_Components;
        UI_Components -> Context;
        Context -> API_Client;
    }

    // Backend Nodes
    subgraph cluster_Server {
        label="Express Backend Server";
        style=rounded;
        bgcolor="#fdf8f6";

        subgraph cluster_Routes {
            label="API Interfaces";
            style=dotted;
            Router [label="Express Router\n(/projects, /stacks, /decide)"];
            Middleware [label="Middleware\n(Validation, Error Handling)"];
        }

        subgraph cluster_CoreLogic {
            label="Core Logic Modules";
            style=dotted;
            bgcolor="#eef2ff";
            DecisionEngine [label="Decision Engine\n(decisionEngine.js)"];
            Normalizer [label="Weight Normalizer\n(normalizer.js)"];
            ExplanationEng [label="Explanation Engine\n(explanationEngine.js)"];
            Sensitivity [label="Sensitivity Analysis\n(sensitivityAnalysis.js)"];
        }

        AIPolisher [label="AI Integration Layer\n(OpenAI API Wrapper)"];
        
        Models [label="Mongoose Models\n(Project, Stack, Criterion)"];
        ConfigDB [label="Database config\n(db.js)"];
    }

    // External
    MongoDB [shape=cylinder, label="MongoDB\n(Database)"];
    OpenAI [shape=cloud, label="OpenAI API\n(LLM Service)"];

    // Relationships
    API_Client -> Router [label="HTTP REST Calls", dir=both];
    Router -> Middleware;
    Middleware -> Router;
    
    // Core Logic connections
    Router -> DecisionEngine [label="Execute MCDA"];
    Router -> ExplanationEng [label="Generate Reasoning"];
    Router -> Sensitivity [label="Run Perturbations"];
    Router -> AIPolisher [label="Format Text"];
    
    DecisionEngine -> Normalizer [label="Normalize Weights"];
    
    // DB & External
    Router -> Models [label="CRUD operations"];
    Models -> ConfigDB;
    ConfigDB -> MongoDB [label="TCP connection", dir=both];
    
    AIPolisher -> OpenAI [label="Optional HTTP request", dir=both, style=dashed];
}
```

---

## 3. Decision Logic Diagram (MCDA Weighted Sum Model)

This flow chart details the exact deterministic logic that happens inside the `decisionEngine.js` when computing the final rankings. It proves the calculation is a traceable algorithm rather than a black box.

![Decision Logic Diagram](./decision-logic.png)

```dot
digraph DecisionLogic {
    rankdir=TD;
    node [shape=box, fontname="Arial", style="rounded,filled", fillcolor="#ffffff", color="#4338ca"];
    edge [fontname="Arial", fontsize=10, color="#64748b"];

    Start [shape=oval, fillcolor="#10b981", fontcolor="white", label="Start Evaluation Phase"];
    
    Input_Criteria [shape=parallelogram, fillcolor="#fef9c3", label="Read N Criteria\nwith Raw Weights (W_raw)"];
    Input_Stacks [shape=parallelogram, fillcolor="#fef9c3", label="Read M Candidate Stacks\nwith Target Scores (0-10)"];

    SumWeights [label="Calculate sum of all Raw Weights: Σ(W_raw)"];
    NormalizeWeights [label="For each criterion:\nNormalized Weight (W_norm) = W_raw / Σ(W_raw)"];
    
    VerifyNormalization [shape=diamond, fillcolor="#fed7aa", label="Do W_norm\nsum to 1.0?"];

    ForEachStack [shape=hexagon, fillcolor="#e0e7ff", label="For each Stack in Candidates:"];
    InitScore [label="Set Stack.TotalScore = 0"];
    
    ForEachCriterion [shape=hexagon, fillcolor="#e0e7ff", label="For each Criterion in profile:"];
    
    CheckType [shape=diamond, fillcolor="#fed7aa", label="Is 'Higher is Better'?"];
    
    ScoreDirect [label="Assigned Score (S) = Raw Score (0-10)"];
    ScoreInvert [label="Assigned Score (S) = 10 - Raw Score"];
    
    WeightedContribution [label="Weighted Contribution = W_norm * S"];
    AddContribution [label="Stack.TotalScore += Weighted Contribution"];
    
    SortStacks [label="Sort all Stacks by\nTotalScore in descending order"];
    AssignRanks [label="Assign Ranks 1 to M"];
    GenerateAudit [label="Generate Audit Document\n(Score Breakdown per Criterion)"];
    
    End [shape=oval, fillcolor="#ef4444", fontcolor="white", label="Return Ranked Result to User"];

    // Workflow Path
    Start -> Input_Criteria;
    Start -> Input_Stacks;
    
    Input_Criteria -> SumWeights;
    SumWeights -> NormalizeWeights;
    NormalizeWeights -> VerifyNormalization;
    
    VerifyNormalization -> ForEachStack [label="Yes"];
    VerifyNormalization -> Error [label="No (Weight Error)", style=dashed];
    
    Input_Stacks -> ForEachStack;
    
    ForEachStack -> InitScore;
    InitScore -> ForEachCriterion;
    
    ForEachCriterion -> CheckType;
    CheckType -> ScoreDirect [label="Yes (e.g., Performance)"];
    CheckType -> ScoreInvert [label="No (e.g., Cost)"];
    
    ScoreDirect -> WeightedContribution;
    ScoreInvert -> WeightedContribution;
    
    WeightedContribution -> AddContribution;
    AddContribution -> ForEachCriterion [label="Next Criterion"];
    
    // When Criteria loop finishes
    AddContribution -> ForEachStack [label="Next Stack", style=dashed];
    
    // When Stack loop finishes
    ForEachStack -> SortStacks [label="All Stacks Processed", style=dotted];
    
    SortStacks -> AssignRanks;
    AssignRanks -> GenerateAudit;
    GenerateAudit -> End;
    
    // Hidden nodes for layout
    Error [shape=oval, fillcolor="#ef4444", fontcolor="white", label="Throw Error"];
}
```
