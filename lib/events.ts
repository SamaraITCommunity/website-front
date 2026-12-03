import type { components } from './api-schema'
import { homeMock } from './home'

export type EventCard = components['schemas']['EventCard']

const archivedMeetup: EventCard = {
  ...homeMock.heroEvent,
  id: 'engineering-practices',
  slug: 'engineering-practices',
  title: 'Разбор инженерных практик',
  summary: 'Встреча сообщества SITC об инженерных практиках.',
  startsAt: '2026-11-21T12:00:00+04:00',
  endsAt: null,
  period: 'past',
  cover: null,
  destination: { type: 'internal', path: '/events/engineering-practices' },
}

export const upcomingEvents: readonly EventCard[] = homeMock.upcomingEvents

export const conferenceArchive: EventCard = {
  ...archivedMeetup,
  id: 'sitconf-soft-skills-2024',
  slug: 'sitconf-soft-skills-2024',
  title: 'SITConf Soft Skills',
  summary: 'Конференция SITC · YellowRockets, Самара',
  type: { id: 'conference', label: 'Конференция' },
  startsAt: '2024-10-26T11:00:00+04:00',
  endsAt: '2024-10-26T18:00:00+04:00',
  cover: { url: '/design/sitconf-soft-skills.png', alt: '' },
  destination: { type: 'internal', path: '/events/sitconf-soft-skills-2024' },
}

export const archivedEvents: readonly EventCard[] = [
  archivedMeetup,
  {
    ...archivedMeetup,
    id: 'product-teams',
    slug: 'product-teams',
    title: 'Встреча продуктовых команд',
    summary: 'Партнёрская встреча продуктовых команд Самары.',
    organizer: 'partner',
    organizerName: null,
    startsAt: '2026-11-14T12:00:00+04:00',
    destination: { type: 'external', url: 'https://example.com/' },
  },
  conferenceArchive,
]

export const sitcEvents = [...upcomingEvents, ...archivedEvents].filter(event => event.organizer === 'sitc')

export function readEventFilters(get: (name: string) => unknown) {
  const type = get('type')
  const format = get('format')
  const organizer = get('organizer')
  return {
    type: typeof type === 'string' && [...upcomingEvents, ...archivedEvents].some(event => event.type.id === type) ? type : '',
    format: format === 'online' || format === 'offline' ? format : '',
    organizer: organizer === 'sitc' || organizer === 'partner' ? organizer : '',
  }
}
