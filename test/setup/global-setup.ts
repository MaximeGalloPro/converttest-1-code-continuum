import { execSync } from 'child_process'
import path from 'path'

const DB_PATH = path.resolve(process.cwd(), 'prisma/test.db')

export async function setup() {
  process.env.DATABASE_URL = `file:${DB_PATH}`

  // Push schema to database (force reset to ensure clean state)
  execSync('npx prisma db push --force-reset --skip-generate', {
    env: { ...process.env, DATABASE_URL: `file:${DB_PATH}` },
    stdio: 'pipe',
  })

  // Run seed
  execSync('npx tsx prisma/seed.ts', {
    env: { ...process.env, DATABASE_URL: `file:${DB_PATH}` },
    stdio: 'pipe',
  })
}

export async function teardown() {
  // Nothing to do
}
