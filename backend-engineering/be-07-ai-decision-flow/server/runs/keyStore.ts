const keys = new Map<string, string>()

export function stashKey(runId: string, apiKey: string) {
    keys.set(runId, apiKey)
    // shortcut: keys expire after 10 minutes if a run never finishes, upgrade to a real store for multi-server use
    setTimeout(() => keys.delete(runId), 10 * 60_000).unref()
}

export function getKey(runId: string): string | undefined {
    return keys.get(runId)
}

export function deleteKey(runId: string) {
    keys.delete(runId)
}
