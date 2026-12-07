type LogStep = { nodeId: string; decision: 'YES' | 'NO'; reason: string }

export function ExecutionLog({steps, outcome, error}: { steps: LogStep[]; outcome: string; error?: string }) {
    return (
        <section className="h-48 shrink-0 overflow-y-auto border-t border-zinc-700 bg-zinc-950 p-3 font-mono text-xs text-zinc-200">
            <p className="text-zinc-500">$ execution log</p>
            {steps.map((step, i) => (
                <p key={i} className="mt-1">
                    <span className="text-zinc-500">[{i + 1}]</span>{' '}
                    <span className={step.decision === 'YES' ? 'text-green-400' : 'text-red-400'}>{step.decision}</span>{' '}
                    <span className="text-zinc-500">node={step.nodeId}</span> {step.reason}
                </p>
            ))}
            {error
                ? <p className="mt-2 text-red-400">ERROR {error}</p>
                : <p className="mt-2 text-green-400">OUTCOME {outcome}</p>}
        </section>
    )
}
