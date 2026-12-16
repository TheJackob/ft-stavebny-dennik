import 'dotenv/config'
import mysql from 'mysql2/promise'
import { resolve } from 'node:path'
import { z } from 'zod'

const env = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().positive(),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string().min(1),
    CORS_ORIGINS: z.string().min(1),
    JWT_SECRET: z.string().trim().min(32),
    UPLOAD_DIR: z.string().min(1),
  })
  .parse(process.env)

export const port = env.PORT
export const origins = env.CORS_ORIGINS.split(',').map((origin) => origin.trim())
export const secret = env.JWT_SECRET
export const uploadDir = resolve(env.UPLOAD_DIR)

export const db = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  charset: 'utf8mb4',
  dateStrings: true,
  decimalNumbers: true,
})
