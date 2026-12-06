import {useCallback, useEffect, useState} from 'react';
import { ReactFlow, Background, Controls, Panel, addEdge, useNodesState, useEdgesState, type Connection } from '@xyflow/react'
import { Button } from '@/components/ui/button';
import '@xyflow/react/style.css'
import {loadFlow, saveFlow} from "@/lib/flowStorage.ts";
import {StartNode} from "@/components/flow/StartNode.tsx";
import { DecisionNode } from "@/components/flow/DecisionNode"
import { ActionNode } from '@/components/flow/ActionNode'
import {DecisionEdge} from "@/components/flow/DecisionEdge.tsx";

const initialNodes = [
    {
        id: 'n1',
        position: {
                x: 10,
                y: 100
            },
        data: {
            label: 'Input'
            },
        type: 'start'
    },
    {
        id: 'n2',
        position: {
                x: 100,
                y: 100
            },
        data: {
            question: 'Is this a custom project?'
            },
        type: 'decision'
    },
    {
        id: 'n3',
        position: { x: 0, y:330 },
        data: {
            label: 'Custom Project'
        },
        type: 'action',
    }
]
const initialEdges = [
    {
        id: 'n1-n2',
        source: 'n1',
        target: 'n2',
        type: 'smoothstep',
        // label: 'connects with'
    },
    {
        id: 'n2-n3',
        source: 'n2',
        target: 'n3',
        sourceHandle: 'yes',
        type: 'decision',
    }
]


function App() {
    const nodeTypes = { start: StartNode, decision: DecisionNode, action: ActionNode }
    const edgeTypes = { decision: DecisionEdge }
    const [saved] = useState(()=>loadFlow({ nodes: initialNodes, edges:initialEdges}))

    const [nodes, setNodes, onNodesChange] = useNodesState(saved.nodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(saved.edges)

    useEffect(() => {
        saveFlow({ nodes, edges })
    }, [nodes, edges])

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges],
    )

    function addNode(type: 'decision' | 'action') {
        const newNode = {
            id: crypto.randomUUID(),
            type,
            position: {x: 200, y: 200},
            data: type === 'decision' ? { question: 'New question' } : { label: 'New action' }
        }
        setNodes((nds) => [...nds, newNode])
    }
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
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    defaultEdgeOptions={{ type: 'decision'}}
                >
                    <Background />
                    <Controls/>
                    <Panel position="top-left" className="flex gap-2">
                        <Button size="sm" onClick={() => addNode('decision')}>Add decision</Button>
                        <Button size="sm" onClick={() => addNode('action')}>Add action</Button>
                        <Button size="sm" variant="outline" isDisabled>Run</Button>
                    </Panel>
                </ReactFlow>
            </div>
        </main>
    )
}

export default App