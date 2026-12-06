import {Handle, Position, type Node, type NodeProps} from "@xyflow/react";

type ActionNodeType = Node<{ label: string }, 'action'>

export function ActionNode({data}: NodeProps<ActionNodeType>) {
    return (
        <div className="rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground shadow-sm">
            <Handle type="target"
                    position={Position.Top}/>
            {data.label}
        </div>
    )
}