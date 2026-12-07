import type { Edge, Node } from '@xyflow/react'

export type RunStep = { nodeId: string; decision: 'YES' | 'NO'; reason: string }
export type RunLog = { steps: RunStep[]; outcome: string; error?: string; failedNodeId?: string }
export type NodeRun = { decision?: 'YES' | 'NO'; reason?: string; error?: string }

export const GLOW_VISITED = 'ring-1 ring-yes shadow-[0_0_12px_var(--yes)]'
export const GLOW_FAILED = 'ring-1 ring-destructive shadow-[0_0_12px_var(--destructive)]'

// Derived view of the last run: never saved, so editing the flow can't leave stale styling behind.
export function applyRun(nodes: Node[], edges: Edge[], log?: RunLog): { nodes: Node[]; edges: Edge[] } {
    const start = nodes.find((n) => n.type === 'start')
    if (!log || !start) return { nodes, edges }

    const stepByNode = new Map(log.steps.map((s) => [s.nodeId, s]))
    const takenEdges = new Set<string>()
    const visited = new Set([start.id])

    let current: Node | undefined = start
    for (let hops = 0; current && hops <= log.steps.length; hops++) {
        const handle: string | undefined = current.type === 'decision' ? stepByNode.get(current.id)?.decision.toLowerCase() : undefined
        if (current.type === 'decision' && !handle) break

        const edge: Edge | undefined = edges.find((e) => e.source === current!.id && (e.sourceHandle ?? undefined) === handle)
        if (!edge) break

        takenEdges.add(edge.id)
        visited.add(edge.target)
        current = nodes.find((n) => n.id === edge.target)
    }

    return {
        nodes: nodes.map((n) => {
            const step = stepByNode.get(n.id)
            const error = n.id === log.failedNodeId ? log.error : undefined
            const failed = error !== undefined
            const className = failed ? GLOW_FAILED : visited.has(n.id) ? GLOW_VISITED : 'opacity-40'
            const run: NodeRun | undefined = step || error ? { decision: step?.decision, reason: step?.reason, error } : undefined
            const key = JSON.stringify([className, run])
            const cached = nodeCache.get(n)
            if (cached?.key === key) return cached.out
            const out = { ...n, className, data: run ? { ...n.data, run } : n.data }
            nodeCache.set(n, { key, out })
            return out
        }),
        edges: edges.map((e) => {
            const taken = takenEdges.has(e.id)
            const cached = edgeCache.get(e)
            if (cached?.taken === taken) return cached.out
            const out = taken
                ? { ...e, animated: true, style: { ...e.style, strokeWidth: 1.5, filter: 'drop-shadow(0 0 3px currentColor)' } }
                : { ...e, style: { ...e.style, opacity: 0.25 } }
            edgeCache.set(e, { taken, out })
            return out
        }),
    }
}

// Same input object + same derived overlay returns the same output object, so moving one node
// does not hand React Flow a new object for every other node.
const nodeCache = new WeakMap<Node, { key: string; out: Node }>()
const edgeCache = new WeakMap<Edge, { taken: boolean; out: Edge }>()
