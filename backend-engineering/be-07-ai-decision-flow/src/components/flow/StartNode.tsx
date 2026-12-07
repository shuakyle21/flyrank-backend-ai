import { useEffect, useRef, useState } from 'react'
import { Handle, Position, useReactFlow, type Node, type NodeProps } from '@xyflow/react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea.tsx'
import type { RunLog } from '@/lib/runOverlay.ts'

type StartNodeType = Node<{ label: string; text?: string; result?: string; log?: RunLog }, 'start'>

async function waitResult(eventId: string, signal: AbortSignal) {
    // Slow LLM routers take 20-40s per decision node, so wait up to 2 minutes.
    for (let attempt = 0; attempt < 120; attempt++) {
        const res = await fetch(`/api/run/${eventId}`, { signal })

        if (res.status !== 202) return res.json()
        await new Promise((resolve) => setTimeout(resolve, 1000))
        signal.throwIfAborted()
    }
    return undefined
}

export function StartNode({ id, data }: NodeProps<StartNodeType>) {
    const { updateNodeData, getNodes, getEdges } = useReactFlow()
    const [running, setRunning] = useState(false)
    const [apiKey, setApiKey] = useState('')
    const polling = useRef<AbortController | null>(null)

    useEffect(() => () => polling.current?.abort(), [])

    async function runFlow() {
        polling.current?.abort()
        const controller = new AbortController()
        polling.current = controller
        setRunning(true)
        updateNodeData(id, { result: '', log: undefined })

        try {
            const res = await fetch('/api/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ graph: { nodes: getNodes(), edges: getEdges() }, input: data.text, apiKey }),
                signal: controller.signal,
            })
            const body = await res.json()

            if (!res.ok) {
                updateNodeData(id, { result: `Error: ${body.error}` })
                return
            }

            const result = await waitResult(body.eventId, controller.signal)
            updateNodeData(id, {
                result: !result ? 'Timed out waiting for the run' : result.error ? `Failed: ${result.error}` : `Outcome: ${result.outcome}`,
                log: result,
            })
        } catch (err) {
            if (controller.signal.aborted) return
            updateNodeData(id, { result: `Error: ${err instanceof Error ? err.message : String(err)}` })
        } finally {
            if (!controller.signal.aborted) setRunning(false)
        }
    }

    return (
        <div className="w-64 border border-border bg-card p-3 text-sm text-card-foreground">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase">{data.label}</p>
            <Textarea
                value={data.text ?? ''}
                maxLength={4000}
                onChange={(e) => updateNodeData(id, { text: e.target.value })}
                placeholder="Paste the customer enquiry..."
                className="nodrag nowheel mt-2 bg-background text-foreground"
            />
            <input
                type="password"
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="OpenAI API key (optional)"
                className="nodrag nowheel mt-2 w-full rounded-sm border border-input bg-background px-2 py-1 text-foreground placeholder:text-muted-foreground"
            />
            <Button
                size="sm"
                className="nodrag mt-2 w-full"
                onClick={runFlow}
                isDisabled={running || !data.text?.trim()}
            >
                {running ? 'Running...' : 'Run'}
            </Button>
            {data.result && <p className="mt-2 text-xs text-muted-foreground">{data.result}</p>}
            <Handle type="source" position={Position.Bottom}/>
        </div>
    )
}
