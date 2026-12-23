import { taskPath } from '../../../lib/static-path'
import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Arrow } from '../../ui/arrow'
import { HeadingMotif } from '../../ui/heading-motif'
import type { components } from '../../../lib/api-schema'
import { eventTime, eventYear, formatDate } from '../../../lib/event-date'
import type { EventCard } from '../../../lib/events'
import { MicrophoneMark } from '../../ui/microphone-mark'

import styles from './event-detail.module.css'

const sections = [
  ['schedule', 'Расписание'],
  ['speakers', 'Спикеры'],
  ['organizers', 'Организаторы'],
  ['partners', 'Партнёры'],
  ['venue', 'Площадка'],
] as const

export function EventSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}><HeadingMotif />{title}</h2>
      {children}
    </section>
  )
}

export function EventDate({ event }: { event: EventCard }) {
  if (!event.startsAt) return <p>Дата уточняется</p>
  const date = formatDate(event.startsAt)
  const year = eventYear.format(new Date(event.startsAt))
  const time = eventTime(event)
  return <p><time dateTime={event.startsAt}>{date} {year}</time>{time && ` · ${time}`}</p>
}

function People({ items, team = false }: { items: components['schemas']['Person'][]; team?: boolean }) {
  return (
    <div className={team ? styles.team : styles.people}>
      {items.map(person => (
        <article className={`${styles.panel} ${styles.person}`} key={person.id}>
          {person.photo && <Image unoptimized src={person.photo.url} alt={person.photo.alt} width={88} height={88} />}
          <div><h3>{person.name}</h3><p>{person.role}</p></div>
        </article>
      ))}
    </div>
  )
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className={styles.textLink} href={href} target="_blank" rel="noopener noreferrer">{children} <Arrow external /></a>
}

function scheduleTime(timeZone: string) {
  try {
    return new Intl.DateTimeFormat('ru-RU', { timeZone, hour: '2-digit', minute: '2-digit' })
  } catch {
    return new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Samara', hour: '2-digit', minute: '2-digit' })
  }
}

export function EventDetail({ event }: { event: components['schemas']['EventDetail'] }) {
  const { venue, speakers, organizers, partners, schedule, registration } = event
  const time = scheduleTime(event.timezone)
  const past = event.period === 'past'
  const conference = event.type.id === 'conference'
  const links = sections.filter(([key]) => key === 'venue' ? venue : event[key].length)
  return (
    <main className={styles.main}>
      <section className={conference ? `${styles.hero} ${styles.conferenceHero}` : styles.hero}>
        <div className={styles.heroBody}>
          {past && <span className={styles.status}>Событие прошло</span>}
          <h1>{conference && <MicrophoneMark />}{event.title}</h1>
          <EventDate event={event} />
          <p>{event.format === 'online' ? 'Онлайн' : [event.city, venue?.name].filter(Boolean).join(', ')}</p>
          {!past && <div className={styles.actions}>
            {registration?.status === 'open' && registration.fallbackUrl && <ExternalLink href={registration.fallbackUrl}>Зарегистрироваться</ExternalLink>}
            {event.speakerApplications.status === 'open' && <Link className={styles.secondary} href={`/speaker/apply?event=${encodeURIComponent(event.slug)}`}>Стать спикером <Arrow /></Link>}
          </div>}
        </div>
        {conference && event.cover && <Image unoptimized className={styles.conferenceLogo} src={event.cover.url} alt={event.cover.alt} width={335} height={160} />}
      </section>
      {links.length > 0 && <nav className={styles.jumpLinks} aria-label="Разделы события">
        {links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>}
      <EventSection id="about-event" title={conference ? 'О конференции' : 'О событии'}>
        <article className={styles.panel}>
          <p>{event.description || event.summary}</p>
          {!conference && event.cover && <Image unoptimized className={styles.meetupCover} src={event.cover.url} alt={event.cover.alt} width={1456} height={816} />}
          {event.chatUrl && <ExternalLink href={event.chatUrl}>Чат события</ExternalLink>}
        </article>
      </EventSection>
      {schedule.length > 0 && <EventSection id="schedule" title="Расписание">
        <ol className={`${styles.panel} ${styles.schedule}`}>
          {schedule.map(entry => (
            <li key={entry.id}>
              <time dateTime={entry.startsAt}>{time.format(new Date(entry.startsAt))}</time>
              <div>
                <h3>{entry.title}</h3>
                {speakers.filter(person => entry.speakerIds.includes(person.id)).map(person => <p key={person.id} className={styles.speakerName}>{person.name}</p>)}
                <p>{entry.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </EventSection>}
      {speakers.length > 0 && <EventSection id="speakers" title="Спикеры"><People items={speakers} /></EventSection>}
      {organizers.length > 0 && <EventSection id="organizers" title="Организаторы"><People items={organizers} team /></EventSection>}
      {partners.length > 0 && <EventSection id="partners" title="Партнёры">
        <div className={styles.partners}>{partners.map(partner => (
          <article key={partner.id}>
            {partner.logo && <Image unoptimized src={partner.logo.url} alt={partner.logo.alt} width={244} height={59} />}
            {partner.url ? <ExternalLink href={partner.url}>{partner.name}</ExternalLink> : partner.name}
          </article>
        ))}</div>
      </EventSection>}
      {venue && <EventSection id="venue" title="Площадка">
        <article className={styles.panel}>
          <h3>{venue.name}</h3><p>{venue.address}</p><p>{venue.directions}</p>
          {venue.mapUrl && <ExternalLink href={venue.mapUrl}>Открыть на карте</ExternalLink>}
        </article>
      </EventSection>}
      {event.materials.length > 0 && <EventSection id="materials" title="Материалы">
        {event.materials.map(item => <p key={item.url}><ExternalLink href={item.url}>{item.title}</ExternalLink></p>)}
      </EventSection>}
      {event.volunteerTasks.length > 0 && <EventSection id="tasks" title="Волонтёрам">
        {event.volunteerTasks.map(task => <p key={task.id}><Link href={taskPath(task.id)}>{task.title}</Link></p>)}
      </EventSection>}
      {event.faq.length > 0 && <EventSection id="faq" title="Частые вопросы">
        {event.faq.map(item => <details className={styles.panel} key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
      </EventSection>}
    </main>
  )
}
