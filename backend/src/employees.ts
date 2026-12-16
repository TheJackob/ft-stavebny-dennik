import { Router } from 'express'
import type { ResultSetHeader } from 'mysql2'
import { db } from './config.js'
import { employeeSchema, id } from './validation.js'
import { HttpError } from './errors.js'

export const employees = Router()
employees.get('/', async (req, res) => {
  const [rows] = await db.query(`SELECT id, first_name AS firstName, last_name AS lastName,
    position, is_active AS isActive FROM employees ORDER BY last_name,first_name`)
  res.json(rows)
})

employees.post('/', async (req, res) => {
  const e = employeeSchema.parse(req.body)
  const [result] = await db.execute<ResultSetHeader>(
    'INSERT INTO employees (first_name,last_name,position,is_active) VALUES (?,?,?,?)',
    [e.firstName, e.lastName, e.position, e.isActive],
  )
  res.status(201).json({ id: result.insertId })
})

employees.put('/:id', async (req, res) => {
  const employeeId = id.parse(req.params.id)
  const e = employeeSchema.parse(req.body)
  const [result] = await db.execute<ResultSetHeader>(
    'UPDATE employees SET first_name=?,last_name=?,position=?,is_active=? WHERE id=?',
    [e.firstName, e.lastName, e.position, e.isActive, employeeId],
  )
  if (!result.affectedRows) throw new HttpError(404, 'Zamestnanec sa nenašiel.')
  res.json({ id: employeeId })
})
