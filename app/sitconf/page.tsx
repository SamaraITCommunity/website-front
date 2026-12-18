import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { archiveDate, eventTime, formatDate } from '../../lib/event-date'
import { archivedEvents, upcomingEvents, type EventCard } from '../../lib/events'
import { Arrow } from '../../components/ui/arrow'
import { destinationHref } from '../../components/ui/destination-link'
import { PageHero } from '../../components/content/page-hero'
import { HeadingMotif } from '../../components/ui/heading-motif'
import styles from '../../components/sitconf/sitconf.module.css'

export const metadata: Metadata = {
  title: 'SITConf · Конференции и митапы SITC',
  description: 'Предстоящие события и архив конференций и митапов сообщества SITC в Самаре.',
}

const upcoming = upcomingEvents.filter(event => event.organizer === 'sitc')
const archived = archivedEvents.filter(event => event.organizer === 'sitc')

const cardImages: Record<string, { src: string; width: number; height: number; logo?: boolean }> = {
  'engineering-evening': { src: '/design/imgSitConf.png', width: 2912, height: 1632 },
  'engineering-practices': { src: '/design/sitconf/engineering-practices.png', width: 2560, height: 1707 },
  'sitconf-soft-skills-2024': { src: '/design/conference/soft-skills.png', width: 380, height: 380, logo: true },
  'sitconf-2027': { src: '/design/sitconf/conference-2027.png', width: 2560, height: 1707 },
}

function TogetherMark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <span className={styles.people}>
        <Image src="/design/imgLeftPerson.svg" width={16.25} height={22.75} alt="" unoptimized />
        <Image src="/design/imgMiddlePerson.svg" width={16.25} height={29.25} alt="" unoptimized />
        <Image src="/design/imgLeftPerson.svg" width={16.25} height={22.75} alt="" unoptimized />
      </span>
    </span>
  )
}

function Artwork({ id }: { id: string }) {
  const image = cardImages[id]
  if (!image) return (
    <span className={`${styles.artwork} ${styles.logoFallback}`} aria-hidden="true">
      <Image className={styles.logoLight} src="/design/imgSitc.svg" width={92} height={25} alt="" unoptimized />
      <Image className={styles.logoDark} src="/design/dark-imgSitc.svg" width={92} height={25} alt="" unoptimized />
    </span>
  )

  return (
    <span className={`${styles.artwork} ${image.logo ? styles.artworkLogo : ''}`}>
      <Image src={image.src} alt="" width={image.width} height={image.height} sizes="(max-width: 640px) 66px, (max-width: 1100px) 138px, 176px" />
    </span>
  )
}

function listingDetails(event: EventCard) {
  if (event.type.id === 'conference') return event.summary
  const past = event.period === 'past'
  const format = event.format === 'online' ? 'Онлайн' : 'Офлайн'
  const location = event.city ? `${format}${past ? ' · ' : ', '}${event.city}` : format
  return ['Митап SITC', past ? null : eventTime(event), location].filter(Boolean).join(' · ')
}

function ListingCard({ event }: { event: EventCard }) {
  const label = event.type.id === 'conference' ? 'О конференции' : event.period === 'past' ? 'Материалы встречи' : 'О событии'
  const launch = destinationHref(event.destination)

  return (
    <Link href={launch} className={styles.card}>
      <Artwork id={event.id} />
      <div className={styles.cardBody}>
        <p className={styles.date}>{formatDate(event.startsAt, archiveDate)}</p>
        <h3>{event.title}</h3>
        <p className={styles.details}>{listingDetails(event)}</p>
        <span className={styles.cta}>{label} <Arrow /></span>
      </div>
    </Link>
  )
}

function Announcement() {
  return (
    <article className={styles.card}>
      <Artwork id="sitconf-2027" />
      <div className={styles.cardBody}>
        <p className={styles.date}>Дата уточняется</p>
        <h3>SITConf 2027</h3>
        <p className={styles.details}>Конференция SITC · Самара</p>
        <span className={styles.notReady}>Анонс готовится</span>
      </div>
    </article>
  )
}

export default function SitConfPage() {
  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TogetherMark />SITConf</h1>
        <p>Конференции и митапы, которые проводит IT-сообщество SITC в Самаре.</p>
      </PageHero>
      <section className={styles.section} aria-labelledby="sitconf-upcoming">
        <h2 id="sitconf-upcoming"><HeadingMotif />Предстоящие события SITC</h2>
        <div className={styles.cards}>
          {upcoming.map(event => <ListingCard key={event.id} event={event} />)}
          <Announcement />
        </div>
      </section>
      <section className={styles.section} aria-labelledby="sitconf-archive">
        <h2 id="sitconf-archive"><HeadingMotif />Прошедшие события SITC</h2>
        <div className={styles.cards}>{archived.map(event => <ListingCard key={event.id} event={event} />)}</div>
      </section>
    </main>
  )
}
