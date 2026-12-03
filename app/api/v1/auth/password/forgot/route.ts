import { emailError } from '../../../../../../lib/auth-validation'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  let payload: { email?: unknown } | null
  try {
    payload = await request.json()
  } catch {
    return Response.json({ code: 'BAD_REQUEST', message: 'Некорректный формат запроса.' }, { status: 400, headers })
  }

  const error = emailError(typeof payload?.email === 'string' ? payload.email : '')
  if (error) {
    return Response.json({ code: 'VALIDATION_ERROR', message: error, fields: { email: [error] } }, { status: 422, headers })
  }
  return Response.json({ accepted: true }, { status: 202, headers })
}
