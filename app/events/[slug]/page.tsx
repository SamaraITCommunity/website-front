import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchEvent } from '../../../lib/events-api'
import { EventDetails } from './event-details'

export async function generateMetadata({ params }: PageProps<'/events/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const event = await fetchEvent(slug)
  return event ? { title: `${event.title} · SITC`, description: event.summary } : {}
}

export default async function EventPage({ params }: PageProps<'/events/[slug]'>) {
  const { slug } = await params
  const event = await fetchEvent(slug)
  if (!event) notFound()
  return <EventDetails event={event} />
}
