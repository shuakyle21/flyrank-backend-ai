import { NonRetriableError } from "inngest";
import { inngest } from "./client.ts";
import { decide, SDG_NODES, type Decisions} from "../agents/decisions.ts";
import type { FlowGraph } from "../graph/types.ts";
import {findStart, nextNode} from "../graph/walk.ts";
import { saveResult } from '../runs/resultStore.ts';
import { getKey, deleteKey } from '../runs/keyStore.ts';

const MAX_STEPS = 25
const NO_KEYWORD_MATCH =  /(?!)/

// shortcut: offline mock only knows the two SDG questions; edited questions always answer NO, upgrade by requiring an API key for custom questions.
const mockFor = (question: string) =>
    Object.values(SDG_NODES).find((n) => n.question === question)?.mock ?? NO_KEYWORD_MATCH

type StepResult = Decisions & { nodeId: string }

// Transient failures (5xx, 429, timeouts, unparseable output) throw normally so Inngest retries the step.
// Other 4xx (bad key, bad request) can never succeed on retry, so fail fast.
async function decideOrGiveUp(question: string, input: string, apiKey?: string) {
    try {
        return await decide(question, input, mockFor(question), apiKey)
    } catch (err) {
        // Provider error text can echo the API key, so only a generic message leaves the server.
        console.error('LLM decision failed:', err)
        const status = (err as { status?: number }).status
        const message = err instanceof Error && err.message.startsWith('Unparseable decision')
            ? 'Model returned an answer that could not be parsed'
            : status ? `LLM request failed (HTTP ${status})` : 'LLM request failed (network error or timeout)'
        if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
            throw new NonRetriableError(message)
        }
        throw new Error(message)
    }
}

export const flowRun = inngest.createFunction(
    {
        id: 'flow-run',
        triggers: [{ event: 'flow/run' }]
    },
    async ({ event, step }) => {
        const graph = event.data.graph as FlowGraph
        const input = event.data.input as string
        const runId = event.data.runId as string
        const apiKey = getKey(runId)
        const steps: StepResult[] = []
        let failedNodeId: string | undefined

        try {
            let node = findStart(graph)

            for (let i = 0; i < MAX_STEPS; i++) {
                const current = node
                failedNodeId = current.id

                if (current.type === 'action') {
                    const result = { steps, outcome: current.data.label ?? '' }
                    await step.run('save-result', () => {
                        deleteKey(runId)
                        return saveResult(event.id ?? '', result)
                    })
                    return result
                }

                let answer: 'YES' | 'NO' | undefined

                if (current.type === 'decision') {
                    const result = await step.run(`decide-${i}-${current.id}`, () => decideOrGiveUp(current.data.question ?? '', input, apiKey))
                    steps.push({ ...result, nodeId: current.id })
                    answer = result.decision
                }

                const next = nextNode(graph, current, answer)

                if (!next) throw new Error(`No edge leaves node ${current.id} for answer ${answer}`)
                node = next
            }
            throw new Error(`Flow stopped after ${MAX_STEPS} steps`)
        } catch (err) {
            const error = err instanceof Error ? err.message : String(err)
            await step.run('save-failure', () => {
                deleteKey(runId)
                return saveResult(event.id ?? '', { steps, outcome: '', error, failedNodeId })
            })
            throw new NonRetriableError(error)
        }
    },
)
