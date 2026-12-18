import type { Metadata } from 'next'
import { readEventFilters } from '../../lib/events'
import { fetchCalendarMonth, fetchEventCollection, fetchEventFilterOptions } from '../../lib/events-api'
import { isMonth, samaraDate } from '../../lib/calendar'
import { CalendarMark } from './calendar-mark'
import { EventsTabs } from './events-tabs'
import styles from './events.module.css'
import { PageHero } from '../page-hero'

export const metadata: Metadata = { title: 'События · SITC' }

export default async function EventsPage({ searchParams }: PageProps<'/events'>) {
  const params = await searchParams
  const today = samaraDate(new Date().toISOString())
  const month = isMonth(params.month) ? params.month : today.slice(0, 7)
  const showArchive = params.period === 'past'
  const view = params.view === 'calendar' ? 'calendar' : showArchive || params.view === 'list' ? 'list' : 'calendar'
  const [filterOptions, data] = await Promise.all([
    fetchEventFilterOptions(),
    view === 'calendar'
      ? fetchCalendarMonth(month).then(({ items }) => ({ calendar: items, upcoming: [], archived: [] }))
      : Promise.all([fetchEventCollection('upcoming'), fetchEventCollection('past')])
          .then(([upcoming, archived]) => ({ calendar: [], upcoming, archived })),
  ])

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><CalendarMark />События</h1>
        <p>Митапы, конференции и встречи технологических команд Самары.</p>
      </PageHero>
      <EventsTabs {...data} today={today} month={month} view={view}
        showArchive={showArchive} filterOptions={filterOptions} initialFilters={readEventFilters(name => params[name], filterOptions)} />
    </main>
  )
}
