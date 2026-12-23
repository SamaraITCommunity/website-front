'use client'

import { useSearchParams } from 'next/navigation'

import { Suspense, type ReactNode } from 'react'
import { useContent } from '../../lib/use-content'
import { ServiceNotice } from '../layout/service-notice'
import { getEvents } from '../../lib/content'
import { readEventFilters } from '../../lib/events'
import { isMonth, samaraDate } from '../../lib/calendar'
import { CalendarMark } from '../ui/calendar-mark'
import { EventsTabs } from '../events/events-tabs'
import styles from '../events/events.module.css'
import { PageHero } from '../content/page-hero'


function Intro({ children }: { children?: ReactNode }) {
  return (
    <main className={styles.main}>
      <PageHero>
        <h1><CalendarMark />События</h1>
        <p>Митапы, конференции и встречи технологических команд Самары.</p>
      </PageHero>
      {children}
    </main>
  )
}

export function EventsView() {
  return <Suspense fallback={<Intro />}><FilteredEvents /></Suspense>
}

function FilteredEvents() {
  const query = useSearchParams()
  const params = Object.fromEntries(query)
  const { data, retry } = useContent(getEvents)
  if (data === undefined) return <Intro />
  if (!data) return <><ServiceNotice retry={retry} message="Не удалось загрузить события." /><Intro /></>
  const { archived, upcoming, message } = data
  const today = samaraDate(new Date().toISOString())
  const month = isMonth(params.month) ? params.month : today.slice(0, 7)
  const initialFilters = readEventFilters(name => params[name])

  return (
    <>
      <ServiceNotice retry={retry} message={message} />
      <Intro>
        {(!message || upcoming.items.length + archived.items.length > 0) && (
          <EventsTabs
            upcoming={upcoming.items}
            archived={archived.items}
            upcomingFailed={upcoming.incomplete}
            archiveFailed={archived.incomplete}
            today={today}
            initialMonth={month}
            showArchive={params.period === 'past'}
            initialFilters={initialFilters}
          />
        )}
      </Intro>
    </>
  )
}
