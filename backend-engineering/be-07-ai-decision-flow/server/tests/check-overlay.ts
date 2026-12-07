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

const okLog = { steps: [{ nodeId: 'd1', decision: 'NO' as const, reason: 'r' }], outcome: 'b' }
const before = applyRun(nodes, edges, okLog)
const moved = nodes.map((n) => (n.id === 'a' ? { ...n, position: { x: 50, y: 50 } } : n))
const after = applyRun(moved, edges, okLog)
assert.equal(after.nodes.find((n) => n.id === 'b'), before.nodes.find((n) => n.id === 'b'))
assert.equal(after.nodes.find((n) => n.id === 'd1'), before.nodes.find((n) => n.id === 'd1'))
assert.notEqual(after.nodes.find((n) => n.id === 'a'), before.nodes.find((n) => n.id === 'a'))
assert.deepEqual(after.nodes.find((n) => n.id === 'a')?.position, { x: 50, y: 50 })
assert.equal(after.edges[0], before.edges[0])
const otherRun = applyRun(nodes, edges, { steps: [{ nodeId: 'd1', decision: 'YES', reason: 'r2' }], outcome: 'a' })
assert.equal(otherRun.nodes.find((n) => n.id === 'a')?.className, 'rounded-md ring-4 ring-yes')
assert.equal((otherRun.nodes.find((n) => n.id === 'd1')?.data.run as { reason: string }).reason, 'r2')
assert.equal(otherRun.edges.find((e) => e.id === 'e1')?.animated, true)
console.log('overlay ok')
