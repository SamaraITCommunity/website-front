'use client'

import { useState } from 'react'
import { EventTile } from './event-tile'
import { HeadingMotif } from '../ui/heading-motif'
import { eventMonth, eventYear } from '../../lib/event-date'
import type { EventCard } from '../../lib/events'
import styles from './events.module.css'

type EventListProps = {
  upcoming: readonly EventCard[]
  archived: readonly EventCard[]
  upcomingFailed: boolean
  archiveFailed: boolean
  initiallyExpanded: boolean
}

function archiveGroups(events: readonly EventCard[], includeYear: boolean) {
  const groups = new Map<string, EventCard[]>()
  for (const event of events) {
    if (!event.startsAt) continue
    const timestamp = new Date(event.startsAt)
    const month = eventMonth.format(timestamp)
    const title = month.charAt(0).toUpperCase() + month.slice(1)
      + (includeYear ? ` ${eventYear.format(timestamp)}` : '')
    const group = groups.get(title) ?? []
    group.push(event)
    groups.set(title, group)
  }
  return [...groups]
}

export function EventsList({ upcoming, archived, upcomingFailed, archiveFailed, initiallyExpanded }: EventListProps) {
  const [archiveOpen, setArchiveOpen] = useState(initiallyExpanded)
  const [year, setYear] = useState('')
  const years = [...new Set(archived.flatMap(event => event.startsAt ? [eventYear.format(new Date(event.startsAt))] : []))].sort().reverse()
  const archive = archiveGroups(archived.filter(event =>
    !year || !!event.startsAt && eventYear.format(new Date(event.startsAt)) === year,
  ), !year)

  return (
    <>
      <section className={styles.section} aria-labelledby="upcoming-title">
        <h2 id="upcoming-title"><HeadingMotif />Предстоящие события</h2>
        {upcoming.length ? (
          <div className={styles.grid}>{upcoming.map(event => <EventTile key={event.id} event={event} listing />)}</div>
        ) : <p className={styles.empty} role="status">{upcomingFailed ? 'Предстоящие события временно недоступны.' : 'Нет предстоящих событий по выбранным фильтрам.'}</p>}
      </section>
      <section className={styles.section} aria-labelledby="archive-title">
        <div className={styles.archiveHead}>
          <h2 id="archive-title"><HeadingMotif />Прошедшие события</h2>
          <button type="button" className={styles.control} aria-expanded={archiveOpen} aria-controls="events-archive" onClick={() => setArchiveOpen(!archiveOpen)}>
            {archiveOpen ? 'Свернуть' : 'Развернуть'} <span aria-hidden="true">{archiveOpen ? '↑' : '↓'}</span>
          </button>
        </div>
        <div id="events-archive" className={styles.archive} hidden={!archiveOpen}>
          <div className={styles.years} role="group" aria-label="Год архива">
            {['', ...years].map(value => (
              <button key={value} type="button" className={`${styles.control} ${year === value ? styles.selected : ''}`} aria-pressed={year === value} onClick={() => setYear(value)}>
                {value || 'Все годы'}
              </button>
            ))}
          </div>
          {archive.length ? archive.map(([month, events]) => (
            <div className={styles.month} key={month}>
              <h3>{month}</h3>
              <div className={styles.grid}>
                {events.map(event => <EventTile key={event.id} event={event} listing archived />)}
              </div>
            </div>
          )) : <p className={styles.empty} role="status">{archiveFailed ? 'Архив временно недоступен.' : 'Нет прошедших событий по выбранным фильтрам.'}</p>}
        </div>
      </section>
    </>
  )
}
