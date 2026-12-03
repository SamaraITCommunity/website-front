import type { Metadata } from 'next'
import { archivedEvents, readEventFilters, upcomingEvents } from '../../lib/events'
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
  const initialFilters = readEventFilters(name => params[name])

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><CalendarMark />События</h1>
        <p>Митапы, конференции и встречи технологических команд Самары.</p>
      </PageHero>
      <EventsTabs upcoming={upcomingEvents} archived={archivedEvents} today={today} initialMonth={month} showArchive={params.period === 'past'} initialFilters={initialFilters} />
    </main>
  )
}
