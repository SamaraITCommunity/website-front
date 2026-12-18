export async function accountRequest(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) {
  const csrf = await fetch('/api/v1/auth/csrf', { cache: 'no-store' })
  if (!csrf.ok) return csrf
  const { token } = await csrf.json() as { token: string }
  const headers = new Headers({ 'X-CSRF-Token': token })
  const multipart = body instanceof FormData
  if (body !== undefined && !multipart) headers.set('Content-Type', 'application/json')

  return fetch(path, {
    method,
    headers,
    body: multipart ? body : body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  })
}
