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

const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})

export function eventsOnDay(events: readonly EventCard[], day: string) {
  return events.filter(event => {
    if (!event.startsAt) return false
    const start = samaraDate(event.startsAt)
    if (!event.endsAt) return start === day
    const end = samaraDate(event.endsAt)
    if (start > day || end < day) return false
    if (end > day) return true

    // A scheduled interval ending at midnight does not occupy the new day.
    return clock.format(new Date(event.endsAt)) !== '00:00:00'
      || /\.\d*[1-9]\d*(?:Z|[+-]\d{2}:\d{2})$/i.test(event.endsAt)
  })
}
