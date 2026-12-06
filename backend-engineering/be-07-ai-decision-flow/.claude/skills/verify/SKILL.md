---
name: verify
description: Drive the AI Decision Flow web app (Vite + React Flow canvas in be-07-ai-decision-flow) in a real browser to prove a UI change works. Use after any change under src/ before declaring done.
---

# Verify AI Decision Flow

Surface: a React Flow canvas in the browser. State lives only in `localStorage` key `ai-decision-flow`. The Express/Inngest server (`pnpm server`, port 3000) is **not** needed for any current UI feature and is not wired to the canvas yet; do not start it or `.env`-dependent scripts.

Run every command from this project directory (`be-07-ai-decision-flow`).

## Launch

The user usually has their own `pnpm dev` on `5173`. Never drive it. Start a separate instance:

```bash
pnpm exec vite --host 127.0.0.1 --port 5199 --strictPort --bypass-lock > "${TMPDIR:-/tmp}/verify-vite.log" 2>&1 &
```

- `--bypass-lock` is required while another dev server runs for this project (Vite otherwise exits with "Found another Vite dev process").
- `--strictPort` makes it fail rather than silently take another port.
- Ready = `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5199/` prints `200`.
- A different port is a different origin, so `localStorage` is isolated from the user's instance.

## Doctor

Read-only. All must hold before driving:

```bash
lsof -nP -iTCP:5199 -sTCP:LISTEN          # exactly one node listener, started by this run
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5199/   # 200
```

In the page (javascript_tool): `document.querySelector('h1').textContent` is `AI Decision Flow` and `document.querySelectorAll('.react-flow__node').length` is `3` on a fresh origin.

## Drive

Harness: Claude in Chrome (`mcp__claude-in-chrome__*`; load them in one ToolSearch call, see the `claude-in-chrome` skill). Open a new tab, navigate to `http://127.0.0.1:5199/`.

Stable handles (no ARIA labels exist in the app yet):
- Heading `h1`: `AI Decision Flow`
- Nodes: `.react-flow__node-start`, `.react-flow__node-decision`, `.react-flow__node-action`; node id in `data-id` (`n1` start, `n2` decision, `n3` action)
- Decision question input: `.react-flow__node-decision textarea`
- Edges: `.react-flow__edge`; handles: `.react-flow__handle` with `data-handleid` `yes` / `no`
- Persisted state: `JSON.parse(localStorage.getItem('ai-decision-flow'))`
- Reset to seed: `localStorage.removeItem('ai-decision-flow')` then reload

Feature recipes are in [`features/README.md`](features/README.md). Pick the one matching the change.

## Evidence

Write to `.verify-artifacts/<feature-id>/` in this project (gitignored, never deleted by cleanup).
- Screenshot after the action, with the `AI Decision Flow` heading visible.
- A JSON dump of the stored value read back from `localStorage` (second view of the state).
- Record the feature id and entry point used.

Proof standards: drive the real UI (click, type, drag), not `updateNodeData` or direct `localStorage.setItem`. A change counts as proven only after a **reload** shows the same state. If a path cannot be reached, report the attempted step and the unmet precondition; do not substitute another path.

## Cleanup

```bash
P=$(lsof -nP -tiTCP:5199 -sTCP:LISTEN); [ -n "$P" ] && kill $P
```

Also reset `localStorage` for `127.0.0.1:5199` and close the tab you opened. Never kill by process name and never touch port 5173. Leave `.verify-artifacts/` in place.

## Helpers

None. Everything above is a literal command.
