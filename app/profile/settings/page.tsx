import type { Metadata } from 'next'
import { SettingsView } from '../../../components/profile/settings-view'

export const metadata: Metadata = { title: 'Настройки аккаунта · SITC', referrer: 'no-referrer', robots: { index: false, follow: false } }

export default function SettingsPage() {
  return <SettingsView />
}
