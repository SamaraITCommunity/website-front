import { cache } from 'react'
import type { components } from './api-schema'
import type { EventFilterOptions } from './events'
import { websiteApiUrl } from './website-api'

type EventCard = components['schemas']['EventCard']
type EventList = components['schemas']['EventList']
type Calendar = components['schemas']['Calendar']
type EventDetail = components['schemas']['EventDetail']
type Period = 'upcoming' | 'past'
type Organizer = EventCard['organizer']

function request(url: URL) {
  return fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
}

export async function fetchEventFilterOptions(): Promise<EventFilterOptions> {
  const url = websiteApiUrl('/api/v1/catalogs')
  url.searchParams.set('include', 'eventTypes,eventFormats,organizers')
  const response = await request(url)
  if (!response.ok) throw new Error(`Catalogs API returned ${response.status}`)

  const { eventTypes, eventFormats, organizers }: components['schemas']['Catalogs'] = await response.json()
  return { type: eventTypes ?? [], format: eventFormats ?? [], organizer: organizers ?? [] }
}

export async function fetchEvents(period: Period, options: {
  organizer?: Organizer
  limit?: number
  cursor?: string
} = {}): Promise<EventList> {
  const url = websiteApiUrl('/api/v1/events')
  url.searchParams.set('period', period)
  if (options.organizer) url.searchParams.set('organizer', options.organizer)
  if (options.limit !== undefined) url.searchParams.set('limit', String(options.limit))
  if (options.cursor) url.searchParams.set('cursor', options.cursor)

  const response = await request(url)
  if (!response.ok) throw new Error(`Events API returned ${response.status}`)
  return response.json()
}

export async function fetchEventCollection(period: Period, organizer?: Organizer) {
  const entries = new Map<string, EventCard>()
  const usedCursors = new Set<string>()
  let cursor: string | null = null
  do {
    const page = await fetchEvents(period, { organizer, limit: 100, cursor: cursor ?? undefined })
    for (const event of page.items) entries.set(event.id, event)
    cursor = page.nextCursor
    if (cursor) {
      if (usedCursors.has(cursor)) throw new Error('Events API repeated a cursor')
      usedCursors.add(cursor)
    }
  } while (cursor)

  return [...entries.values()]
}

export async function fetchCalendarMonth(month: string): Promise<Calendar> {
  const url = websiteApiUrl('/api/v1/events/calendar')
  url.searchParams.set('month', month)
  const response = await request(url)
  if (!response.ok) throw new Error(`Calendar API returned ${response.status}`)
  return response.json()
}

export const fetchEvent = cache(async (slug: string): Promise<EventDetail | null> => {
  const response = await request(websiteApiUrl(`/api/v1/events/${encodeURIComponent(slug)}`))
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Event API returned ${response.status}`)
  return response.json()
})
