import {Handle, Position, type Node, type NodeProps} from "@xyflow/react";

type ActionNodeType = Node<{ label: string }, 'action'>

export function ActionNode({data}: NodeProps<ActionNodeType>) {
    return (
        <div className="border border-border bg-secondary px-4 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-secondary-foreground">
            <Handle type="target"
                    position={Position.Top}/>
            {data.label}
        </div>
    )
}