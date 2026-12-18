'use client'

import { useId, useState, useTransition } from 'react'
import type { KeyboardEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { EventCard, EventFilterOptions, EventFiltersValue } from '../../lib/events'
import { CalendarView } from './calendar-view'
import { EventFilters, matchesEventFilters } from './event-controls'
import { EventsList } from './events-list'
import styles from './events.module.css'

const tabs = [
  { id: 'calendar', label: 'Календарь' },
  { id: 'list', label: 'Список' },
] as const

type View = typeof tabs[number]['id']

export function EventsTabs({ archived, upcoming, calendar, today, month, view, filterOptions, initialFilters, showArchive }: {
  archived: readonly EventCard[]
  upcoming: readonly EventCard[]
  calendar: readonly EventCard[]
  today: string
  month: string
  view: View
  filterOptions: EventFilterOptions
  initialFilters: EventFiltersValue
  showArchive: boolean
}) {
  const id = useId()
  const router = useRouter()
  const search = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [filters, setFilters] = useState(initialFilters)

  function navigate(nextView: View, nextMonth = month) {
    if (pending || (view === nextView && month === nextMonth)) return

    const params = new URLSearchParams(search.toString())
    params.set('view', nextView)
    params.set('month', nextMonth)
    for (const [name, value] of Object.entries(filters)) {
      if (value) params.set(name, value)
      else params.delete(name)
    }

    startTransition(() => router.replace(`/events?${params}`, { scroll: false }))
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, current: View) {
    let next: View
    switch (event.key) {
      case 'Home': next = 'calendar'; break
      case 'End': next = 'list'; break
      case 'ArrowLeft':
      case 'ArrowRight': next = current === 'calendar' ? 'list' : 'calendar'; break
      default: return
    }
    event.preventDefault()
    if (pending) return
    navigate(next)
    document.getElementById(`${id}-${next}-tab`)?.focus()
  }

  return (
    <>
      <div className={styles.views} role="tablist" aria-label="Вид событий">
        {tabs.map(({ id: tab, label }) => (
          <button key={tab} type="button" className={`${styles.control} ${view === tab ? styles.selected : ''}`}
            role="tab" id={`${id}-${tab}-tab`} aria-selected={view === tab} aria-controls={`${id}-${tab}-panel`}
            tabIndex={view === tab ? 0 : -1} onClick={() => navigate(tab)} onKeyDown={event => navigateTabs(event, tab)}>
            {label}
          </button>
        ))}
      </div>
      <EventFilters options={filterOptions} values={filters} onChange={setFilters} />
      <div className={styles.tabPanel} hidden={view !== 'calendar'} role="tabpanel" aria-busy={pending}
        id={`${id}-calendar-panel`} aria-labelledby={`${id}-calendar-tab`}>
        <CalendarView events={calendar.filter(event => matchesEventFilters(event, filters))}
          month={month} today={today} onMonthChange={next => navigate('calendar', next)} pending={pending} />
      </div>
      <div className={styles.tabPanel} hidden={view !== 'list'} role="tabpanel" aria-busy={pending}
        id={`${id}-list-panel`} aria-labelledby={`${id}-list-tab`}>
        <EventsList upcoming={upcoming.filter(event => matchesEventFilters(event, filters))}
          archived={archived.filter(event => matchesEventFilters(event, filters))} initiallyExpanded={showArchive} />
      </div>
    </>
  )
}
