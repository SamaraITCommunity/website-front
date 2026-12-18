import type { Metadata } from 'next'
import { MyApplications } from '../../../components/profile/my-applications'

export const metadata: Metadata = { title: 'Мои заявки · SITC', robots: { index: false, follow: false } }

export default async function ApplicationsPage({ searchParams }: PageProps<'/profile/applications'>) {
  const { type } = await searchParams
  return <MyApplications key={type === 'speaker' ? 'speaker' : 'volunteer'} initialKind={type === 'speaker' ? 'speaker' : 'volunteer'} />
}
