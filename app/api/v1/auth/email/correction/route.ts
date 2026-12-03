import { NextResponse } from 'next/server'
import { emailError } from '../../../../../../lib/auth-validation'
import { demoEmail } from '../../../../../../lib/login-mock'
import { attachRegistration, pendingRegistration, refreshRegistration } from '../../../../../../lib/registration-mock'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const pending = await pendingRegistration()
  if (!pending) {
    return NextResponse.json({ code: 'REGISTRATION_CONTEXT_EXPIRED', message: 'Срок регистрации истёк. Заполните форму заново.' }, { status: 401, headers })
  }
  const payload = await request.json().catch(() => null)
  const email = typeof payload?.newEmail === 'string' ? payload.newEmail.trim() : ''
  const error = emailError(email)
  if (error) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', message: error, fields: { newEmail: [error] } }, { status: 422, headers })
  }
  if (email.toLowerCase() === demoEmail) {
    return NextResponse.json({ code: 'EMAIL_UNAVAILABLE', message: 'Укажите другой адрес.' }, { status: 409, headers })
  }
  return attachRegistration(NextResponse.json({ nextStep: 'verify_email' }, { status: 202, headers }), refreshRegistration(pending, email), request)
}
