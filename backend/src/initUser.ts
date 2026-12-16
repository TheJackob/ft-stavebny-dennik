import { db } from './config.js'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import type { RowDataPacket } from 'mysql2'

try {
  const username = z.string().trim().min(1).max(60).parse(process.env.INITIAL_USERNAME)
  const password = z
    .string()
    .min(12)
    .refine((value) => Buffer.byteLength(value) <= 72)
    .parse(process.env.INITIAL_PASSWORD)
  const [users] = await db.query<RowDataPacket[]>('SELECT id FROM users LIMIT 1')

  if (users.length) throw new Error('Účet už existuje.')

  const hash = await bcrypt.hash(password, 12)

  await db.execute('INSERT INTO users (id, username, password_hash) VALUES (1, ?, ?)', [
    username,
    hash,
  ])
  
  console.log('Účet bol vytvorený.')
} finally {
  await db.end()
}
