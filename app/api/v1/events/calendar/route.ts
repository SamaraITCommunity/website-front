import { archivedEvents, readEventFilters, upcomingEvents } from '../../../../../lib/events'
import { eventsInMonth, isMonth } from '../../../../../lib/calendar'

export function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const month = query.get('month')
  if (!isMonth(month)) {
    return Response.json({ code: 'VALIDATION_ERROR', message: 'Укажите месяц в формате YYYY-MM.' }, { status: 422 })
  }

  const filters = readEventFilters(name => query.get(name))
  const items = eventsInMonth([...archivedEvents, ...upcomingEvents], month).filter(event =>
    (!filters.type || event.type.id === filters.type)
    && (!filters.format || event.format === filters.format)
    && (!filters.organizer || event.organizer === filters.organizer),
  )
  return Response.json({ month, timezone: 'Europe/Samara', items })
}
