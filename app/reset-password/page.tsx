import type { Metadata } from 'next'
import { loginReturnPath } from '../../lib/login-return'
import { ResetPasswordForm } from './reset-password-form'

export const metadata: Metadata = { title: 'Установить новый пароль · SITC', referrer: 'no-referrer', robots: { index: false, follow: false } }

export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const params = await searchParams
  return <ResetPasswordForm returnTo={loginReturnPath(params.returnTo)} />
}
