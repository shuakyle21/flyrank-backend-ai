import assert from 'node:assert'
import {checkRun} from '../security/checkRun.ts'

const emptyGraph = { nodes: [], edges: [] }
assert.equal(checkRun({
    input: 'hi', graph:
    emptyGraph
}), null)
    assert.ok(checkRun({
    input:
        'x'.repeat(5000), graph:
    emptyGraph
}))
assert.ok(checkRun({
    input:
        'hi', graph: {
        nodes: new
        Array(51).fill({}), edges:
            []
    }
}))
console.log('limits ok')