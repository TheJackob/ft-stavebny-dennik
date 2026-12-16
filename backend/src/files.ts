import { randomUUID } from 'node:crypto'
import { unlink } from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import sharp from 'sharp'
import type { PoolConnection } from 'mysql2/promise'
import { db, uploadDir } from './config.js'
import { HttpError } from './errors.js'

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8, fields: 1, fieldSize: 100000 },
})

export async function saveImages(files: Express.Multer.File[], added: string[]) {
  for (const file of files) {
    const invalid = new HttpError(
      400,
      'Použite platný obrázok JPEG, PNG alebo WebP do 25 megapixelov.',
    )

    if (!file.size) throw invalid
    const image = sharp(file.buffer, { limitInputPixels: 25000000, failOn: 'warning' })
    const metadata = await image.metadata().catch(() => {
      throw invalid
    })

    if (
      !['jpeg', 'png', 'webp'].includes(metadata.format) ||
      file.mimetype !== 'image/' + metadata.format
    )throw invalid

    const name = randomUUID() + '.webp'
    added.push(name)
    await image
      .rotate()
      .resize({ width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(path.join(uploadDir, name))
      .catch(() => {
        throw invalid
      })
  }
}

async function removeFiles(names: string[]) {
  for (const name of names) {
    if (!/^[a-f0-9-]{36}\.webp$/.test(name)) continue
    try {
      await unlink(path.join(uploadDir, name))
    } catch (error) {
      console.error('File cleanup failed', name, error)
    }
  }
}

export async function transaction(
  change: (connection: PoolConnection, added: string[], removed: string[]) => Promise<void>,
) {
  const connection = await db.getConnection()
  const added: string[] = []
  const removed: string[] = []
  try {
    await connection.beginTransaction()
    await change(connection, added, removed)
    await connection.commit()
  } catch (error) {
    try {
      await connection.rollback()
    } finally {
      await removeFiles(added)
    }
    throw error
  } finally {
    connection.release()
  }
  await removeFiles(removed)
}
