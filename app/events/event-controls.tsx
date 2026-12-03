'use client'

import type { EventCard } from '../../lib/events'
import { EventFilter } from './event-filter'
import styles from './events.module.css'

export type EventFiltersValue = { type: string; format: string; organizer: string }

export function matchesEventFilters(event: EventCard, values: EventFiltersValue) {
  return (!values.type || event.type.id === values.type)
    && (!values.format || event.format === values.format)
    && (!values.organizer || event.organizer === values.organizer)
}

export function EventFilters({ events, values, onChange }: {
  events: readonly EventCard[]
  values: EventFiltersValue
  onChange: (value: EventFiltersValue) => void
}) {
  const types = [...new Map(events.map(event => [event.type.id, event.type.label]))]
  return (
    <div className={styles.filters} role="group" aria-label="Фильтры событий">
      <EventFilter label="Тип события" allLabel="Все типы" value={values.type} onChange={type => onChange({ ...values, type })} options={types} />
      <EventFilter label="Формат события" allLabel="Любой формат" value={values.format} onChange={format => onChange({ ...values, format })} options={[
        ['online', 'Онлайн'], ['offline', 'Офлайн'],
      ]} />
      <EventFilter label="Организатор" allLabel="Все организаторы" value={values.organizer} onChange={organizer => onChange({ ...values, organizer })} options={[
        ['sitc', 'SITC'], ['partner', 'Партнёры'],
      ]} />
    </div>
  )
}
