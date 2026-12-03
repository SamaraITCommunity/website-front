import { emailError, passwordError } from '../../../../../lib/auth-validation'
import type { components } from '../../../../../lib/api-schema'
import { demoEmail, demoPassword, demoUser, loginReturnPath } from '../../../../../lib/login-mock'

function reply(body: components['schemas']['AuthResult'] | components['schemas']['ApiError'], status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  let payload: Partial<components['schemas']['LoginInput']> | null
  try {
    payload = await request.json()
  } catch {
    return reply({ code: 'BAD_REQUEST', message: 'Некорректный формат запроса.' }, 400)
  }

  const email = typeof payload?.email === 'string' ? payload.email : ''
  const password = typeof payload?.password === 'string' ? payload.password : ''
  const invalidEmail = emailError(email)
  const invalidPassword = passwordError(password, 'login')
  if (invalidEmail || invalidPassword) {
    return reply({
      code: 'VALIDATION_ERROR', message: 'Проверьте поля формы.',
      fields: { ...(invalidEmail ? { email: [invalidEmail] } : {}), ...(invalidPassword ? { password: [invalidPassword] } : {}) },
    }, 422)
  }

  if (email.trim().toLowerCase() !== demoEmail || password !== demoPassword) {
    return reply({ code: 'INVALID_CREDENTIALS', message: 'Неверный email или пароль. Попробуйте ещё раз или восстановите пароль.' }, 401)
  }

  return reply({ user: demoUser, returnTo: loginReturnPath(payload?.returnTo) }, 200)
}
