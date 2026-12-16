import { z } from 'zod'
import type { Request } from 'express'
import { HttpError } from './errors.js'

export const id = z.coerce.number().int().positive().max(2147483647)

const text = (limit: number) => z.string().trim().min(1).max(limit)

const employeeIds = z
  .array(z.number().int().positive().max(2147483647))
  .max(500)
  .refine((ids) => new Set(ids).size === ids.length)
const date = z.iso.date().refine((value) => value >= '1000-01-01')
const time = z.iso.time({ precision: -1 })

export const employeeSchema = z.object({
  firstName: text(80),
  lastName: text(80),
  position: text(100),
  isActive: z.boolean(),
})

export const projectSchema = z.object({
  name: text(120),
  location: text(160),
  description: text(10000),
  status: z.enum(['planned', 'active', 'paused', 'completed']),
  startDate: date,
  endDate: date.nullable(),
  employeeIds,
  removeCover: z.boolean().default(false),
})

export const entrySchema = z.object({
  date,
  weather: z.enum(['sunny', 'partlyCloudy', 'cloudy', 'overcast', 'rain', 'snow', 'storm', 'fog']),
  temperature: z
    .number()
    .min(-80)
    .max(60)
    .refine((t) => Number.isInteger(t * 10)),
  workStart: time,
  workEnd: time,
  description: text(10000),
  employeeIds: employeeIds.refine((ids) => ids.length > 0),
  removeImages: z.array(text(100)).max(8).default([]),
})

export function readData(req: Request): unknown {
  if (!req.is('multipart/form-data')) return req.body
  try {
    return JSON.parse(req.body.data)
  } catch {
    throw new HttpError(400, 'Neplatný obsah formulára.')
  }
}
