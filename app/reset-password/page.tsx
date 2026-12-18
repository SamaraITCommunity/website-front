import type { Metadata } from 'next'
import { loginReturnPath } from '../../lib/return-path'
import { ResetPasswordForm } from '../../components/auth/reset-password-form'

export const metadata: Metadata = { title: 'Установить новый пароль · SITC' }

export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const params = await searchParams
  return <ResetPasswordForm token={typeof params.token === 'string' ? params.token : null} returnTo={loginReturnPath(params.returnTo)} />
}
