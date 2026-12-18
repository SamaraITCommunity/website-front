import type { Metadata } from 'next'
import { EventsView } from '../../components/events/events-view'

export const metadata: Metadata = { title: 'События · SITC' }

export default async function EventsPage({ searchParams }: PageProps<'/events'>) {
  return <EventsView params={await searchParams} />
}
