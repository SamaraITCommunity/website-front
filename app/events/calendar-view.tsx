'use client'

import { useId, useRef, useState } from 'react'
import { EventTile } from '../event-tile'
import { HeadingMotif } from '../heading-motif'
import { eventsOnDay, monthGrid, shiftMonth } from '../../lib/calendar'
import { eventTime } from '../../lib/event-date'
import type { EventCard } from '../../lib/events'
import styles from './calendar.module.css'

const monthName = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' })
const dayName = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const weekdayName = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', timeZone: 'UTC' })
const plural = new Intl.PluralRules('ru-RU')
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

function monthTitle(value: string) {
  const name = monthName.format(new Date(`${value}-01T00:00:00Z`))
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${value.slice(0, 4)}`
}

function dayTitle(day: string) {
  const date = new Date(`${day}T00:00:00Z`)
  return `${dayName.format(date)}, ${weekdayName.format(date)}`
}

function countTitle(count: number) {
  const category = plural.select(count)
  return `${count} ${category === 'one' ? 'событие' : category === 'few' ? 'события' : 'событий'}`
}

const yearPageSize = 24
const earliestYear = 1000
const latestYear = 9999
const months = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, '0')
  return { value, label: monthName.format(new Date(`2027-${value}-01T00:00:00Z`)) }
})

function CalendarMonthPicker({ month, onSelect }: { month: string; onSelect: (month: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [view, setView] = useState<'year' | 'month'>('year')
  const [year, value] = month.split('-')
  const currentYear = Number(year)
  const [chosenYear, setChosenYear] = useState(currentYear)
  const [firstYear, setFirstYear] = useState(currentYear)
  const lastYear = Math.min(firstYear + yearPageSize - 1, latestYear)

  function open() {
    setView('year')
    setChosenYear(currentYear)
    setFirstYear(Math.max(earliestYear, Math.min(currentYear - 9, latestYear - yearPageSize + 1)))
    dialog.current?.showModal()
  }

  function chooseMonth(value: string) {
    onSelect(`${chosenYear}-${value}`)
    close()
  }

  function close() {
    dialog.current?.close()
    trigger.current?.focus()
  }

  return (
    <div className={styles.picker}>
      <button ref={trigger} type="button" className={styles.monthTitle} onClick={open} aria-haspopup="dialog" aria-label={`Выбрать месяц и год, ${monthTitle(month)}`}>
        {monthTitle(month)}
      </button>
      <dialog ref={dialog} className={styles.monthDialog} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); close() }}>
        <div className={styles.pickerHeader}>
          <h2 id={titleId}>{view === 'year' ? 'Выберите год' : 'Выберите месяц'}</h2>
          <button type="button" className={styles.pickerClose} onClick={close} aria-label="Закрыть">×</button>
        </div>
        {view === 'year' ? (
          <>
            <div className={styles.yearToolbar}>
              <button type="button" className={styles.monthArrow} aria-label="Предыдущие годы" disabled={firstYear === earliestYear} onClick={() => setFirstYear(Math.max(earliestYear, firstYear - yearPageSize))}>‹</button>
              <span aria-live="polite">{firstYear}–{lastYear}</span>
              <button type="button" className={styles.monthArrow} aria-label="Следующие годы" disabled={lastYear === latestYear} onClick={() => setFirstYear(Math.min(latestYear - yearPageSize + 1, firstYear + yearPageSize))}>›</button>
            </div>
            <div className={styles.pickerGrid} role="group" aria-label="Годы">
              {Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
                const option = firstYear + index
                return <button key={option} type="button" className={styles.pickerOption} aria-pressed={option === chosenYear} ref={element => { if (element && option === chosenYear && dialog.current?.open) element.focus() }} onClick={() => { setChosenYear(option); setView('month') }}>{option}</button>
              })}
            </div>
          </>
        ) : (
          <>
            <button type="button" className={styles.pickerBack} aria-label={`Выбран ${chosenYear} год, вернуться к выбору года`} onClick={() => setView('year')}>{chosenYear}</button>
            <div className={styles.pickerGrid} role="group" aria-label="Месяцы">
              {months.map(option => (
                <button key={option.value} type="button" className={styles.pickerOption} aria-pressed={chosenYear === currentYear && option.value === value} ref={element => { if (element && option.value === value) element.focus() }} onClick={() => chooseMonth(option.value)}>
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}

export function CalendarView({ events, month, today, onMonthChange, pending }: {
  events: readonly EventCard[]
  month: string
  today: string
  onMonthChange: (month: string) => void
  pending: boolean
}) {
  const [selection, setSelection] = useState<{ month: string; date: string } | null>(null)
  const selected = selection?.month === month ? selection.date : null

  const dates = monthGrid(month).map(date => ({
    date,
    events: date ? eventsOnDay(events, date) : [],
  }))
  const active = selected
    ? dates.find(day => day.date === selected)
    : dates.find(day => day.date === today) ?? dates.find(day => day.events.length) ?? dates.find(day => day.date)

  function setVisibleMonth(next: string) {
    if (next === month || pending) return
    onMonthChange(next)
    setSelection(null)
  }

  return (
    <>
      <section className={styles.calendar} aria-label={`Календарь событий, ${monthTitle(month)}`}>
        <div className={styles.toolbar}>
          <button type="button" className={styles.monthArrow} aria-label="Предыдущий месяц" aria-disabled={pending || month === '1000-01'} onClick={() => setVisibleMonth(shiftMonth(month, -1))}><span aria-hidden="true">‹</span></button>
          <CalendarMonthPicker month={month} onSelect={setVisibleMonth} />
          <button type="button" className={styles.monthArrow} aria-label="Следующий месяц" aria-disabled={pending || month === '9999-12'} onClick={() => setVisibleMonth(shiftMonth(month, 1))}><span aria-hidden="true">›</span></button>
        </div>
        <div className={styles.days} aria-hidden="true">
          {weekdays.map(day => <span key={day}>{day}</span>)}
        </div>
        <div className={styles.grid}>
          {dates.map(({ date, events: dayEvents }, index) => date ? (
            <button type="button" key={date} className={styles.day} data-events={dayEvents.length > 0}
              aria-pressed={active?.date === date}
              aria-current={date === today ? 'date' : undefined}
              aria-label={`${dayTitle(date)} · ${countTitle(dayEvents.length)}`}
              onClick={() => setSelection({ month, date })}
            >
              <span className={styles.dayNumber}>{Number(date.slice(-2))}</span>
              <span className={styles.markers} aria-hidden="true">
                {dayEvents.slice(0, 2).map(event => (
                  <span key={event.id} className={styles.marker} data-partner={event.organizer === 'partner'}>
                    <span>{[event.period === 'past' ? null : eventTime(event)?.split('–')[0], event.organizer === 'partner' ? 'Партнёр' : event.title].filter(Boolean).join(' · ')}</span>
                  </span>
                ))}
                {dayEvents.length > 2 && <span className={styles.more}>+{dayEvents.length - 2}</span>}
              </span>
            </button>
          ) : <span aria-hidden="true" key={`empty-${index}`} className={styles.blank} />)}
        </div>
        <div className={styles.legend}><span>SITC</span><span>Партнёр</span></div>
      </section>
      {active?.date && active.events.length > 0 && (
        <section className={styles.selectedDay} aria-labelledby="selected-day">
          <h2 id="selected-day" aria-live="polite">
            <HeadingMotif />{dayTitle(active.date)} · {countTitle(active.events.length)}
          </h2>
          <div className={styles.eventGrid}>
            {active.events.map(event => <EventTile key={event.id} event={event} listing calendar archived={event.period === 'past'} />)}
          </div>
        </section>
      )}
    </>
  )
}
