import type { Metadata } from 'next'
import { RegistrationFlow } from '../../components/auth/registration-flow'

export const metadata: Metadata = { title: 'Создать аккаунт · SITC' }

export default function RegistrationPage() {
  return <RegistrationFlow />
}
