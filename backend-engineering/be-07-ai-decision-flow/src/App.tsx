import { useCallback } from 'react';

import {
    ReactFlow,
    Background,
    Controls,
    addEdge,
    useNodesState,
    useEdgesState,
    type Connection,
} from '@xyflow/react'
import '@xyflow/react/style.css'

const initialNodes = [
    {
        id: 'n1',
        position: {
                x: 0,
                y: 0
            },
        data: {
            label: 'Input'
            },
        type: 'input'
    },
    {
        id: 'n2',
        position: {
                x: 100,
                y: 100
            },
        data: {
            label: 'Output'
            },
        type: 'output'
    },
]

const initialEdges = [
    {
        id: 'n1-n2',
        source: 'n1',
        target: 'n2',
        type: 'smoothstep',
        // label: 'connects with'
    },
]

function App() {
    const [nodes, , onNodesChange] = useNodesState(initialNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges],
    )
    return (
        <main className="flex h-svh flex-col">
            <h1 className="font-heading p-4 text-2xl font-semibold text-foreground">
                AI Decision Flow
            </h1>
            <div className="flex-1">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                >
                    <Background />
                    <Controls />
                </ReactFlow>
            </div>
        </main>
    )
}

export default App