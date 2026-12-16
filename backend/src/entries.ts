import { Router, type RequestHandler } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { db } from './config.js'
import { getProject } from './projects.js'
import { id, entrySchema, readData } from './validation.js'
import { HttpError } from './errors.js'
import { upload, saveImages, transaction } from './files.js'

export const entries = Router()
const fields = `SELECT d.id,d.date,d.weather,d.temperature, LEFT(d.work_start,5) AS workStart,LEFT(d.work_end,5) AS workEnd`

async function getEntry(projectId: number, entryId: number, connection?: PoolConnection) {
  const sql = connection ?? db
  const [rows] = await sql.execute<RowDataPacket[]>(
    fields + ',d.description FROM diary_entries d WHERE d.project_id=? AND d.id=?',
    [projectId, entryId],
  )

  if (!rows[0]) throw new HttpError(404, 'Záznam sa v tomto projekte nenašiel.')
  const [team] = await sql.execute<RowDataPacket[]>(
    'SELECT employee_id FROM entry_employees WHERE entry_id=?',
    [entryId],
  )

  const [photos] = await sql.execute<RowDataPacket[]>(
    'SELECT image_url FROM entry_images WHERE entry_id=? ORDER BY id',
    [entryId],
  )

  return {
    ...rows[0],
    employeeIds: team.map((row) => Number(row.employee_id)),
    images: photos.map((row) => String(row.image_url)),
  }
}

entries.get('/:id/entries', async (req, res) => {
  const projectId = id.parse(req.params.id)
  await getProject(projectId)
  const [rows] = await db.execute(
    fields +
      `,
    d.description,
    (SELECT COUNT(*) FROM entry_employees WHERE entry_id=d.id) AS employeeCount,
    (SELECT COUNT(*) FROM entry_images WHERE entry_id=d.id) AS imageCount
    FROM diary_entries d WHERE d.project_id=? ORDER BY d.date DESC`,
    [projectId],
  )
  res.json(rows)
})

entries.get('/:id/entries/:entryId', async (req, res) => {
  res.json(await getEntry(id.parse(req.params.id), id.parse(req.params.entryId)))
})

const saveEntry: RequestHandler = async (req, res) => {
  const projectId = id.parse(req.params.id)
  const editing = req.method === 'PUT'
  let entryId = editing ? id.parse(req.params.entryId) : 0
  const entry = entrySchema.parse(readData(req))
  const files = Array.isArray(req.files) ? req.files : []

  if (entry.workEnd <= entry.workStart)
    throw new HttpError(400, 'Koniec práce musí byť po začiatku.')
  const duplicate = new HttpError(409, 'Pre tento deň už v projekte existuje záznam.')

  await transaction(async (connection, added, removed) => {
    await getProject(projectId, connection)

    const previous: { employeeIds: number[]; images: string[] } = editing
      ? await getEntry(projectId, entryId, connection)
      : { employeeIds: [], images: [] }
    const [matches] = await connection.execute<RowDataPacket[]>(
      'SELECT id FROM diary_entries WHERE project_id=? AND date=? AND id<>?',
      [projectId, entry.date, entryId],
    )

    if (matches.length) throw duplicate
    const [team] = await connection.execute<RowDataPacket[]>(
      `SELECT e.id FROM employees e
      JOIN project_employees p ON p.employee_id=e.id WHERE p.project_id=? AND e.is_active=1 FOR UPDATE`,
      [projectId],
    )

    const allowed = new Set([...previous.employeeIds, ...team.map((row) => row.id)])
    if (entry.employeeIds.some((value) => !allowed.has(value)))
      throw new HttpError(400, 'Zamestnanec nepatrí do tímu projektu.')

    for (const name of entry.removeImages) {
      if (!previous.images.includes(name) || removed.includes(name))
        throw new HttpError(400, 'Neplatná fotografia.')
      removed.push(name)
    }

    if (previous.images.length - removed.length + files.length > 8)
      throw new HttpError(400, 'Záznam môže mať najviac 8 fotografií.')

    const values = [
      entry.date,
      entry.weather,
      entry.temperature,
      entry.workStart,
      entry.workEnd,
      entry.description,
    ]

    try {
      if (editing) {
        await connection.execute(
          `UPDATE diary_entries SET date=?,weather=?,temperature=?,work_start=?,
          work_end=?,description=? WHERE id=? AND project_id=?`,
          [...values, entryId, projectId],
        )
      } else {
        const [result] = await connection.execute<ResultSetHeader>(
          `INSERT INTO diary_entries
          (date,weather,temperature,work_start,work_end,description,project_id,author_id)
          VALUES (?,?,?,?,?,?,?,?)`,
          [...values, projectId, res.locals.user.id],
        )
        entryId = result.insertId
      }
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY')
        throw duplicate
      throw error
    }

    await connection.execute('DELETE FROM entry_employees WHERE entry_id=?', [entryId])

    for (const employeeId of entry.employeeIds) {
      await connection.execute('INSERT INTO entry_employees (entry_id,employee_id) VALUES (?,?)', [
        entryId,
        employeeId,
      ])
    }
    
    for (const name of removed)
      await connection.execute('DELETE FROM entry_images WHERE entry_id=? AND image_url=?', [
        entryId,
        name,
      ])
    await saveImages(files, added)
    for (const name of added)
      await connection.execute('INSERT INTO entry_images (entry_id,image_url) VALUES (?,?)', [
        entryId,
        name,
      ])
  })
  res.status(editing ? 200 : 201).json({ id: entryId })
}

entries.post('/:id/entries', upload.array('images', 8), saveEntry)
entries.put('/:id/entries/:entryId', upload.array('images', 8), saveEntry)
entries.delete('/:id/entries/:entryId', async (req, res) => {
  const projectId = id.parse(req.params.id)
  const entryId = id.parse(req.params.entryId)
  await transaction(async (connection, added, removed) => {
    await getProject(projectId, connection)
    const entry = await getEntry(projectId, entryId, connection)
    removed.push(...entry.images)
    await connection.execute('DELETE FROM diary_entries WHERE project_id=? AND id=?', [
      projectId,
      entryId,
    ])
  })
  res.status(204).end()
})
