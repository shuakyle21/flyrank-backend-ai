export const LIMITS = {
    enquiryChars: 4000,
    questionChars: 500,
    nodes:50,
    edges: 100
}

export function checkRun(body: { graph?: { nodes?: unknown; edges?: unknown }; input?: unknown; apiKey?: unknown
}): string | null {
    if (!body.graph)
        return 'graph is required'

    if (typeof body.input !== 'string')
        return 'input must be text'
    if (body.input.length > LIMITS.enquiryChars)
        return `enquiry is over ${LIMITS.enquiryChars} characters`
    if (body.apiKey !== undefined && (typeof body.apiKey !== 'string' || body.apiKey.length > 300))
        return 'API key is invalid'

    const {nodes, edges} = body.graph
    if (!Array.isArray(nodes) || !Array.isArray(edges))
        return 'graph is malformed'
    if (nodes.length > LIMITS.nodes || edges.length > LIMITS.edges)
        return 'graph is too large'

    for (const node of nodes) {
        const question = (node as { data?: { question?: unknown } }).data?.question

        if (typeof question === 'string' && question.length > LIMITS.questionChars) return `a question is over ${LIMITS.questionChars} characters`}
    return null
}