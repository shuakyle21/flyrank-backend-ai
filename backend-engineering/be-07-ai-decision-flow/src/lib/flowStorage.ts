import type { Edge, Node } from '@xyflow/react'

const KEY = 'ai-decision-flow'

export type FlowSnapshot = { nodes: Node[]; edges: Edge[] }

export function loadFlow(fallback: FlowSnapshot): FlowSnapshot {
    try {
        const raw = localStorage.getItem(KEY)
        return raw ? (JSON.parse(raw) as FlowSnapshot) : fallback
    } catch {
        return fallback
    }
}

export function saveFlow(flow: FlowSnapshot) {
    try {
        localStorage.setItem(KEY, JSON.stringify(flow))
    } catch {
        // Storage can be full or blocked (e.g. private window); the flow still works without saving
    }
}