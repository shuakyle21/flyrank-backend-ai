import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { FlowSnapshot } from '@/lib/flowStorage.ts'

type FlowIOProps = FlowSnapshot & { onImport: (flow: FlowSnapshot) => void }

export function FlowIO({ nodes, edges, onImport }: FlowIOProps) {
    const fileInput = useRef<HTMLInputElement>(null)
    const [error, setError] = useState('')

    function exportFlow() {
        // Run results are not part of the flow, so leave them out of the file
        const cleanNodes = nodes.map((n) => ({ ...n, data: { ...n.data, result: undefined, log: undefined } }))
        const blob = new Blob([JSON.stringify({ nodes: cleanNodes, edges }, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'decision-flow.json'
        link.click()
        URL.revokeObjectURL(url)
    }

    async function importFlow(file: File) {
        try {
            const data = JSON.parse(await file.text())
            if (!Array.isArray(data.nodes) || !Array.isArray(data.edges)) throw new Error('File needs nodes and edges')
            onImport({ nodes: data.nodes, edges: data.edges })
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not read file')
        } finally {
            if (fileInput.current) fileInput.current.value = ''
        }
    }

    return (
        <>
            <Button size="sm" variant="outline" onClick={exportFlow}>Export JSON</Button>
            <Button size="sm" variant="outline" onClick={() => fileInput.current?.click()}>Import JSON</Button>
            <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) importFlow(file)
                }}
            />
            {error && <span className="self-center text-sm text-no">{error}</span>}
        </>
    )
}
