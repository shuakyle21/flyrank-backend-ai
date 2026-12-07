# Flow run architecture

How one press of **Run** travels from the browser through Express and Inngest to a result. Everything here is built. The result and key stores live in memory, so a server restart loses them.

## Components

```mermaid
flowchart LR
  subgraph Browser["Browser: localhost:5173"]
    Canvas["React Flow canvas<br/>src/App.tsx"]
    Start["StartNode: enquiry, API key, Run<br/>StartNode.tsx"]
    Show["Run overlay and log panel<br/>runOverlay.ts, ExecutionLog.tsx"]
  end

  subgraph Express["Express: localhost:3000"]
    RunRoute["POST /api/run<br/>rate limit, checkRun"]
    ResultRoute["GET /api/run/:eventId"]
    Serve["/api/inngest<br/>serve()"]
    Keys["keyStore<br/>API key per run, in memory"]
    Results["resultStore<br/>in memory"]
  end

  subgraph Inngest["Inngest dev server: localhost:8288"]
    Fn["flow-run function<br/>server/inngest/flowRun.ts"]
  end

  Walk["walk.ts<br/>findStart, nextNode"]
  Decide["decide()<br/>server/agents/decisions.ts"]
  LLM["OpenAI-compatible LLM<br/>Chat Completions"]
  Mock["Keyword mock<br/>used when the run has no API key"]

  Canvas --- Start
  Start -->|"POST graph, input, apiKey"| RunRoute
  RunRoute -->|"stash key by runId"| Keys
  RunRoute -->|"send flow/run"| Inngest
  Inngest -->|"invoke function"| Serve --> Fn
  Fn --> Walk
  Fn -->|"read key"| Keys
  Fn -->|"step.run per decision"| Decide
  Decide --> LLM
  Decide -.-> Mock
  Fn -->|"save-result or save-failure"| Results
  Start -->|"poll every 1 s"| ResultRoute --> Results
  Start --> Show
```

`server/inngest/functions.ts` also registers `enquiry-router`, a fixed two-step flow that only `pnpm send:test` triggers. The editor does not use it.

## Run sequence

```mermaid
sequenceDiagram
  participant UI as Browser
  participant API as Express
  participant IG as Inngest
  participant W as walk.ts
  participant D as decide()
  participant S as resultStore

  UI->>API: POST /api/run {graph, input, apiKey}
  API->>API: rate limit (5 per minute), checkRun
  alt body is invalid
    API-->>UI: 400 {error}
  else body is valid
    API->>API: runId, keep apiKey in memory
    API->>IG: send "flow/run" {graph, input, runId}
    API-->>UI: {eventId}
  end

  IG->>API: invoke flow-run via /api/inngest
  API->>W: findStart(graph)
  loop until an action node or 25 steps
    opt node is a decision
      API->>D: step.run: decide(question, input, apiKey)
      D-->>API: YES or NO and a reason
    end
    API->>W: nextNode(graph, node, answer)
  end
  API->>S: step.run save-result {steps, outcome}, delete key

  loop every 1 s, up to 120 times
    UI->>API: GET /api/run/:eventId
    API->>S: lookup
    S-->>UI: 202 running, or the result
  end
  UI->>UI: outcome on the start node, glow on visited nodes, log panel
```

## What can go wrong

| Case | What happens | Where |
|:--|:--|:--|
| Invalid body, too long, or malformed graph | `400 {error}` before anything is sent | `server/security/checkRun.ts` |
| More than 5 runs in a minute from one IP | `429` with a wait message | `server/index.ts` |
| Provider timeout, network error, 408, 429, 5xx, or unparseable reply | The step throws a normal error and Inngest retries that step | `decideOrGiveUp` in `flowRun.ts` |
| Other 4xx, such as a bad API key | `NonRetriableError`, so the run fails at once | `decideOrGiveUp` in `flowRun.ts` |
| No edge for the answer, or 25 steps reached | The run fails with that message | `flowRun.ts` |
| Any failure | `save-failure` stores the steps, the error, and `failedNodeId`, and the overlay marks that node red | `flowRun.ts`, `runOverlay.ts` |
| Client never sees a result | The client stops polling after about 2 minutes and shows a timeout | `StartNode.tsx` |

Error text sent to the client is generic, such as `LLM request failed (HTTP 401)`, because provider error text can echo the API key.

## Notes

- **The API key is per run.** The browser sends it in the request body. The server keeps it in memory under the run ID and deletes it when the run ends, or after 10 minutes. It is never saved with the result.
- **Mock mode.** With no key, `decide()` answers from a keyword regex. The mock knows only the two default questions, matched by exact text, so an edited question answers NO.
- **Unknown IDs look like running runs.** `GET /api/run/:eventId` returns 202 for any ID it has never seen.
