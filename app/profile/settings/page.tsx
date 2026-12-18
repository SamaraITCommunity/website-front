import type { Metadata } from 'next'
import { SettingsView } from '../../../components/profile/settings-view'

export const metadata: Metadata = { title: 'Настройки аккаунта · SITC', referrer: 'no-referrer', robots: { index: false, follow: false } }

export default async function SettingsPage({ searchParams }: PageProps<'/profile/settings'>) {
  const { token } = await searchParams
  return <SettingsView token={typeof token === 'string' ? token : undefined} />
}
