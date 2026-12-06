# Flow run architecture

Parts marked **(planned)** are not built yet.

## Components

```mermaid
flowchart LR
  subgraph Browser["Browser: localhost:5173"]
    UI["React Flow canvas<br/>src/App.tsx"]
    RunBtn["Run button<br/>(planned)"]
  end

  subgraph Express["Express: localhost:3000"]
    RunRoute["POST /api/run<br/>(planned)"]
    Serve["/api/inngest<br/>serve()"]
  end

  subgraph Inngest["Inngest dev server: localhost:8288"]
    Fn["flow-run function<br/>server/inngest/flowRun.ts"]
  end

  Walk["walk.ts<br/>findStart, nextNode"]
  Decide["decide()<br/>server/agents/decisions.ts"]
  LLM["OpenAI-compatible LLM"]

  UI --> RunBtn --> RunRoute
  RunRoute -->|"send flow/run"| Inngest
  Inngest -->|"invoke function"| Serve --> Fn
  Fn --> Walk
  Fn -->|"step.run per decision"| Decide --> LLM
  Fn -.->|"result (planned)"| RunRoute -.-> RunBtn
```

## Run sequence

```mermaid
sequenceDiagram
  participant UI as Browser
  participant API as Express
  participant IG as Inngest
  participant W as walk.ts
  participant D as decide()

  UI->>API: POST /api/run {graph, input} (planned)
  API->>IG: send "flow/run" {graph, input}
  IG->>API: invoke flow-run via /api/inngest
  API->>W: findStart(graph)
  loop until action node or 25 steps
    opt node is a decision
      API->>D: step.run: decide(question, input)
      D-->>API: YES or NO + reason
    end
    API->>W: nextNode(graph, node, answer)
  end
  API-->>IG: steps + outcome
  IG-->>UI: result (planned)
```
