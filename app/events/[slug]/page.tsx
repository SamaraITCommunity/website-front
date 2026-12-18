import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { conferenceDemo } from '../../../lib/conference'
import { sitcEvents } from '../../../lib/events'
import { ConferenceDetail, EventDate, EventSection } from '../../../components/events/detail/conference-detail'
import styles from '../../../components/events/detail/event-detail.module.css'

const detailEvents = [...sitcEvents, conferenceDemo]
const engineeringProgram = [
  ['12:00', 'Сбор гостей'],
  ['12:30', 'Доклады об интерфейсах, тестировании API и надёжности'],
  ['15:30', 'Вопросы и общение'],
]

export function generateStaticParams() {
  return detailEvents.map(event => ({ slug: event.slug }))
}

export async function generateMetadata({ params }: PageProps<'/events/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const event = detailEvents.find(event => event.slug === slug)
  return event ? {
    title: `${event.title} · SITC`,
    description: event.summary,
    ...(slug === conferenceDemo.slug ? { robots: { index: false, follow: false } } : {}),
  } : {}
}

export default async function EventPage({ params }: PageProps<'/events/[slug]'>) {
  const { slug } = await params
  const event = detailEvents.find(event => event.slug === slug)
  if (!event) notFound()
  if (event.type.id === 'conference') return <ConferenceDetail event={event} />

  const engineering = slug === 'engineering-evening'
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <div className={styles.heroBody}>
          {event.period === 'past' && <span className={styles.status}>Событие прошло</span>}
          <h1>{event.title}</h1>
          <EventDate event={event} />
          <p>{event.format === 'online' ? 'Онлайн' : event.city}</p>
        </div>
      </section>
      <EventSection id="about-event" title="О событии">
        <article className={styles.panel}>
          <p>{event.summary}</p>
          {engineering && event.cover && (
            <Image className={styles.meetupCover} src={event.cover.url} alt={event.cover.alt} width={2912} height={1632} sizes="(max-width: 1100px) 90vw, 1230px" />
          )}
        </article>
      </EventSection>
      {engineering && (
        <EventSection id="schedule" title="Расписание">
          <ol className={`${styles.panel} ${styles.schedule}`}>
            {engineeringProgram.map(([time, title]) => (
              <li key={time}><time>{time}</time><h3>{title}</h3></li>
            ))}
          </ol>
        </EventSection>
      )}
    </main>
  )
}
