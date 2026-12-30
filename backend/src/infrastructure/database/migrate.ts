import fs from 'node:fs/promises'
import path from 'node:path'
import 'dotenv/config'
import { pool } from './postgres.js'

async function migrate() {
  const migrationPath = path.resolve(process.cwd(), 'src/infrastructure/database/migrations/001_initial.sql')
  const sql = await fs.readFile(migrationPath, 'utf8')
  await pool.query(sql)
  console.log('Database migrations completed')
  await pool.end()
}

migrate().catch(async (error) => {
  console.error(error)
  await pool.end()
  process.exit(1)
})
