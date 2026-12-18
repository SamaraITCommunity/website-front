import type { Metadata } from 'next'
import { loginReturnPath } from '../../lib/return-path'
import { ForgotPasswordForm } from '../../components/auth/forgot-password-form'

export const metadata: Metadata = { title: 'Восстановить пароль · SITC' }

export default async function ForgotPasswordPage({ searchParams }: PageProps<'/forgot-password'>) {
  const params = await searchParams
  return <ForgotPasswordForm returnTo={loginReturnPath(params.returnTo)} />
}
