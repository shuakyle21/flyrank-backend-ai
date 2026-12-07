type LogStep = { nodeId: string; decision: 'YES' | 'NO'; reason: string }

export function ExecutionLog({steps, outcome, error}: { steps: LogStep[]; outcome: string; error?: string }) {
    return (
        <section className="h-48 shrink-0 overflow-y-auto border-t border-border bg-card p-3 font-mono text-xs text-card-foreground">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Execution log</p>
            {steps.map((step, i) => (
                <p key={i} className="mt-1">
                    <span className="text-muted-foreground">[{i + 1}]</span>{' '}
                    <span className={step.decision === 'YES' ? 'text-yes' : 'text-no'}>{step.decision}</span>{' '}
                    <span className="text-muted-foreground">node={step.nodeId}</span> {step.reason}
                </p>
            ))}
            {error
                ? <p className="mt-2 text-no">ERROR {error}</p>
                : <p className="mt-2 text-yes">OUTCOME {outcome}</p>}
        </section>
    )
}
