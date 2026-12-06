import type { Edge, Node } from '@xyflow/react'

export type RunStep = { nodeId: string; decision: 'YES' | 'NO'; reason: string }
export type RunLog = { steps: RunStep[]; outcome: string; error?: string; failedNodeId?: string }
export type NodeRun = { decision?: 'YES' | 'NO'; reason?: string; error?: string }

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
            const className = failed ? 'rounded-md ring-4 ring-destructive' : visited.has(n.id) ? 'rounded-md ring-4 ring-yes' : 'opacity-40'
            const run: NodeRun | undefined = step || error ? { decision: step?.decision, reason: step?.reason, error } : undefined
            return { ...n, className, data: run ? { ...n.data, run } : n.data }
        }),
        edges: edges.map((e) =>
            takenEdges.has(e.id)
                ? { ...e, animated: true, style: { ...e.style, strokeWidth: 3 } }
                : { ...e, style: { ...e.style, opacity: 0.25 } },
        ),
    }
}
