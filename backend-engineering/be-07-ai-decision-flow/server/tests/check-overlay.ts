import assert from 'node:assert/strict'
import type { Edge, Node } from '@xyflow/react'
import { applyRun } from '../../src/lib/runOverlay.ts'

const nodes = [
    { id: 's', type: 'start', position: { x: 0, y: 0 }, data: {} },
    { id: 'd1', type: 'decision', position: { x: 0, y: 0 }, data: {} },
    { id: 'a', type: 'action', position: { x: 0, y: 0 }, data: {} },
    { id: 'b', type: 'action', position: { x: 0, y: 0 }, data: {} },
] as Node[]
const edges = [
    { id: 'e0', source: 's', target: 'd1' },
    { id: 'e1', source: 'd1', target: 'a', sourceHandle: 'yes' },
    { id: 'e2', source: 'd1', target: 'b', sourceHandle: 'no' },
] as Edge[]

const ok = applyRun(nodes, edges, { steps: [{ nodeId: 'd1', decision: 'NO', reason: 'r' }], outcome: 'b' })
assert.deepEqual(ok.edges.filter((e) => e.animated).map((e) => e.id), ['e0', 'e2'])
assert.equal(ok.nodes.find((n) => n.id === 'a')?.className, 'opacity-40')
assert.equal(ok.nodes.find((n) => n.id === 'b')?.className, 'rounded-md ring-4 ring-yes')
assert.equal((ok.nodes.find((n) => n.id === 'd1')?.data.run as { reason: string }).reason, 'r')

const failed = applyRun(nodes, edges, { steps: [], outcome: '', error: 'unparseable', failedNodeId: 'd1' })
assert.deepEqual(failed.edges.filter((e) => e.animated).map((e) => e.id), ['e0'])
assert.equal((failed.nodes.find((n) => n.id === 'd1')?.data.run as { error: string }).error, 'unparseable')
assert.equal(failed.nodes.find((n) => n.id === 'd1')?.className, 'rounded-md ring-4 ring-destructive')

assert.equal(applyRun(nodes, edges, undefined).nodes, nodes)
console.log('overlay ok')
