import type { Metadata } from 'next'
import { loginReturnPath } from '../../lib/return-path'
import { RegistrationFlow } from '../../components/auth/registration-flow'

export const metadata: Metadata = { title: 'Создать аккаунт · SITC' }

export default async function RegistrationPage({ searchParams }: PageProps<'/register'>) {
  const params = await searchParams
  return <RegistrationFlow returnTo={loginReturnPath(params.returnTo)} />
}
