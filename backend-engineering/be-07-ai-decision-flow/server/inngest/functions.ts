import {inngest} from './client.ts'
import {decide, type Decisions, SDG_NODES} from '../agents/decisions.ts'

const TRIGGER_EVENT = 'enquiry/received'

const ROUTES = {
    existingCustomers: 'Existing Customers',
    healthcare: 'Healthcare',
    customProject: 'Custom Project',
} as const

const STEP_IDS = {
    customProject: 'step-1-decision-custom-project',
    healthcare: 'step-2-decision-healthcare',
} as const

type RouterResult = {
    route: (typeof ROUTES)[keyof typeof ROUTES]
    steps: Decisions[]
}

export const enquiryRouter = inngest.createFunction(
    {
        id: 'enquiry-router',
        triggers: [{event: TRIGGER_EVENT}]
    },
    async ({event, step}): Promise<RouterResult> => {
        const text:string = event.data.text

        const runDecision = (stepId: string, node: keyof typeof SDG_NODES) =>
            step.run(stepId, () =>
                decide(SDG_NODES[node].question, text, SDG_NODES[node].mock),
            )

        const customProjectDecision = await runDecision(
            STEP_IDS.customProject,
            'customProject',
        )

        if (customProjectDecision.decision === 'NO') {
            return {
                route: ROUTES.existingCustomers,
                steps: [customProjectDecision],
            }
        }

        const healthcareDecision = await runDecision(
            STEP_IDS.healthcare,
            'healthcare',
        )

        return {
            route:
                healthcareDecision.decision === 'YES'
                    ? ROUTES.healthcare
                    : ROUTES.customProject,
            steps: [customProjectDecision, healthcareDecision]
        }
    }
)