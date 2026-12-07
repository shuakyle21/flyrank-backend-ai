import {BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps} from '@xyflow/react'

export function DecisionEdge({
                                 id,
                                 sourceX,
                                 sourceY,
                                 sourcePosition,
                                 targetX,
                                 targetY,
                                 targetPosition,
                                 sourceHandleId,
                                 markerEnd,
                                 style,
                             }: EdgeProps) {
    const [path, labelX, labelY] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    })

    const isYes = sourceHandleId === 'yes'
    const isNo = sourceHandleId === 'no'

    if (!isYes && !isNo) {
        return <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style}/>
    }

    const color = isYes ? 'var(--yes)' : 'var(--no)'
    return (
        <>
            <BaseEdge id={id} path={path} markerEnd={markerEnd} style={{...style, stroke: color, color}}/>
            <EdgeLabelRenderer>
                <div
                    className="nodrag nopan absolute border bg-background px-1.5 py-px
                    text-[10px] font-semibold tracking-[0.2em]"
                    style={{
                        borderColor: color,
                        color,
                        transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
                    }}
                >
                    {isYes ? 'YES' : 'NO'}
                </div>
            </EdgeLabelRenderer>
        </>
    )
  }


