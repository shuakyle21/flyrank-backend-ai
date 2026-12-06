import express from 'express'
import cors from 'cors'
import {serve} from 'inngest/express'
import {inngest} from './inngest/client.ts'
import {enquiryRouter} from './inngest/functions.ts'
import {flowRun} from "./inngest/flowRun.ts";
import { getResult } from "./runs/resultStore.ts";
import rateLimit from "express-rate-limit";
import { checkRun } from './security/checkRun.ts'
import { stashKey } from './runs/keyStore.ts'

const app = express()
app.use(cors())
app.use(express.json())

// app.get('/api/health', (_req, res) => {
//     res.json({ok: true})
// })

app.use('/api/inngest', serve({client: inngest, functions: [enquiryRouter, flowRun]}))

const runLimiter = rateLimit({
        windowMs: 60_000,
        limit: 5,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { error: 'Too many runs. Wait a minute and try again.' },
        })

app.post('/api/run', runLimiter, async (req, res) => {
    const error = checkRun(req.body)

    if (error){
        res.status(400).send({error: error})
        return
    }

    const {graph, input, apiKey} = req.body
    const runId = crypto.randomUUID()
    if (typeof apiKey === 'string' && apiKey.trim()) stashKey(runId, apiKey.trim())

    const {ids} = await inngest.send({name: 'flow/run', data: {graph, input, runId}})
    res.json({eventId: ids[0]})
})

app.get('/api/run/:eventId', (req, res) => {
    const result = getResult(req.params.eventId)
    if (!result) {
        res.status(202).json({ status: 'running' })
        return
    }
    res.json(result)
})


app.listen(3000, () => {
    console.log('API listening on http://localhost:3000')
})