import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'

type StartNodeType = Node<{ label: string }, 'start'>

export function StartNode({ data }: NodeProps<StartNodeType>) {
    return (
        <div className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm">
            {data.label}
            <Handle type="source" position={Position.Bottom}/>
        </div>
    )
}