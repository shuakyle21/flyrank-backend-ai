# Canvas seed and render

On a fresh load the canvas shows a start node, a decision node, and an action node, connected by two edges, with a green `YES` label on the decision-to-action edge.

## Sub-features

- `render-nodes` three nodes of types start, decision, action.
- `render-edges` two edges; the `yes` edge shows a `YES` label.

## How to get to it (user POV)

- Open `http://127.0.0.1:5199/` with no saved flow.

## Driving it with Claude in Chrome

Preconditions: baseline state.

- **Count nodes.** `javascript_tool`: `[...document.querySelectorAll('.react-flow__node')].map(n=>n.dataset.id)` returns `["n1","n2","n3"]` in any order. `Input` and `Custom Project` text is visible; the decision node shows `YES` and `NO`.
- **Count edges.** `document.querySelectorAll('.react-flow__edge').length` is `2`.
- **YES label.** The page contains a label with text `YES` outside the node (edge label), colored with `--yes`.
- **Proof.** Screenshot to `.verify-artifacts/canvas-render/seed.jpg`.

## Gotchas

- A saved `ai-decision-flow` entry replaces the seed entirely; clear it first or counts will differ.
- The decision textarea is empty on seed (label/question mismatch); that is existing behavior, not a render failure.
