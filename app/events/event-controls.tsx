'use client'

import type { EventCard, EventFilterOptions, EventFiltersValue } from '../../lib/events'
import { EventFilter } from './event-filter'
import styles from './events.module.css'

export function matchesEventFilters(event: EventCard, values: EventFiltersValue) {
  return (!values.type || event.type.id === values.type)
    && (!values.format || event.format === values.format)
    && (!values.organizer || event.organizer === values.organizer)
}

export function EventFilters({ options, values, onChange }: {
  options: EventFilterOptions
  values: EventFiltersValue
  onChange: (value: EventFiltersValue) => void
}) {
  const pairs = (name: keyof EventFilterOptions) => options[name].map(({ id, label }) => [id, label] as const)
  return (
    <div className={styles.filters} role="group" aria-label="Фильтры событий">
      <EventFilter label="Тип события" allLabel="Все типы" value={values.type} onChange={type => onChange({ ...values, type })} options={pairs('type')} />
      <EventFilter label="Формат события" allLabel="Любой формат" value={values.format} onChange={format => onChange({ ...values, format })} options={pairs('format')} />
      <EventFilter label="Организатор" allLabel="Все организаторы" value={values.organizer} onChange={organizer => onChange({ ...values, organizer })} options={pairs('organizer')} />
    </div>
  )
}
