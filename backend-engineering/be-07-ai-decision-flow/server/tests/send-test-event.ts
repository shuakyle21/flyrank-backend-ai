import {inngest} from "../inngest/client.ts"

await inngest.send({
    name: 'enquiry/received',
    data: {
        text: "We're refitting our aged care lounge with custom seating for dementia patients.",
    },
})

console.log('Event sent')