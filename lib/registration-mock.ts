import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'

const cookieName = 'sitc-demo-registration'
const contextLifetime = 60 * 60
const tokenLifetime = 15 * 60 * 1000

export type PendingRegistration = {
  email: string
  returnTo: string | null
  token: string
  expiresAt: number
  contextEndsAt: number
}

export function newRegistration(email: string, returnTo: string | null): PendingRegistration {
  return refreshRegistration({
    email, returnTo, token: '', expiresAt: 0,
    contextEndsAt: Date.now() + contextLifetime * 1000,
  })
}

export function refreshRegistration(pending: PendingRegistration, email = pending.email): PendingRegistration {
  return { ...pending, email, token: randomUUID(), expiresAt: Math.min(Date.now() + tokenLifetime, pending.contextEndsAt) }
}

export async function pendingRegistration() {
  const value = (await cookies()).get(cookieName)?.value
  if (!value) return null
  try {
    const pending = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as PendingRegistration
    if (typeof pending.email !== 'string' || typeof pending.token !== 'string' || pending.contextEndsAt <= Date.now()) return null
    return pending
  } catch {
    return null
  }
}

export function attachRegistration(response: NextResponse, pending: PendingRegistration | null, request: Request) {
  response.cookies.set(cookieName, pending ? Buffer.from(JSON.stringify(pending)).toString('base64url') : '', {
    path: '/', httpOnly: true, sameSite: 'lax',
    secure: new URL(request.url).protocol === 'https:',
    maxAge: pending ? Math.max(0, Math.ceil((pending.contextEndsAt - Date.now()) / 1000)) : 0,
  })
  return response
}
