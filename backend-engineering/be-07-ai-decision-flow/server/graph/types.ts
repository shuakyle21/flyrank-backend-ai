export type FlowNode = {
    id: string
    data: { question?: string; label?: string }
    type: 'start' | 'decision' | 'action' | 'end'
}

export type FlowEdge = {
    id: string
    source: string
    target: string
    sourceHandle?: string | null
}

export type FlowGraph = { nodes: FlowNode[]; edges: FlowEdge[] }