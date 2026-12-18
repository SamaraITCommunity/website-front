import type { Metadata } from 'next'
import { pendingRegistration } from '../../lib/registration-mock'
import { loginReturnPath } from '../../lib/login-mock'
import { RegistrationFlow } from '../../components/auth/registration-flow'

export const metadata: Metadata = { title: 'Создать аккаунт · SITC' }

export default async function RegistrationPage({ searchParams }: PageProps<'/register'>) {
  const [params, pending] = await Promise.all([searchParams, pendingRegistration()])
  return <RegistrationFlow returnTo={loginReturnPath(params.returnTo) ?? loginReturnPath(pending?.returnTo)} pendingEmail={pending?.email ?? ''} />
}
