# Edit decision question

A user types a yes/no question into a decision node's textarea, and the text survives a page reload.

## Sub-features

- `question-edit` typing updates the textarea.
- `question-persist` the text is stored and restored after reload.

## How to get to it (user POV)

- Click the textarea inside the decision node (the node with `YES` and `NO` labels) on the canvas.

## Driving it with Claude in Chrome

Preconditions: baseline state (fresh `localStorage`), page loaded at `http://127.0.0.1:5199/`.

- **Find the textarea.** `screenshot`, then locate the grey box in the node containing `YES` / `NO`. Selector `.react-flow__node-decision textarea`. It is empty on a fresh seed (see Gotchas).
- **Type.** `left_click` the textarea center, then `type` `Is this a support request?`. Run `document.querySelector('.react-flow__node-decision textarea').value`; it equals the typed text.
- **Check storage.** Run `JSON.parse(localStorage.getItem('ai-decision-flow')).nodes.find(n=>n.id==='n2').data`; `question` equals the typed text.
- **Reload.** `navigate` to `http://127.0.0.1:5199/` again. The textarea value still equals the typed text and the node count is `3`.
- **Proof.** Screenshot into `.verify-artifacts/edit-decision-question/after-reload.jpg` and save the stored JSON next to it.

## Gotchas

- The seed decision node stores `data.label` but the component reads `data.question`, so the textarea starts empty. After typing, storage holds both `label` and `question`. Assert on `question`.
- Clicking the node border or a handle drags or connects instead of focusing the textarea; click inside the grey box.
- Another origin (port 5173) has its own `localStorage`; checking it proves nothing about this run.
- Reset with `localStorage.removeItem('ai-decision-flow')` between runs.
