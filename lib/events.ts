import type { components } from './api-schema'

export type EventCard = components['schemas']['EventCard']

export function readEventFilters(get: (name: string) => unknown) {
  const type = get('type')
  const format = get('format')
  const organizer = get('organizer')
  return {
    type: typeof type === 'string' ? type : '',
    format: format === 'online' || format === 'offline' ? format : '',
    organizer: organizer === 'sitc' || organizer === 'partner' ? organizer : '',
  }
}
