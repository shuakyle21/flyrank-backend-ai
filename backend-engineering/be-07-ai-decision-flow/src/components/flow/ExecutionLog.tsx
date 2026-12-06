type LogStep = { nodeId: string; decision: 'YES' | 'NO'; reason: string }

export function ExecutionLog({steps, outcome, error}: { steps: LogStep[]; outcome: string; error?: string }) {
    return (
        <aside className="w-80 shrink-0 overflow-y-auto border-l border-border bg-card p-4 text-sm">
            <h2 className="font-heading text-lg font-semibold">Execution log</h2>
            <ol className="mt-3 space-y-3">
                {steps.map((step, i) => (
                    <li key={i} className="rounded-md border border-border p-2">
              <span className={step.decision === 'YES' ? 'font-semibold text-yes' :
                  'font-semibold text-no'}>
                {step.decision}
              </span>
                        <span className="ml-2 text-muted-foreground">node {step.nodeId}</span>
                        <p className="mt-1">{step.reason}</p>
                    </li>
                ))}
            </ol>
            {error
                ? <p className="mt-4 font-medium text-destructive">Failed: {error}</p>
                : <p className="mt-4 font-medium">Outcome: {outcome}</p>}
        </aside>
    )
}