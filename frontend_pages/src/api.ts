export { localApi as api, localPhoto as photo } from './localApi'

export function withImages(data: object, files: File[]) {
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  for (const file of files) body.append('images', file)
  return body
}
