'use client'

import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { EventCard } from '../../lib/events'
import { CalendarView } from './calendar-view'
import { EventFilters, matchesEventFilters, type EventFiltersValue } from './event-controls'
import { EventsList } from './events-list'
import styles from './events.module.css'

const tabs = [
  { id: 'calendar', label: 'Календарь' },
  { id: 'list', label: 'Список' },
] as const

type View = typeof tabs[number]['id']

export function EventsTabs({ archived, upcomingFailed, archiveFailed, upcoming, today, initialMonth, initialFilters, showArchive }: {
  archived: readonly EventCard[]
  upcomingFailed: boolean
  archiveFailed: boolean
  upcoming: readonly EventCard[]
  today: string
  initialMonth: string
  initialFilters: EventFiltersValue
  showArchive: boolean
}) {
  const id = useId()
  const [view, setView] = useState<View>(showArchive ? 'list' : 'calendar')
  const [filters, setFilters] = useState(initialFilters)
  const filteredUpcoming = upcoming.filter(event => matchesEventFilters(event, filters))
  const filteredArchive = archived.filter(event => matchesEventFilters(event, filters))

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
    setView(next)
    document.getElementById(`${id}-${next}-tab`)?.focus()
  }

  return (
    <>
      <div className={styles.views} role="tablist" aria-label="Вид событий">
        {tabs.map(({ id: tab, label }) => (
          <button key={tab} type="button" className={`${styles.control} ${view === tab ? styles.selected : ''}`}
            role="tab" id={`${id}-${tab}-tab`} aria-selected={view === tab} aria-controls={`${id}-${tab}-panel`}
            tabIndex={view === tab ? 0 : -1} onClick={() => setView(tab)} onKeyDown={event => navigateTabs(event, tab)}>
            {label}
          </button>
        ))}
      </div>
      <EventFilters events={[...upcoming, ...archived]} values={filters} onChange={setFilters} />
      <div className={styles.tabPanel} hidden={view !== 'calendar'} role="tabpanel" id={`${id}-calendar-panel`} aria-labelledby={`${id}-calendar-tab`}>
        <CalendarView events={[...filteredArchive, ...filteredUpcoming]} initialMonth={initialMonth} today={today} />
      </div>
      <div className={styles.tabPanel} hidden={view !== 'list'} role="tabpanel" id={`${id}-list-panel`} aria-labelledby={`${id}-list-tab`}>
        <EventsList upcomingFailed={upcomingFailed} archiveFailed={archiveFailed} upcoming={filteredUpcoming} archived={filteredArchive} initiallyExpanded={showArchive} />
      </div>
    </>
  )
}
