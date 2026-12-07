import {Handle, Position, useReactFlow ,type Node, type NodeProps} from "@xyflow/react";
import { Textarea } from "@/components/ui/textarea.tsx";
import type { NodeRun } from "@/lib/runOverlay.ts";

type DecisionNodeType = Node<{ question: string; run?: NodeRun }, 'decision'>

export function DecisionNode({ id, data}: NodeProps<DecisionNodeType>) {
    const { updateNodeData } = useReactFlow()
    return (
        <div className="w-64 border border-border bg-card p-3 text-sm text-card-foreground">
            <Handle type="target" position={Position.Top} />
            <p className="mb-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-muted-foreground">Decision</p>
            <Textarea
                id={`decision-${id}`}
                name={`decision-${id}`}
                aria-label="Decision question"
                className="nodrag min-h-16 resize-none text-sm"
                value={data.question ?? ''}
                onChange={(e) => updateNodeData(id, { question: e.target.value })}
            />

            <div className="mt-2 flex justify-between text-[11px] font-semibold tracking-[0.2em] uppercase">
                <span className="text-yes">YES</span>
                <span className="text-no">NO</span>
            </div>
            {data.run && (
                <div className="mt-2 border border-border bg-background p-2 text-xs">
                    {data.run.decision && (
                        <span className={data.run.decision === 'YES' ? 'font-semibold text-yes' : 'font-semibold text-no'}>
                            {data.run.decision}
                        </span>
                    )}
                    {data.run.reason && <span className="ml-1">{data.run.reason}</span>}
                    {data.run.error && <p className="mt-1 font-semibold text-destructive">{data.run.error}</p>}
                </div>
            )}
            <Handle id="yes" type="source" position={Position.Bottom} style={{ left: '25%'}} />
            <Handle id="no" type="source" position={Position.Bottom} style={{ left: '75%'}} />
        </div>
    )
}