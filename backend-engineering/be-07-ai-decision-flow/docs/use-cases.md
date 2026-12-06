# Use cases

AI Decision Flow routes a customer enquiry to the right team for Solution Design Group, a custom fit-out and furniture firm. A workflow author draws the routing on a canvas. A sales rep pastes an enquiry and reads which team it was assigned to.

```mermaid
flowchart LR
    Author((Workflow Author))
    Rep((Sales Rep))
    LLM((LLM Provider))
    Inngest((Inngest))

    subgraph System [AI Decision Flow]
        UC1([Edit routing flow])
        UC2([Edit decision question])
        UC3([Reset to SDG default flow])
        UC4([Submit customer enquiry])
        UC5([Run routing])
        UC6([See assigned team])
        UC7([Decide YES or NO])
        UC8([Follow matching edge])
    end

    Author --- UC1
    Author --- UC2
    Author --- UC3
    Rep --- UC4
    Rep --- UC5
    Rep --- UC6
    UC1 -.->|include| UC2
    UC5 -.->|include| UC7
    UC5 -.->|include| UC8
    UC7 --- LLM
    UC5 --- Inngest
```

## Actors

| Actor | Role |
|:------|:-----|
| Workflow Author | Maintains the routing flow on the canvas |
| Sales Rep | Pastes an enquiry and reads the assigned team |
| LLM Provider | Answers each decision question with YES or NO |
| Inngest | Runs each decision as a retryable step |

## Use cases

| ID | Use case | What happens |
|:---|:---------|:-------------|
| UC1 | Edit routing flow | Add decision and action nodes, connect YES and NO edges. The canvas saves in the browser. |
| UC2 | Edit decision question | Change the question text inside a decision node. |
| UC3 | Reset to SDG default flow | The Reset flow button restores the default triage below. |
| UC4 | Submit customer enquiry | Paste the enquiry into the start node. |
| UC5 | Run routing | The Run button in the start node sends the graph and the enquiry to `/api/run`. |
| UC6 | See assigned team | The start node shows `Outcome: <team>` and keeps it after a reload. |
| UC7 | Decide YES or NO | The LLM answers one question. An unreadable answer is retried and never routed on. |
| UC8 | Follow matching edge | The walker takes the YES or NO edge until it reaches an action node. |

## Default routing

1. Is this a new request for a custom interior or furniture project?
   - NO: **Existing Customers** (orders, deliveries, invoices, repairs, warranty).
   - YES: continue.
2. Does the project involve a healthcare, hospital, or aged care facility?
   - YES: **Healthcare**.
   - NO: **Custom Project**.

## Known gaps

- No execution log or run history. Only the final outcome shows on the start node.
- If the LLM stays unreadable after Inngest's retries, the enquiry gets no team and no fallback.
- A decision node missing its YES or NO edge, or a loop, fails the run with no team assigned.
- A non-custom enquiry from a prospect who is not an existing customer is routed to Existing Customers.
- The question text is duplicated in `src/App.tsx` and `server/agents/decisions.ts`.
