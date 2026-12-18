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

export type EventFiltersValue = { type: string; format: string; organizer: string }
export type EventFilterOptions = Record<keyof EventFiltersValue, readonly components['schemas']['Option'][]>

export function readEventFilters(get: (name: string) => unknown, options: EventFilterOptions): EventFiltersValue {
  function selected(name: keyof EventFiltersValue) {
    const value = get(name)
    return typeof value === 'string' && options[name].some(({ id }) => id === value) ? value : ''
  }

  return { type: selected('type'), format: selected('format'), organizer: selected('organizer') }
}
