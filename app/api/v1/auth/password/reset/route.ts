import { passwordError } from '../../../../../../lib/auth-validation'
import { demoResetToken, expiredDemoResetToken } from '../../../../../../lib/password-reset-mock'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  let payload: { token?: unknown; newPassword?: unknown } | null
  try {
    payload = await request.json()
  } catch {
    return Response.json({ code: 'BAD_REQUEST', message: 'Некорректный формат запроса.' }, { status: 400, headers })
  }

  if (payload?.token === expiredDemoResetToken) {
    return Response.json({ code: 'TOKEN_EXPIRED_OR_USED', message: 'Срок действия ссылки истёк или она уже использована.' }, { status: 409, headers })
  }
  if (payload?.token !== demoResetToken) {
    return Response.json({ code: 'TOKEN_INVALID', message: 'Ссылка для смены пароля недействительна.' }, { status: 422, headers })
  }

  const error = passwordError(typeof payload.newPassword === 'string' ? payload.newPassword : '', 'reset')
  if (error) {
    return Response.json({ code: 'VALIDATION_ERROR', message: error, fields: { newPassword: [error] } }, { status: 422, headers })
  }

  // This route only demonstrates the API response. It does not update accounts.
  return new Response(null, { status: 204, headers })
}
