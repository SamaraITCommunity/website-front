import type { EventCard } from './events'

const timezone = 'Europe/Samara'
const dateKey = new Intl.DateTimeFormat('sv-SE', {
  timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
})

export function samaraDate(value: string) {
  return dateKey.format(new Date(value))
}

export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value)
}

export function shiftMonth(month: string, delta: number) {
  const [year, value] = month.split('-').map(Number)
  const date = new Date(Date.UTC(year, value - 1 + delta, 1))
  const result = date.toISOString().slice(0, 7)
  return isMonth(result) ? result : month
}

export function monthGrid(month: string) {
  const [year, value] = month.split('-').map(Number)
  const first = new Date(Date.UTC(year, value - 1, 1))
  const leading = (first.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, value, 0)).getUTCDate()
  return Array.from({ length: Math.ceil((leading + days) / 7) * 7 }, (_, index) => {
    const day = index - leading + 1
    return day >= 1 && day <= days ? `${month}-${String(day).padStart(2, '0')}` : null
  })
}

export function eventsOnDay(events: readonly EventCard[], day: string) {
  return events.filter(event => event.startsAt && samaraDate(event.startsAt) <= day
    && samaraDate(event.endsAt ?? event.startsAt) >= day)
}

export function eventsInMonth(events: readonly EventCard[], month: string) {
  return events.filter(event => event.startsAt && samaraDate(event.startsAt).slice(0, 7) <= month
    && samaraDate(event.endsAt ?? event.startsAt).slice(0, 7) >= month)
}
