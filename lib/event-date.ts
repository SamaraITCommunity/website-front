import type { components } from './api-schema'

type EventCard = components['schemas']['EventCard']

const date = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'Europe/Samara' })
export const shortDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'Europe/Samara' })
const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Samara' })

export function formatDate(value: string | null, formatter = date) {
  return value ? formatter.format(new Date(value)).replace(/\sг\.$/, '').replace(/\.$/, '') : 'Дата уточняется'
}

export function formatTime(value: string) {
  return time.format(new Date(value))
}

export function eventTime(event: EventCard) {
  if (!event.startsAt) return null
  const start = formatTime(event.startsAt)
  return event.endsAt ? `${start}–${formatTime(event.endsAt)}` : start
}


export const archiveDate = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Samara',
})

export const eventYear = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric', timeZone: 'Europe/Samara',
})

export const eventMonth = new Intl.DateTimeFormat('ru-RU', {
  month: 'long', timeZone: 'Europe/Samara',
})
