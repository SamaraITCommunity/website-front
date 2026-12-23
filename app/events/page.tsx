import type { Metadata } from 'next'
import { EventsView } from '../../components/events/events-view'

export const metadata: Metadata = { title: 'События · SITC' }

export default function EventsPage() {
  return <EventsView />
}
