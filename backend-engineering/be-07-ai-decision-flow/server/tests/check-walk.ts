import assert from 'node:assert/strict'
import {findStart, nextNode} from
        '../graph/walk.ts'
import type {FlowGraph} from '../graph/types.ts'

const graph: FlowGraph = {
    nodes: [
        {
            id: 'n1', type: 'start', data: {
                label:
                    'Input'
            }
        },
        {
            id: 'n2', type: 'decision', data: {
                question:
                    'Is this a custom project?'
            }
        },
        {
            id: 'n3', type: 'action', data: {
                label:
                    'Custom Project'
            }
        },
        {
            id: 'n4', type: 'action', data: {
                label:
                    'Existing Customers'
            }
        },
    ],
    edges: [
        {id: 'e1', source: 'n1', target: 'n2'},
        {
            id: 'e2', source: 'n2', target: 'n3',
            sourceHandle: 'yes'
        },
        {
            id: 'e3', source: 'n2', target: 'n4',
            sourceHandle: 'no'
        },
    ],
}

const start = findStart(graph)
assert.equal(start.id, 'n1')

const decision = nextNode(graph, start)
assert.equal(decision?.id, 'n2')

assert.equal(nextNode(graph, decision!, 'YES')?.id,
    'n3')
assert.equal(nextNode(graph, decision!, 'NO')?.id,
    'n4')

console.log('walk ok')
console.log('walk ok')