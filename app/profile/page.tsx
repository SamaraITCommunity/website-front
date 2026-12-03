import type { Metadata } from 'next'
import { ProfileView } from './profile-view'

export const metadata: Metadata = { title: 'Мой профиль · SITC', robots: { index: false, follow: false } }

export default function ProfilePage() {
  return <ProfileView />
}
