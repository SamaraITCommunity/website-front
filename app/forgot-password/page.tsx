import type { Metadata } from 'next'
import { loginReturnPath } from '../../lib/login-return'
import { ForgotPasswordForm } from './forgot-password-form'

export const metadata: Metadata = { title: 'Восстановить пароль · SITC' }

export default async function ForgotPasswordPage({ searchParams }: PageProps<'/forgot-password'>) {
  const params = await searchParams
  return <ForgotPasswordForm returnTo={loginReturnPath(params.returnTo)} />
}
