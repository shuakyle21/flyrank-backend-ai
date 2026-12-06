import { decide, SDG_NODES } from '../agents/decisions.ts'

const CASES: [string, string][] = [
    ['Where is my order #4421? It was due Friday.', 'Existing Customers'],
    ['One of our chairs from last year has a torn seat, can you repair it?', 'Existing Customers'],
    ["I'm a new customer, can I get an invoice copy for my last purchase?", 'Existing Customers'],
    ['Design ref 123: can you confirm the delivery date?', 'Existing Customers'],
    ["We're refitting our aged care lounge with custom seating for dementia patients.", 'Healthcare'],
    ['We are building a hospital ward and need custom bedside furniture.', 'Healthcare'],
    ['Custom fit-out for our retirement village common room.', 'Healthcare'],
    ['We need a bespoke reception desk for our new office in Parramatta.', 'Custom Project'],
    ['Can I get a quote for a custom dining table for my home?', 'Custom Project'],
]

async function route(text: string) {
    const c = await decide(SDG_NODES.customProject.question, text, SDG_NODES.customProject.mock, process.env.OPENAI_API_KEY)
    if (c.decision === 'NO') return 'Existing Customers'
    const h = await decide(SDG_NODES.healthcare.question, text, SDG_NODES.healthcare.mock, process.env.OPENAI_API_KEY)
    return h.decision === 'YES' ? 'Healthcare' : 'Custom Project'
}

let bad = 0
for (const [text, want] of CASES) {
    const got = await route(text)
    if (got !== want) bad++
    console.log(`${got === want ? 'ok  ' : 'FAIL'} want=${want.padEnd(18)} got=${got.padEnd(18)} ${text}`)
}
console.log(`${CASES.length - bad}/${CASES.length} correct`)
process.exit(bad ? 1 : 0)
