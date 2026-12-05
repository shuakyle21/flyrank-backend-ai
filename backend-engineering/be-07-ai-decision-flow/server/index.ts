import express from 'express'
import cors from 'cors'
import {serve} from 'inngest/express'
import {inngest} from './inngest/client.ts'
import {enquiryRouter} from './inngest/functions.ts'

const app = express()
app.use(cors())
app.use(express.json())

// app.get('/api/health', (_req, res) => {
//     res.json({ok: true})
// })

app.use('/api/inngest', serve({client: inngest, functions: [enquiryRouter]}))

app.listen(3000, () => {
    console.log('API listening on http://localhost:3000')
})

