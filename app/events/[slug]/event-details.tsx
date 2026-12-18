import type { ReactNode } from 'react'
import Link from 'next/link'
import Markdown from 'react-markdown'
import type { components } from '../../../lib/api-schema'
import { samaraDate } from '../../../lib/calendar'
import { archiveDate, eventTime, eventYear, formatDate, formatTime } from '../../../lib/event-date'
import { DestinationLink } from '../../destination-link'
import { HeadingMotif } from '../../heading-motif'
import { MicrophoneMark } from './microphone-mark'
import { TimepadRegistration } from './timepad-registration'
import styles from './event-detail.module.css'

type EventDetail = components['schemas']['EventDetail']
type ScheduleItem = components['schemas']['ScheduleItem']
type Person = components['schemas']['Person']

function EventSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}><HeadingMotif />{title}</h2>
      {children}
    </section>
  )
}

function EventDate({ event }: { event: EventDetail }) {
  if (!event.startsAt) return <p>Дата уточняется</p>
  const date = formatDate(event.startsAt)
  const year = eventYear.format(new Date(event.startsAt))
  const time = eventTime(event)
  return <p><time dateTime={event.startsAt}>{date} {year}</time>{time && ` · ${time}`}</p>
}

function speakerAnchor(id: string) {
  return `speaker-${id}`
}

function Schedule({ items, speakers }: { items: ScheduleItem[]; speakers: Person[] }) {
  const people = new Map(speakers.map(speaker => [speaker.id, speaker]))
  const days = new Map<string, ScheduleItem[]>()

  for (const item of items) {
    const day = samaraDate(item.startsAt)
    const entries = days.get(day)
    if (entries) entries.push(item)
    else days.set(day, [item])
  }

  return (
    <EventSection id="schedule" title="Расписание">
      {[...days].map(([day, entries]) => (
        <div className={styles.scheduleDay} key={day}>
          <h3>{formatDate(entries[0].startsAt, archiveDate)}</h3>
          <ol className={`${styles.panel} ${styles.schedule}`}>
            {entries.map(item => (
              <li key={item.id}>
                <span className={styles.scheduleTime}>
                  <time dateTime={item.startsAt}>{formatTime(item.startsAt)}</time>
                  {item.endsAt && (
                    <>–<time dateTime={item.endsAt}>
                      {samaraDate(item.endsAt) !== day && `${formatDate(item.endsAt)} `}
                      {formatTime(item.endsAt)}
                    </time></>
                  )}
                </span>
                <div>
                  <h4>{item.title}</h4>
                  {(item.track || item.room) && <p>{[item.track, item.room].filter(Boolean).join(' · ')}</p>}
                  {item.speakerIds.length > 0 && (
                    <ul className={styles.scheduleSpeakers}>
                      {item.speakerIds.map(id => {
                        const speaker = people.get(id)
                        return speaker && (
                          <li key={id}><a href={`#${encodeURIComponent(speakerAnchor(id))}`}>{speaker.name}</a></li>
                        )
                      })}
                    </ul>
                  )}
                  {item.description && <p>{item.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </EventSection>
  )
}

function People({ id, title, people }: { id: 'speakers' | 'organizers'; title: string; people: Person[] }) {
  return (
    <EventSection id={id} title={title}>
      <div className={styles.people}>
        {people.map(person => (
          <article id={id === 'speakers' ? speakerAnchor(person.id) : undefined} className={`${styles.panel} ${styles.person}`}
            data-has-photo={person.photo ? '' : undefined} key={person.id}>
            {person.photo && <img src={person.photo.url} alt={person.photo.alt} width={88} height={88} loading="lazy" />}
            <div>
              <h3>{person.name}</h3>
              {(person.role || person.company) && <p>{[person.role, person.company].filter(Boolean).join(' · ')}</p>}
              {person.bio && <p>{person.bio}</p>}
              {person.links.length > 0 && (
                <ul className={styles.speakerLinks}>
                  {person.links.map((link, index) => (
                    <li key={index}><DestinationLink destination={link.destination}>{link.label}</DestinationLink></li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>
    </EventSection>
  )
}

function Partners({ partners }: { partners: EventDetail['partners'] }) {
  const groups = new Map<string | null, EventDetail['partners']>()
  for (const partner of partners) {
    const group = groups.get(partner.level)
    if (group) group.push(partner)
    else groups.set(partner.level, [partner])
  }

  return (
    <EventSection id="partners" title="Партнёры">
      {[...groups].map(([level, group]) => (
        <div className={styles.scheduleDay} key={level}>
          {level && <h3>{level}</h3>}
          <div className={styles.partners}>
            {group.map(partner => (
              <article className={`${styles.panel} ${styles.partner}`} key={partner.id}>
                {partner.logo && <img src={partner.logo.url} alt={partner.logo.alt} width={175} height={75} loading="lazy" />}
                <h3>{partner.name}</h3>
                {partner.url && <DestinationLink destination={{ type: 'external', url: partner.url }}>Сайт партнёра</DestinationLink>}
              </article>
            ))}
          </div>
        </div>
      ))}
    </EventSection>
  )
}

const materialLabels: Record<components['schemas']['Material']['type'], string> = {
  video: 'Видео', slides: 'Слайды', photos: 'Фото', other: 'Материал',
}

export function EventDetails({ event }: { event: EventDetail }) {
  const sections = [
    { id: 'schedule', title: 'Расписание', items: event.schedule },
    { id: 'speakers', title: 'Спикеры', items: event.speakers },
    { id: 'organizers', title: 'Организаторы', items: event.organizers },
    { id: 'partners', title: 'Партнёры', items: event.partners },
    { id: 'faq', title: 'Вопросы и ответы', items: event.faq },
    { id: 'materials', title: 'Материалы', items: event.materials },
    { id: 'volunteer', title: 'Волонтёрские задачи', items: event.volunteerTasks },
  ].filter(({ items }) => items.length > 0)
  const conference = event.type.id === 'conference'
  const location = event.format === 'online' ? 'Онлайн' : (event.city ?? 'Офлайн')
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.heroBody}>
          {event.period === 'past' && <span className={styles.status}>Событие прошло</span>}
          <h1>{conference && <MicrophoneMark />}{event.title}</h1>
          <EventDate event={event} />
          <p>{[location, event.organizerName].filter(Boolean).join(' · ')}</p>
          {event.registration?.status === 'open' && (
            <TimepadRegistration key={event.id} registration={event.registration} />
          )}
          {event.registration?.status === 'closed' && <p>Регистрация закрыта.</p>}
          {event.speakerApplications.status === 'open' && (
            <Link className={styles.secondary} href={`/speaker/apply?event=${encodeURIComponent(event.slug)}`}>Стать спикером</Link>
          )}
          {event.destination.type === 'external' && (
            <DestinationLink destination={event.destination}>На сайт организатора</DestinationLink>
          )}
        </div>
      </section>
      {sections.length > 0 && (
        <nav className={styles.jumpLinks} aria-label="Разделы события">
          {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>
      )}
      <EventSection id="about-event" title={conference ? 'О конференции' : 'О событии'}>
        <article className={styles.panel}>
          <div className={styles.markdown}><Markdown skipHtml>{event.description}</Markdown></div>
          {event.cover && <img className={styles.meetupCover} src={event.cover.url} alt={event.cover.alt} loading="lazy" />}
        </article>
      </EventSection>
      {event.schedule.length > 0 && <Schedule items={event.schedule} speakers={event.speakers} />}
      {event.speakers.length > 0 && <People id="speakers" title="Спикеры" people={event.speakers} />}
      {event.organizers.length > 0 && <People id="organizers" title="Организаторы" people={event.organizers} />}
      {event.partners.length > 0 && <Partners partners={event.partners} />}
      {event.venue && (
        <EventSection id="venue" title="Площадка">
          <article className={styles.panel}>
            <h3>{event.venue.name}</h3>
            {event.venue.address && <p>{event.venue.address}</p>}
            {event.venue.directions && <p>{event.venue.directions}</p>}
            {event.venue.mapUrl && <DestinationLink destination={{ type: 'external', url: event.venue.mapUrl }}>Открыть на карте</DestinationLink>}
          </article>
        </EventSection>
      )}
      {event.faq.length > 0 && (
        <EventSection id="faq" title="Вопросы и ответы">
          <div className={`${styles.panel} ${styles.faq}`}>
            {event.faq.map(({ question, answer }, index) => (
              <div key={index}><h3>{question}</h3><p>{answer}</p></div>
            ))}
          </div>
        </EventSection>
      )}
      {event.materials.length > 0 && (
        <EventSection id="materials" title="Материалы">
          <div className={styles.threeColumns}>
            {event.materials.map(({ type, title, url }, index) => (
              <article className={styles.panel} key={index}>
                <p>{materialLabels[type]}</p>
                <h3><DestinationLink destination={{ type: 'external', url }}>{title}</DestinationLink></h3>
              </article>
            ))}
          </div>
        </EventSection>
      )}
      {event.volunteerTasks.length > 0 && (
        <EventSection id="volunteer" title="Волонтёрские задачи">
          <div className={styles.threeColumns}>
            {event.volunteerTasks.map(task => (
              <article className={styles.panel} key={task.id}>
                <h3><Link href={`/volunteer/${task.id}`}>{task.title}</Link></h3>
                <p>{task.summary}</p>
              </article>
            ))}
          </div>
        </EventSection>
      )}
      {event.chatUrl && (
        <EventSection id="chat" title="Чат события">
          <article className={styles.panel}>
            <DestinationLink destination={{ type: 'external', url: event.chatUrl }}>Открыть чат</DestinationLink>
          </article>
        </EventSection>
      )}
    </main>
  )
}
