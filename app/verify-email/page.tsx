import type { Metadata } from 'next'
import { pendingRegistration } from '../../lib/registration-mock'
import { VerifyEmailView } from '../../components/auth/verify-email-view'

export const metadata: Metadata = {
  title: 'Подтверждение почты · SITC',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { token } = await searchParams
  const pending = await pendingRegistration()
  return <VerifyEmailView token={typeof token === 'string' ? token : null} email={pending?.email ?? null} />
}
