# AI Decision Flow

A visual workflow editor where each node is an AI decision step that answers YES or NO. You draw the flow on a React Flow canvas, paste a customer enquiry into the start node, and press **Run**. An Inngest function walks the graph one decision at a time, follows the YES or NO edge the model picked, and stops at an action node that names the outcome.

The default flow routes an enquiry for a custom fit-out and furniture firm to one of three teams: Existing Customers, Healthcare, or Custom Project.

## Try it

Live: https://flow.shua-kyle.me. The API key field in the start node is optional. With it empty, the server answers from an offline keyword mock, so a run costs nothing.

Run it locally with Node 22 and pnpm. Create `.env` from the [Configuration](#configuration) table, then start three processes, each in its own terminal:

```bash
pnpm install
pnpm server                     # API on http://localhost:3000, reads .env
npx inngest-cli@latest dev --no-discovery -u http://127.0.0.1:3000/api/inngest   # dev UI on http://localhost:8288
pnpm dev                        # Vite on http://localhost:5173, proxies /api to port 3000
```

Start `pnpm server` before the Inngest dev server. With `--no-discovery`, the dev server syncs the app only when it starts. The server needs `INNGEST_DEV=1` in `.env` to send events to the local dev server.

A one-question flow through the API, with no key, takes the mock path. The mock does not know this question, so it answers NO:

```bash
curl -s -X POST http://localhost:3000/api/run -H 'Content-Type: application/json' -d '{"input":"Where is my order?","graph":{"nodes":[{"id":"s","type":"start","data":{}},{"id":"d","type":"decision","data":{"question":"Is this a new project?"}},{"id":"y","type":"action","data":{"label":"Sales"}},{"id":"n","type":"action","data":{"label":"Support"}}],"edges":[{"id":"e1","source":"s","target":"d"},{"id":"e2","source":"d","target":"y","sourceHandle":"yes"},{"id":"e3","source":"d","target":"n","sourceHandle":"no"}]}}'
{"eventId":"01M97EQWYG08DTGRA8HQADJS34"}
curl -s http://localhost:3000/api/run/01M97EQWYG08DTGRA8HQADJS34
{"steps":[{"decision":"NO","reason":"Offline keyword match not found (no OPENAI_API_KEY set).","nodeId":"d"}],"outcome":"Support"}
```

The mock's reason names `OPENAI_API_KEY`, but it means that the request carried no key. A bad body returns 400 with the reason, for example `{"error":"input must be text"}`.

![Dark theme after a run: the two decision nodes glow green, the YES edge into the healthcare question is animated, the second node shows NO, Existing Customers is dimmed, and the execution log at the bottom reads OUTCOME Custom Project](docs/images/run-custom-project-dark.jpg)

![Light theme after a run of an aged care enquiry: both decisions answered YES and the execution log reads OUTCOME Healthcare](docs/images/run-healthcare-light.jpg)

## How it works

```
StartNode ── POST /api/run ──▶ server/index.ts: rate limit, checkRun, stash key, send flow/run
                                    ▼
          flow-run: findStart, then per decision step.run(decide) and nextNode(YES or NO)
                                    ▼  (action node reached)
StartNode ◀── GET /api/run/:eventId, every 1 s ── in-memory result store
```

1. `StartNode.tsx` posts the current nodes, edges, enquiry, and optional API key to `POST /api/run`.
2. `server/index.ts` applies the rate limit, validates the body with `checkRun`, keeps the key in memory under a new run ID, and sends a `flow/run` event to Inngest.
3. The `flow-run` function in `server/inngest/flowRun.ts` walks the graph with `findStart` and `nextNode` from `server/graph/walk.ts`. Each decision is its own `step.run`, so Inngest retries it alone.
4. `server/agents/decisions.ts` asks the model through Chat Completions at temperature 0.1. The model must reply `DECISION: YES|NO REASON: <one sentence>`, and a regex parses it. The system prompt marks the enquiry as untrusted text.
5. An action node ends the run. The function saves the steps and the outcome, and deletes the key.
6. The client polls `GET /api/run/:eventId` every second, up to 120 times. It then shows the outcome on the start node, the decision and reason on each node, and an execution log panel.

## Assignment phases

| Phase | What shipped | Where |
|:--|:--|:--|
| 1. Setup | Vite, React 19, React Flow 13, Inngest 4, OpenAI SDK 7, Tailwind 4, shadcn/ui on react-aria-components, Express 5 API | `package.json`, `server/index.ts` |
| 2. Foundations | Canvas, add and connect nodes, editable questions, YES and NO edges, graph saved in `localStorage` | `src/App.tsx`, `DecisionNode.tsx`, `DecisionEdge.tsx`, `src/lib/flowStorage.ts` |
| 3. Core | One Inngest step per decision, YES or NO only, follows the matching edge, records execution order | `server/inngest/flowRun.ts`, `server/graph/walk.ts`, `server/agents/decisions.ts` |
| 4. Polish | The seven features below | see each item |

Phase 4 features:

- Visual execution state and animated active edges. Visited nodes glow, a failed node glows red, unvisited nodes dim, and taken edges animate (`src/lib/runOverlay.ts`).
- Execution logs panel with each decision, its node, and its reason (`ExecutionLog.tsx`).
- Save and load. The flow saves to `localStorage` after a 300 ms debounce and on page hide (`src/lib/flowStorage.ts`).
- JSON export and import (`FlowIO.tsx`).
- Node styling. Flat panels set in JetBrains Mono, with green YES and red NO labels.
- Error handling and automatic step retries (see [Reliability](#reliability)).
- Light and dark theme toggle. An inline script in `index.html` applies the saved theme before first paint (`src/lib/theme.ts`, `ThemeToggle.tsx`).

Not built: execution history across runs, a manual retry button, and editable action labels.

## Configuration

`.env` is git-ignored. The server reads these names:

| Variable | Required | Purpose |
|:--|:--|:--|
| `OPENAI_MODEL` | For real LLM calls | Model ID sent to Chat Completions |
| `OPENAI_BASE_URL` | No | OpenAI-compatible endpoint. Unset means api.openai.com |
| `INNGEST_DEV` | Local dev | `1` sends events to the Inngest dev server on port 8288 |
| `OPENAI_API_KEY` | No | Read only by `server/tests/eval-routing.ts` |

The server never reads an API key from the environment. The key comes from the start node with each run, lives in server memory for at most 10 minutes, and is deleted when the run ends. With no key, `decide()` uses a keyword regex. The mock knows only the two default questions, matched by exact text, so an edited question always answers NO without a key.

## Reliability

- **Retries belong to Inngest.** The OpenAI client has `maxRetries: 0` and a 60 s timeout. Timeouts, network errors, 408, 429, 5xx, and unparseable output throw a normal error, so Inngest retries the step. Other 4xx errors, such as a bad key, throw `NonRetriableError` and fail at once.
- **No routing on bad output.** If the reply has no `DECISION` and `REASON`, the step throws instead of guessing a branch.
- **Failures reach the UI.** A failed run saves its steps, the error, and the failed node ID, and the overlay marks that node red. A missing YES or NO edge fails with `No edge leaves node <id> for answer <YES|NO>`.
- **The key does not leak.** Errors sent to the client are generic, such as `LLM request failed (HTTP 401)`, because provider error text can echo the key.
- **Limits.** `checkRun` rejects an enquiry over 4000 characters, a question over 500, more than 50 nodes, or more than 100 edges. `POST /api/run` allows 5 runs per minute per IP. A run stops after 25 steps, which ends loops.

## Testing

Each check is a standalone script with `node:assert`:

```bash
pnpm tsx server/tests/check-walk.ts       # walk ok
pnpm tsx server/tests/check-limits.ts     # limits ok
pnpm tsx server/tests/check-overlay.ts    # overlay ok
pnpm tsx server/tests/eval-routing.ts     # 9/9 correct
pnpm tsx --env-file=.env server/tests/eval-routing.ts   # same 9 cases against the real model
```

**2026-12-07: all three checks pass, `pnpm build` passes, and `eval-routing.ts` scores 9/9 in mock mode and 9/9 against the model in `.env` (31.5 s for 14 calls).** The mock regexes were written with these cases in view, so the mock 9/9 proves the routing code, not the model. The nine cases are four for Existing Customers, three for Healthcare, and two for Custom Project. One trap case, `I'm a new customer, can I get an invoice copy...`, must go to Existing Customers.

## Project structure

```
server/
  index.ts              Express API: /api/run, /api/run/:eventId, /api/inngest
  inngest/flowRun.ts    flow-run function: graph walk, one step per decision
  inngest/functions.ts  enquiry-router, the fixed two-step flow used by pnpm send:test
  agents/decisions.ts   prompt, Chat Completions call, offline mock
  graph/walk.ts         findStart, nextNode
  runs/                 in-memory result store and key store
  security/checkRun.ts  request limits
  tests/                check scripts and the routing eval
src/
  App.tsx               canvas, default flow, toolbar
  components/flow/      Start, Decision, Action nodes, DecisionEdge, ExecutionLog, FlowIO, ThemeToggle
  lib/                  runOverlay, flowStorage, theme
docs/use-cases.md       actors and the default routing
```

Pushes to `main` that touch this folder run `.github/workflows/deploy-flow.yml` at the repo root. It builds, copies `dist/` and the server code to the VPS without `.env`, installs dependencies, and restarts the API and the Inngest dev server under pm2. Caddy serves the site over HTTPS and does not expose `/api/inngest`.

## Why these choices

- **React Flow.** It gives me nodes, handles, edges, and zoom built in, so my code only adds the YES and NO handles, the node types, and the run overlay.
- **Inngest.** Each decision is a step with its own retries and a record in the dev UI. A slow or failed model call retries one step, not the whole flow, and I did not write a queue.
- **Chat Completions, not the Responses API.** The OpenAI-compatible router I use implements only `/chat/completions`, so this keeps any compatible provider one `OPENAI_BASE_URL` away.
- **Key in the request, not in `.env`.** The public deployment holds no key, so nobody can spend my credits. Visitors who want real answers paste their own.

## What I'd fix with another day

- Results and keys live in two in-memory maps. A restart loses them, results are never pruned, and the design works only in one process. I'd move both to Redis or SQLite with a TTL.
- `GET /api/run/:eventId` returns 202 for any unknown ID, so a lost run looks like a slow run until the client gives up after about 2 minutes. I'd return 404 for IDs the server never saw.
- There is no auth and CORS is open. Behind Caddy, Express does not set `trust proxy`, so I expect all visitors to share one 5-per-minute limit.
- The VPS runs the Inngest dev server, not Inngest Cloud or a self-hosted production server, and pm2 is not set to start on reboot.
- The mock knows only the two default questions, and only the last run is kept. A non-custom enquiry from a new prospect lands in Existing Customers, as `docs/use-cases.md` notes.
