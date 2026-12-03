import { NextResponse } from 'next/server'
import { demoEmail, loginReturnPath } from '../../../../../lib/login-mock'
import { attachRegistration, newRegistration } from '../../../../../lib/registration-mock'
import type { components } from '../../../../../lib/api-schema'
import { emailError, passwordError } from '../../../../../lib/auth-validation'

function reply(body: components['schemas']['VerifyEmailStep'] | components['schemas']['ApiError'], status: number) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  let payload: Partial<components['schemas']['Credentials']> | null
  try {
    payload = await request.json()
  } catch {
    return reply({ code: 'BAD_REQUEST', message: 'Некорректный формат запроса.' }, 400)
  }

  const address = typeof payload?.email === 'string' ? payload.email.trim() : ''
  const email = emailError(address)
  const password = passwordError(typeof payload?.password === 'string' ? payload.password : '', 'register')
  if (email || password) {
    return reply({
      code: 'VALIDATION_ERROR', message: 'Проверьте поля формы.',
      fields: { ...(email ? { email: [email] } : {}), ...(password ? { password: [password] } : {}) },
    }, 422)
  }

  const pending = address.toLowerCase() === demoEmail ? null : newRegistration(address, loginReturnPath(payload?.returnTo))
  return attachRegistration(reply({ nextStep: 'verify_email' }, 202), pending, request)
}
