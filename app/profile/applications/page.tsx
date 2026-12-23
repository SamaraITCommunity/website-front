import type { Metadata } from 'next'
import { MyApplications } from '../../../components/profile/my-applications'

export const metadata: Metadata = { title: 'Мои заявки · SITC', robots: { index: false, follow: false } }

export default function ApplicationsPage() {
  return <MyApplications />
}
