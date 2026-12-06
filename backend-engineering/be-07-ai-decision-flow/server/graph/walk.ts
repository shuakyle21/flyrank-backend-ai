import type { FlowGraph, FlowNode } from './types.ts';

export function findStart(graph: FlowGraph): FlowNode {
    const start = graph.nodes.find((n) => n.type === 'start')

    if (!start) {
        throw new Error('Flow has no start node')
    }

    return start
}

export function nextNode(graph: FlowGraph, from: FlowNode, answer?: 'YES' | 'NO'): FlowNode | undefined {
    const handle = from.type === 'decision' ? answer?.toLowerCase() : undefined
    const edge = graph.edges.find((e)=> e.source === from.id && (e.sourceHandle ?? undefined) === handle)

    return edge && graph.nodes.find((n) => n.id === edge.target)
}

