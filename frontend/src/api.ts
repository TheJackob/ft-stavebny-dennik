const apiUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api').replace(/\/$/, '')

async function request(path: string, method = 'GET', body?: FormData | object){
    const headers = new Headers()

    const token = sessionStorage.getItem('token')
    if(token) headers.set('Authorization', 'Bearer ' + token)
    if(body && !(body instanceof FormData)) headers.set('Content-Type', 'application/json')
    
    let response
    try{
        response = await fetch(apiUrl + path, {
            method,
            headers,
            body: body instanceof FormData ? body : JSON.stringify(body)
        })
    }catch {
        throw new Error('Server nie je dostupný.')
    }

    if(!response.ok){
        if(
            response.status === 401 &&
            path !== '/auth/login' &&
            token === sessionStorage.getItem('token')
        ) {
            window.dispatchEvent(new Event('session-expired'))
        }
        const error = await response.json().catch(() => null)
        throw new Error(error?.message || 'Požiadavka zlyhala.')
    }
    return response
}

export async function api(path: string, method = 'GET', body?: FormData | object) {
  const response = await request(path, method, body)
  if (response.status !== 204) return response.json()
}

export async function photo(name: string) {
  const response = await request('/images/' + encodeURIComponent(name))
  return response.blob()
}

export function withImages(data: object, files: File[]) {
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  for (const file of files) body.append('images', file)
  return body
}
