import type { Edge, Node } from '@xyflow/react'

const KEY = 'ai-decision-flow'
const SAVE_DELAY_MS = 300

export type FlowSnapshot = { nodes: Node[]; edges: Edge[] }

let pending: FlowSnapshot | undefined
let timer: ReturnType<typeof setTimeout> | undefined

// Run results are not part of the flow, so leave them out of anything persisted
export function withoutRunResults(nodes: Node[]): Node[] {
    return nodes.map((n) => ({ ...n, data: { ...n.data, result: undefined, log: undefined } }))
}

export function loadFlow(fallback: FlowSnapshot): FlowSnapshot {
    try {
        const raw = localStorage.getItem(KEY)
        return raw ? (JSON.parse(raw) as FlowSnapshot) : fallback
    } catch {
        return fallback
    }
}

export function saveFlow(flow: FlowSnapshot) {
    pending = flow
    clearTimeout(timer)
    timer = setTimeout(flushFlow, SAVE_DELAY_MS)
}

export function flushFlow() {
    clearTimeout(timer)
    if (!pending) return
    const { nodes, edges } = pending
    pending = undefined
    try {
        localStorage.setItem(KEY, JSON.stringify({ nodes: withoutRunResults(nodes), edges }))
    } catch {
        // Storage can be full or blocked (e.g. private window); the flow still works without saving
    }
}
