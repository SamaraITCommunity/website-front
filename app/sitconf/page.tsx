import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { archiveDate, eventTime, formatDate } from '../../lib/event-date'
import type { EventCard } from '../../lib/events'
import { fetchEventCollection } from '../../lib/events-api'
import { Arrow } from '../arrow'
import { destinationHref } from '../destination-link'
import { PageHero } from '../page-hero'
import { HeadingMotif } from '../heading-motif'
import styles from './sitconf.module.css'

export const metadata: Metadata = {
  title: 'SITConf · Конференции и митапы SITC',
  description: 'Предстоящие события и архив конференций и митапов сообщества SITC в Самаре.',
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

function Artwork({ cover }: { cover: EventCard['cover'] }) {
  if (cover) return (
    <span className={styles.artwork}>
      <img src={cover.url} alt={cover.alt} loading="lazy" />
    </span>
  )

  return (
    <span className={`${styles.artwork} ${styles.logoFallback}`} aria-hidden="true">
      <Image className={styles.logoLight} src="/design/imgSitc.svg" width={92} height={25} alt="" unoptimized />
      <Image className={styles.logoDark} src="/design/dark-imgSitc.svg" width={92} height={25} alt="" unoptimized />
    </span>
  )
}

function listingDetails(event: EventCard) {
  if (event.type.id === 'conference') return event.summary
  const past = event.period === 'past'
  const format = event.format === 'online' ? 'Онлайн' : 'Офлайн'
  const location = event.city ? `${format}${past ? ' · ' : ', '}${event.city}` : format
  return [event.type.label, past ? null : eventTime(event), location].filter(Boolean).join(' · ')
}

function ListingCard({ event }: { event: EventCard }) {
  const label = event.type.id === 'conference' ? 'О конференции' : 'О событии'
  const launch = destinationHref(event.destination)

  return (
    <Link href={launch} className={styles.card}>
      <Artwork cover={event.cover} />
      <div className={styles.cardBody}>
        <p className={styles.date}>{formatDate(event.startsAt, archiveDate)}</p>
        <h3>{event.title}</h3>
        <p className={styles.details}>{listingDetails(event)}</p>
        <span className={styles.cta}>{label} <Arrow /></span>
      </div>
    </Link>
  )
}

export default async function SitConfPage() {
  const catalog = await Promise.all([
    fetchEventCollection('upcoming', 'sitc'), fetchEventCollection('past', 'sitc'),
  ]).catch(() => null)

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TogetherMark />SITConf</h1>
        <p>Конференции и митапы, которые проводит IT-сообщество SITC в Самаре.</p>
      </PageHero>
      {catalog ? (
        <>
          <section className={styles.section} aria-labelledby="sitconf-upcoming">
            <h2 id="sitconf-upcoming"><HeadingMotif />Предстоящие события SITC</h2>
            {catalog[0].length ? (
              <div className={styles.cards}>{catalog[0].map(event => <ListingCard key={event.id} event={event} />)}</div>
            ) : <p>Предстоящих событий SITC пока нет.</p>}
          </section>
          <section className={styles.section} aria-labelledby="sitconf-archive">
            <h2 id="sitconf-archive"><HeadingMotif />Прошедшие события SITC</h2>
            {catalog[1].length ? (
              <div className={styles.cards}>{catalog[1].map(event => <ListingCard key={event.id} event={event} />)}</div>
            ) : <p>Архив событий SITC пока пуст.</p>}
          </section>
        </>
      ) : <p role="alert">События SITC временно недоступны.</p>}
    </main>
  )
}
