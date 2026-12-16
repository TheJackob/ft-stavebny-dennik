import type { RequestHandler } from 'express'
import type { RowDataPacket } from 'mysql2'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { db, secret } from './config.js'
import { HttpError } from './errors.js'

const credentials = z.object({
  username: z.string().trim().min(1).max(60),
  password: z
    .string()
    .min(1)
    .refine((s) => Buffer.byteLength(s) <= 72),
})

export const login: RequestHandler = async (req, res) => {
  const { username, password } = credentials.parse(req.body)
  const [users] = await db.execute<RowDataPacket[]>(
    'SELECT id, username, password_hash FROM users WHERE username=?',
    [username],
  )
  const user = users[0]
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw new HttpError(401, 'Nesprávne používateľské meno alebo heslo.')
  const token = jwt.sign({ id: user.id }, secret, { expiresIn: '2h', algorithm: 'HS256' })
  res.json({ token, username: user.username })
}

export const authenticate: RequestHandler = async (req, res, next) => {
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
  const unauthorized = new HttpError(401, 'Platnosť prihlásenia vypršala. Prihláste sa znova.')

  if (!token) throw unauthorized
  let payload
  try {
    payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
  } catch {
    throw unauthorized
  }

  if (typeof payload === 'string' || !Number.isInteger(payload.id)) throw unauthorized
  const [users] = await db.execute<RowDataPacket[]>('SELECT id,username FROM users WHERE id=?', [
    payload.id,
  ])
  
  if (!users[0]) throw unauthorized
  res.locals.user = users[0]
  next()
}
