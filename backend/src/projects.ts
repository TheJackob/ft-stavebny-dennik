import { Router, type RequestHandler } from 'express'
import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { db } from './config.js'
import { id, projectSchema, readData } from './validation.js'
import { HttpError } from './errors.js'
import { upload, saveImages, transaction } from './files.js'

export const projects = Router()
const fields = `SELECT id,name,description,location,status,image_url AS imageUrl,
  start_date AS startDate,end_date AS endDate FROM projects`

export async function getProject(projectId: number, connection?: PoolConnection) {
  const [rows] = await (connection ?? db).execute<RowDataPacket[]>(
    fields + ' WHERE id=?' + (connection ? ' FOR UPDATE' : ''),
    [projectId],
  )
  if (!rows[0]) throw new HttpError(404, 'Projekt sa nenašiel.')
  return rows[0]
}

projects.get('/', async (req, res) => {
  const [rows] = await db.query(`SELECT p.id,p.name,p.location,p.status,p.image_url AS imageUrl,
    COUNT(d.id) AS entryCount, MAX(d.date) AS lastDate
    FROM projects p LEFT JOIN diary_entries d ON d.project_id=p.id
    GROUP BY p.id,p.name,p.location,p.status,p.image_url ORDER BY p.id DESC`)
  res.json(rows)
})

projects.get('/:id', async (req, res) => {
  const projectId = id.parse(req.params.id)
  const project = await getProject(projectId)
  const [team] = await db.execute<RowDataPacket[]>(
    'SELECT employee_id FROM project_employees WHERE project_id=?',
    [projectId],
  )
  res.json({ ...project, employeeIds: team.map((row) => row.employee_id) })
})

const saveProject: RequestHandler = async (req, res) => {
  const editing = req.method === 'PUT'

  let projectId = editing ? id.parse(req.params.id) : 0

  const p = projectSchema.parse(readData(req))

  if (p.endDate && p.endDate < p.startDate) throw new HttpError(400, 'Ukončenie nesmie byť pred začiatkom projektu.')

  await transaction(async (connection, added, removed) => {
    let cover = null
    if (editing) {
      const project = await getProject(projectId, connection)
      cover = project.imageUrl
      if (cover && (p.removeCover || req.file)) {
        removed.push(cover)
        cover = null
      }
    }

    if (req.file) {
      await saveImages([req.file], added)
      cover = added[0]
    }

    const values = [p.name, p.location, p.description, p.status, p.startDate, p.endDate, cover]
    if (editing) {
      await connection.execute(
        `UPDATE projects SET name=?,location=?,description=?,status=?,
        start_date=?,end_date=?,image_url=? WHERE id=?`,
        [...values, projectId],
      )
    } else {
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO projects
        (name,location,description,status,start_date,end_date,image_url) VALUES (?,?,?,?,?,?,?)`,
        values,
      )
      projectId = result.insertId
    }

    const [allowed] = await connection.execute<RowDataPacket[]>(
      `SELECT e.id FROM employees e
      LEFT JOIN project_employees p ON p.employee_id=e.id AND p.project_id=?
      WHERE e.is_active=1 OR p.employee_id IS NOT NULL FOR UPDATE`,
      [projectId],
    )

    const ids = new Set(allowed.map((row) => row.id))
    if (p.employeeIds.some((value) => !ids.has(value))) throw new HttpError(400, 'Neplatný výber zamestnancov.')
    await connection.execute('DELETE FROM project_employees WHERE project_id=?', [projectId])
    for (const employeeId of p.employeeIds) {
      await connection.execute(
        'INSERT INTO project_employees (project_id,employee_id) VALUES (?,?)',
        [projectId, employeeId],
      )
    }
  })
  res.status(editing ? 200 : 201).json({ id: projectId })
}
projects.post('/', upload.single('images'), saveProject)
projects.put('/:id', upload.single('images'), saveProject)

projects.delete('/:id', async (req, res) => {
  const projectId = id.parse(req.params.id)
  await transaction(async (connection, added, removed) => {
    const project = await getProject(projectId, connection)

    if (project.imageUrl) removed.push(project.imageUrl)
    const [images] = await connection.execute<RowDataPacket[]>(
      `SELECT i.image_url FROM entry_images i
      JOIN diary_entries d ON i.entry_id=d.id WHERE d.project_id=?`,
      [projectId],
    )
    
    for (const image of images) removed.push(image.image_url)
    await connection.execute('DELETE FROM projects WHERE id=?', [projectId])
  })
  res.status(204).end()
})
