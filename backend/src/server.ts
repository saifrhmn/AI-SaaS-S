import 'dotenv/config'
import { createApp } from './interfaces/http/app.js'

const port = Number(process.env.PORT ?? 4000)
const app = createApp()

app.listen(port, () => {
  console.log(`Assistly API listening on http://localhost:${port}`)
})
