export class ApiError extends Error {
  constructor (message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}
export async function api (path, method = 'GET', body) {
  const options = { method, credentials: 'include', headers: { Accept: 'application/json' } }
  if (method !== 'GET') {
    options.headers['X-MyAsso-Request'] = '1'
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body ?? {})
  }
  let response
  try { response = await fetch('/api' + path, options) } catch { throw new ApiError('Connexion au serveur impossible.', 0) }
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (response.status === 401 && !['/auth/login', '/auth/register', '/auth/me'].includes(path)) window.dispatchEvent(new Event('myasso:unauthenticated'))
  if (!response.ok) throw new ApiError(data?.message || 'Requête impossible.', response.status, data?.code)
  return data
}
export function query (path, values) {
  const params = new URLSearchParams(Object.entries(values).filter(([, value]) => value !== '' && value != null))
  return path + '?' + params.toString()
}
export async function getAll (path) {
  const items = []
  for (let page = 1; page <= 100; page++) {
    const data = await api(query(path, { limit: 100, page }))
    items.push(...data.items)
    if (items.length >= data.total || !data.items.length) return items
  }
  throw new Error('Résultat trop volumineux.')
}
