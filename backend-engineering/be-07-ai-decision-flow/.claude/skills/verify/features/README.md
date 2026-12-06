# AI Decision Flow verification map

Maintained source for verifying user-facing behavior. Read this, then use the matching feature file as the recipe.

## Baseline preconditions

- App running at `http://127.0.0.1:5199` per [`../SKILL.md`](../SKILL.md) Launch.
- Fresh state: `localStorage` key `ai-decision-flow` removed, page reloaded. Seed shows 3 nodes (`Input`, a decision node, `Custom Project`) and 2 edges.
- Never drive an instance this run did not start.

## Driving conventions

- Prefer the stable handles listed in `SKILL.md`; the app has no ARIA labels.
- Coordinates are viewport-dependent: take a screenshot first and click the element's center.
- Verify persistence by reloading, not by trusting the in-memory UI.

## Proof and skip reporting

- Capture the action, the resulting DOM state, and the `localStorage` value after a reload.
- Record feature id and entry point with every artifact.
- Report an unreachable path with the attempted step; do not claim it verified through another path.

## Features

- [Edit decision question](./edit-decision-question.md) covers typing into a decision node and persistence across reload.
- [Canvas seed and render](./canvas-render.md) covers the initial nodes, edges, and YES label.
- [Connect nodes](./connect-nodes.md) covers dragging a handle to create an edge.
