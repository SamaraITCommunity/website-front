import type { NextRequest } from 'next/server'
import { websiteApiUrl } from '../../../../lib/website-api'

const routes: Record<string, string> = {
  '/api/v1/auth/csrf': 'GET',
  '/api/v1/auth/login': 'POST',
  '/api/v1/auth/logout': 'POST',
  '/api/v1/auth/password/forgot': 'POST',
  '/api/v1/auth/password/reset': 'POST',
  '/api/v1/auth/register': 'POST',
  '/api/v1/auth/email/verify': 'POST',
  '/api/v1/auth/email/resend': 'POST',
  '/api/v1/auth/email/correction': 'POST',
  '/api/v1/me/access': 'GET',
  '/api/v1/me/applications': 'GET',
  '/api/v1/speaker/applications': 'POST',
  '/api/v1/me/profile': 'PATCH',
  '/api/v1/me/avatar': 'POST',
  '/api/v1/me/email-change': 'POST',
  '/api/v1/me/email-change/confirm': 'POST',
  '/api/v1/me/password/change-request': 'POST',
}

async function avatarUploadBody(request: NextRequest): Promise<ArrayBuffer | null> {
  const maxBytes = 6 * 1024 * 1024
  if (Number(request.headers.get('Content-Length')) > maxBytes) return null
  const reader = request.body?.getReader()
  if (!reader) return new ArrayBuffer(0)
  const chunks: Uint8Array[] = []
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    length += value.byteLength
    if (length > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const output = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    output.set(chunk, offset)
    offset += chunk.byteLength
  }
  return output.buffer
}

async function forward(request: NextRequest) {
  const path = request.nextUrl.pathname
  const publicEvent = /^\/api\/v1\/events(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(path)
  const publicTask = /^\/api\/v1\/volunteer\/tasks(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(path)
  const publicQuery = publicEvent || publicTask || path === '/api/v1/catalogs'
  const publicContent = publicQuery || path === '/api/v1/home' || path === '/api/v1/about' || path === '/api/v1/speaker/application-targets'
  const applicationMutation = /^\/api\/v1\/(?:volunteer\/tasks\/[a-z0-9]+(?:-[a-z0-9]+)*\/applications|me\/applications\/(?:volunteer|speaker)-[1-9][0-9]*\/withdraw)$/.test(path)
  const avatarImage = /^\/api\/v1\/me\/avatar\/[a-f0-9]{32}$/.test(path)
  const allowed = path === '/api/v1/me'
    ? 'GET, DELETE'
    : routes[path] ?? (publicContent || avatarImage ? 'GET' : applicationMutation ? 'POST' : undefined)
  const headers = { 'Cache-Control': 'no-store' }
  if (!allowed) {
    return Response.json({ code: 'NOT_FOUND', message: 'Маршрут не найден.' }, { status: 404, headers })
  }
  if (!allowed.split(', ').includes(request.method)) {
    return Response.json({ code: 'METHOD_NOT_ALLOWED', message: 'Метод недоступен.' }, { status: 405, headers: { ...headers, Allow: allowed } })
  }

  const outgoing = new Headers({ Accept: 'application/json' })
  for (const name of ['Content-Type', 'X-CSRF-Token']) {
    const value = request.headers.get(name)
    if (value) outgoing.set(name, value)
  }
  const session = publicContent ? undefined : request.cookies.get('sitc_session')
  if (session) outgoing.set('Cookie', `sitc_session=${encodeURIComponent(session.value)}`)

  try {
    const url = websiteApiUrl(path)
    if (publicQuery || avatarImage || path === '/api/v1/me/applications') url.search = request.nextUrl.search
    let body: BodyInit | undefined
    if (path === '/api/v1/me/avatar') {
      const upload = await avatarUploadBody(request)
      if (upload === null) {
        return Response.json({ code: 'FILE_TOO_LARGE', message: 'Размер файла не должен превышать 5 МБ.' }, { status: 413, headers })
      }
      body = upload
    } else if (request.method !== 'GET') {
      body = await request.text()
    }
    const upstream = await fetch(url, {
      method: request.method,
      headers: outgoing,
      body,
      cache: 'no-store',
      redirect: 'error',
    })
    const responseHeaders = new Headers(headers)
    const type = upstream.headers.get('Content-Type')
    if (type) responseHeaders.set('Content-Type', type)
    const retry = upstream.headers.get('Retry-After')
    if (retry) responseHeaders.set('Retry-After', retry)
    if (avatarImage) {
      responseHeaders.set('Cache-Control', 'private, no-store')
      responseHeaders.set('X-Content-Type-Options', 'nosniff')
      responseHeaders.set('Cross-Origin-Resource-Policy', 'same-origin')
    }

    for (const cookie of upstream.headers.getSetCookie()) {
      if (cookie.startsWith('sitc_session=')) {
        // Store the cookie for the frontend host used by the browser.
        responseHeaders.append('Set-Cookie', cookie.replace(/;\s*Domain=[^;]*/i, ''))
      }
    }

    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
  } catch {
    return Response.json(
      { code: 'BACKEND_UNAVAILABLE', message: publicContent ? 'Данные временно недоступны.' : 'Сервис аккаунтов временно недоступен.' },
      { status: 502, headers },
    )
  }
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE }
