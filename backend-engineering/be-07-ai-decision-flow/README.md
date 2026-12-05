# AI Decision Flow

A visual AI workflow system. Each node is an AI decision step that returns **YES** or **NO**. Execution runs through **Inngest**; the frontend visualizes the flow with **React Flow**.

Example:

```
"Is this a support request?"
   ├─ YES → Support Node
   └─ NO  → Sales Node
```

## Stack

- React or Next.js
- React Flow (canvas)
- Inngest (workflow execution)
- OpenAI SDK (LLM calls)
- shadcn/ui (components)

## Phases

Total estimate: 7 hours.

### Phase 1: Setup (~1h)

**Goal:** Initialize the project and prepare the dev environment.

- [✔] Create a React or Next.js app
- [✔] Install and configure React Flow, Inngest, OpenAI SDK, shadcn
- [✔] Configure environment variables
- [✔] Create a basic project structure

**Deliverables:** running frontend, working Inngest dev server, repo initialized with README.

### Phase 2: Foundations (~2h)

**Goal:** Build the visual flow editor and graph structure.

- [ ] Render a React Flow canvas
- [ ] Add nodes
- [ ] Connect nodes
- [ ] Edit node prompts
- [ ] Define edge types: **YES path** and **NO path**
- [ ] Store graph state locally

**Deliverables:** interactive flow editor, editable prompt nodes, functional node connections.

### Phase 3: Build, core (~2h)

**Goal:** Execute the workflow using Inngest and AI responses.

- [ ] Each node maps to an Inngest step
- [ ] Send the node prompt to an LLM
- [ ] Model must return only `YES` or `NO`
- [ ] Continue execution along the selected edge
- [ ] Track execution order

**Deliverables:** end-to-end workflow execution, dynamic node traversal, AI-powered branching logic.

### Phase 4: Build, polish (~2h)

**Goal:** Improve usability and developer experience. Pick **at least 3**:

- [ ] Visual execution state
- [ ] Execution logs panel
- [ ] Save/load workflows
- [ ] JSON export/import
- [ ] Better node styling
- [ ] Error handling
- [ ] Retry failed nodes
- [ ] Animated active edges
- [ ] Execution history

**Deliverables:** improved UI/UX, more reliable execution flow.

## Environment variables

```
OPENAI_API_KEY=
INNGEST_EVENT_KEY=      # optional for local dev
INNGEST_SIGNING_KEY=    # optional for local dev
```

## Running locally

```bash
npm install
npm run dev                          # frontend
npx inngest-cli@latest dev           # Inngest dev server
```
