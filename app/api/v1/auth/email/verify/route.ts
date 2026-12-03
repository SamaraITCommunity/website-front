import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import type { components } from '../../../../../../lib/api-schema'
import { loginReturnPath } from '../../../../../../lib/login-mock'
import { attachRegistration, pendingRegistration } from '../../../../../../lib/registration-mock'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const payload = await request.json().catch(() => null)
  const token = payload?.token
  if (typeof token !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(token)) {
    return NextResponse.json({ code: 'TOKEN_INVALID', message: 'Ссылка для подтверждения почты недействительна.' }, { status: 422, headers })
  }

  const pending = await pendingRegistration()
  if (!pending || token !== pending.token || pending.expiresAt <= Date.now()) {
    return NextResponse.json({ code: 'TOKEN_EXPIRED_OR_USED', message: 'Срок действия ссылки истёк или она уже использована.' }, { status: 409, headers })
  }

  const result: components['schemas']['AuthResult'] = {
    user: {
      id: `demo-visitor-${randomUUID()}`,
      email: pending.email,
      emailVerified: true,
      profile: { fullName: null, city: null, profession: null, bio: null, company: null, programmingLanguages: [], links: [], avatar: null },
    },
    returnTo: loginReturnPath(pending.returnTo),
  }
  return attachRegistration(NextResponse.json(result, { headers }), null, request)
}
