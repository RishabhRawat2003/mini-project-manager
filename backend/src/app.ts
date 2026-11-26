import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { connectDB } from './db'
import { errorHandler, notFound } from './middleware/error'
import { authRouter } from './routes/auth'
import { projectRouter } from './routes/projects'
import { taskItemRouter } from './routes/tasks'

export function createApp() {
  const app = express()
  const origin = process.env.CLIENT_ORIGIN || 'http://localhost:3000'

  app.use(cors({ origin, credentials: true }))
  app.use(express.json())
  app.use(cookieParser())
  app.use(async (_req, _res, next) => {
    try {
      await connectDB()
      next()
    } catch (error) {
      next(error)
    }
  })

  app.get('/api/health', async (_req, res, next) => {
    try {
      await connectDB()
      res.json({ ok: true, database: 'connected' })
    } catch (error) {
      next(error)
    }
  })

  app.use('/api/auth', authRouter)
  app.use('/api/projects', projectRouter)
  app.use('/api/tasks', taskItemRouter)
  app.use(notFound)
  app.use(errorHandler)
  return app
}

const app = createApp()
export default app
