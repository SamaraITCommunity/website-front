import { NextResponse } from 'next/server'
import { emailError } from '../../../../../../lib/auth-validation'
import { attachRegistration, pendingRegistration, refreshRegistration } from '../../../../../../lib/registration-mock'

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const email = typeof payload?.email === 'string' ? payload.email.trim() : ''
  const error = emailError(email)
  const headers = { 'Cache-Control': 'no-store' }
  if (error) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', message: error, fields: { email: [error] } }, { status: 422, headers })
  }

  const response = NextResponse.json({ accepted: true }, { status: 202, headers })
  const pending = await pendingRegistration()
  return pending && pending.email.toLowerCase() === email.toLowerCase()
    ? attachRegistration(response, refreshRegistration(pending), request)
    : response
}
