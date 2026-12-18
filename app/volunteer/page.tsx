import type { Metadata } from 'next'
import { VolunteerView } from '../../components/volunteer/volunteer-view'

export const metadata: Metadata = { title: 'Волонтёрам · SITC' }

export default function VolunteerPage() {
  return <VolunteerView />
}
