export type ResultStore = { steps: unknown[]; outcome: string; error?: string; failedNodeId?: string }

const results = new Map<string, ResultStore>()

export function saveResult(eventId: string, result: ResultStore){
    results.set(eventId, result)
}

export function getResult(eventId: string): ResultStore | undefined {
    return results.get(eventId)
}