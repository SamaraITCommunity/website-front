import type { Metadata } from 'next'
import { VerifyEmailView } from '../../components/auth/verify-email-view'

export const metadata: Metadata = {
  title: 'Подтверждение почты · SITC',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { token } = await searchParams
  return <VerifyEmailView token={typeof token === 'string' ? token : null} />
}
