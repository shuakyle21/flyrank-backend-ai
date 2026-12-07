import {useCallback, useEffect, useMemo, useState} from 'react';
import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    Panel,
    addEdge,
    useNodesState,
    useEdgesState,
    type Connection
} from '@xyflow/react'
import {Button} from '@/components/ui/button';
import '@xyflow/react/style.css'
import {flushFlow, loadFlow, saveFlow} from "@/lib/flowStorage.ts";
import {StartNode} from "@/components/flow/StartNode.tsx";
import {applyRun, type RunLog} from "@/lib/runOverlay.ts";
import {DecisionNode} from "@/components/flow/DecisionNode"
import {ActionNode} from '@/components/flow/ActionNode'
import {DecisionEdge} from "@/components/flow/DecisionEdge.tsx";
import {ExecutionLog} from "@/components/flow/ExecutionLog.tsx";
import {FlowIO} from "@/components/flow/FlowIO.tsx";
import {ThemeToggle} from "@/components/flow/ThemeToggle.tsx";
import {useTheme} from "@/lib/theme.ts";

const initialNodes = [
    {id: 'n1', position: {x: 60, y: 90}, data: {label: 'Enquiry'}, type: 'start'},
    {
        id: 'n2',
        position: {x: 60, y: 380},
        data: {
            question:
                'Is this a NEW request for a custom interior or furniture project, such as a fit-out, bespoke pieces, or a space design? Answer NO for anything about an existing order, delivery, invoice, repair, or warranty.',
        },
        type: 'decision',
    },
    {
        id: 'n3',
        position: {x: 60, y: 820},
        data: {question: 'Does the project involve a healthcare, hospital, or aged care facility?'},
        type: 'decision',
    },
    {id: 'n4', position: {x: 0, y: 1110}, data: {label: 'Healthcare'}, type: 'action'},
    {id: 'n5', position: {x: 190, y: 1110}, data: {label: 'Custom Project'}, type: 'action'},
    {id: 'n6', position: {x: 420, y: 820}, data: {label: 'Existing Customers'}, type: 'action'},
]
const initialEdges = [
    {id: 'n1-n2', source: 'n1', target: 'n2', type: 'smoothstep'},
    {id: 'n2-n3', source: 'n2', target: 'n3', sourceHandle: 'yes', type: 'decision'},
    {id: 'n2-n6', source: 'n2', target: 'n6', sourceHandle: 'no', type: 'decision'},
    {id: 'n3-n4', source: 'n3', target: 'n4', sourceHandle: 'yes', type: 'decision'},
    {id: 'n3-n5', source: 'n3', target: 'n5', sourceHandle: 'no', type: 'decision'},
]
const nodeTypes = {start: StartNode, decision: DecisionNode, action: ActionNode}
const edgeTypes = {decision: DecisionEdge}


function App() {
    const [theme, toggleTheme] = useTheme()
    const [saved] = useState(() => loadFlow({nodes: initialNodes, edges: initialEdges}))

    const [nodes, setNodes, onNodesChange] = useNodesState(saved.nodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(saved.edges)
    const runLog = nodes.find((n) => n.type === 'start')?.data.log as RunLog | undefined
    const shown = useMemo(() => applyRun(nodes, edges, runLog), [nodes, edges, runLog])

    useEffect(() => {
        saveFlow({nodes, edges})
    }, [nodes, edges])

    useEffect(() => {
        window.addEventListener('pagehide', flushFlow)
        return () => {
            window.removeEventListener('pagehide', flushFlow)
            flushFlow()
        }
    }, [])

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges],
    )

    function resetFlow() {
        setNodes(initialNodes)
        setEdges(initialEdges)
    }

    function addNode(type: 'decision' | 'action') {
        const newNode = {
            id: crypto.randomUUID(),
            type,
            position: {x: 200, y: 200},
            data: type === 'decision' ? {question: 'New question'} : {label: 'New action'}
        }
        setNodes((nds) => [...nds, newNode])
    }

    return (
        <main className="flex h-svh flex-col">
            <h1 className="font-heading px-4 py-3 text-sm font-semibold tracking-[0.3em] text-foreground uppercase">
                AI Decision Flow
            </h1>
            <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1">
                    <ReactFlow
                        nodes={shown.nodes}
                        edges={shown.edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        nodeTypes={nodeTypes}
                        edgeTypes={edgeTypes}
                        defaultEdgeOptions={{type: 'decision'}}
                        forceColorMode={theme}
                        fitView>
                        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--input)"/>
                        <Controls/>
                        <Panel position="top-left" className="flex max-w-[calc(100%-30px)] flex-wrap gap-2">
                            <Button size="sm" onClick={() => addNode('decision')}>Add decision</Button>
                            <Button size="sm" onClick={() => addNode('action')}>Add action</Button>
                            <Button size="sm" variant="outline" onClick={resetFlow}>Reset flow</Button>
                            <FlowIO nodes={nodes} edges={edges} onImport={(flow) => {
                                setNodes(flow.nodes)
                                setEdges(flow.edges)
                            }}/>
                            <ThemeToggle theme={theme} onToggle={toggleTheme}/>
                        </Panel>
                    </ReactFlow>
                </div>
                {runLog && <ExecutionLog steps={runLog.steps} outcome={runLog.outcome} error={runLog.error}/>}
            </div>
        </main>
    )
}

export default App