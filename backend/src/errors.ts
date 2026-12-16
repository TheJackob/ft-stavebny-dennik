import type { ErrorRequestHandler } from 'express'
import { MulterError } from 'multer'
import { ZodError } from 'zod'

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message })
  if (error instanceof ZodError)
    return res
      .status(400)
      .json({ message: 'Skontrolujte povinné polia, dátumy a hodnoty formulára.' })
  if (error instanceof MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Obrázok môže mať najviac 5 MB.'
        : 'Priveľa súborov alebo neplatné údaje formulára.'
    return res.status(400).json({ message })
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large')
    return res.status(error.status).json({ message: 'Neplatné údaje požiadavky.' })
  console.error(req.method, req.path, error.code ?? error.name)
  res.status(500).json({ message: 'Nastala chyba servera. Skúste to znova.' })
}
