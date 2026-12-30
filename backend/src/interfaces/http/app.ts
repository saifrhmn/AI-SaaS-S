import cors from 'cors'
import express from 'express'
import { DashboardService } from '../../application/dashboard-service.js'
import { PostgresDashboardRepository } from '../../infrastructure/database/postgres-dashboard-repository.js'
import { InMemoryDashboardRepository } from '../../infrastructure/database/in-memory-dashboard-repository.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: process.env.ALLOWED_ORIGIN ?? 'http://localhost:5173' }))
  app.use(express.json({ limit: '1mb' }))

  const repository = process.env.DATABASE_URL
    ? new PostgresDashboardRepository()
    : new InMemoryDashboardRepository()
  const dashboardService = new DashboardService(repository)

  app.get('/health', (_request, response) => response.json({ status: 'ok' }))
  app.get('/api/v1/dashboard', async (_request, response, next) => {
    try {
      response.json(await dashboardService.getDashboard())
    } catch (error) {
      next(error)
    }
  })

  app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    console.error(error)
    response.status(500).json({ error: 'INTERNAL_SERVER_ERROR' })
  })

  return app
}
