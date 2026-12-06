# Connect nodes

A user drags from a node's source handle to another node's target handle to create an edge; the new edge persists across reload.

## Sub-features

- `connect-create` dragging `no` handle of the decision node to the action node adds an edge.
- `connect-persist` the edge is stored and restored after reload.

## How to get to it (user POV)

- Drag from the `NO` source handle (bottom-right dot of the decision node, `data-handleid="no"`) onto the top handle of `Custom Project`.

## Driving it with Claude in Chrome

Preconditions: baseline state, 2 edges.

- **Locate handles.** `javascript_tool`: `document.querySelector('.react-flow__node-decision .react-flow__handle[data-handleid="no"]').getBoundingClientRect()` and the same for `.react-flow__node-action .react-flow__handle.target`. Use their centers.
- **Drag.** `left_click_drag` from the `no` handle center to the action target handle center.
- **Check.** `document.querySelectorAll('.react-flow__edge').length` is `3`; a `NO` label appears on the new edge.
- **Persist.** Reload; the edge count is still `3` and `JSON.parse(localStorage.getItem('ai-decision-flow')).edges.length` is `3`.
- **Proof.** Screenshot and stored edges JSON to `.verify-artifacts/connect-nodes/`.

## Gotchas

- This feature was **not executed** when the skill was generated; the coordinates above are derived, not proven. Treat a first run as validation of this recipe.
- Duplicate connections between the same handles are ignored by React Flow's `addEdge`; start from the baseline.
- Dragging the node body moves the node instead; start on the handle dot.
