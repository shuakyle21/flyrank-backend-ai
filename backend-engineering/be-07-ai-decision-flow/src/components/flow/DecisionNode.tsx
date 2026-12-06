import {Handle, Position, useReactFlow ,type Node, type NodeProps} from "@xyflow/react";
import { Textarea } from "@/components/ui/textarea.tsx";

type DecisionNodeType = Node<{ question: string }, 'decision'>

export function DecisionNode({ id, data}: NodeProps<DecisionNodeType>) {
    const { updateNodeData } = useReactFlow()
    return (
        <div className="w-64 rounded-md border-2 border-primary bg-card p-3 text-sm text-card-foreground shadow-sm">
            <Handle type="target" position={Position.Top} />
            <Textarea
                id={`decision-${id}`}
                name={`decision-${id}`}
                aria-label="Decision question"
                className="nodrag min-h-16 resize-none text-sm"
                value={data.question ?? ''}
                onChange={(e) => updateNodeData(id, { question: e.target.value })}
            />

            <div className="mt-2 flex justify-between text-xs font-semibold">
                <span className="text-yes">YES</span>
                <span className="text-no">NO</span>
            </div>
            <Handle id="yes" type="source" position={Position.Bottom} style={{ left: '25%'}} />
            <Handle id="no" type="source" position={Position.Bottom} style={{ left: '75%'}} />
        </div>
    )
}