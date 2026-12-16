import type { RowDataPacket } from 'mysql2'
import express from 'express'
import cors from 'cors'

import { mkdir } from 'node:fs/promises'
import { rateLimit } from 'express-rate-limit'
import { port, origins, db, uploadDir } from './config.js'
import { login, authenticate } from './auth.js'
import { employees } from './employees.js'
import { projects } from './projects.js'
import { entries } from './entries.js'
import { errorHandler, HttpError } from './errors.js'

const app = express()

app.disable('x-powered-by')
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '100kb' }))
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ status: 'ok' })
  } catch {
    res.status(503).json({ status: 'unavailable' })
  }
})

const limit = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: () => 'login',
  message: { message: 'Priveľa pokusov. Skúste to znova o 5 minút.' },
})

app.post('/api/auth/login', limit, login)
app.use('/api', authenticate)
app.get('/api/auth/me', (req, res) => res.json(res.locals.user))
app.use('/api/employees', employees)
app.use('/api/projects', entries)
app.use('/api/projects', projects)
app.get('/api/images/:name', async (req, res) => {
  const name = req.params.name

  if (!/^[a-f0-9-]{36}\.webp$/.test(name)) throw new HttpError(404, 'Obrázok sa nenašiel.')

  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT id FROM projects WHERE image_url=? UNION ALL SELECT id FROM entry_images WHERE image_url=?',
    [name, name],
  )

  if (!rows.length) throw new HttpError(404, 'Obrázok sa nenašiel.')

  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })

  res.sendFile(name, { root: uploadDir }, (error) => {
    if (error && !res.headersSent) res.status(404).json({ message: 'Súbor sa nenašiel.' })
  })
})
app.use((req, res) => res.status(404).json({ message: 'Adresa sa nenašla.' }))
app.use(errorHandler)
await mkdir(uploadDir, { recursive: true })

app.listen(port, '127.0.0.1', () => console.log('API http://127.0.0.1:' + port + '/api'))
