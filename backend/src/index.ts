import app from './app'
import { connectDB } from './db'

const port = Number(process.env.PORT || 4000)

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`API listening on http://localhost:${port}`)
      })
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error)
      process.exit(1)
    })
}
