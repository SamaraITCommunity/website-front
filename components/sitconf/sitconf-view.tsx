'use client'

import type { ReactNode } from 'react'
import { useContent } from '../../lib/use-content'
import { ServiceNotice } from '../layout/service-notice'
import { getEvents } from '../../lib/content'
import Image from 'next/image'
import Link from 'next/link'
import { archiveDate, eventTime, formatDate } from '../../lib/event-date'
import { type EventCard } from '../../lib/events'
import { Arrow } from '../ui/arrow'
import { destinationHref } from '../ui/destination-link'
import { PageHero } from '../content/page-hero'
import { HeadingMotif } from '../ui/heading-motif'
import styles from '../sitconf/sitconf.module.css'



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

function Artwork({ image }: { image: EventCard['cover'] }) {
  if (!image) return (
    <span className={`${styles.artwork} ${styles.logoFallback}`} aria-hidden="true">
      <Image className={styles.logoLight} src="/design/imgSitc.svg" width={92} height={25} alt="" unoptimized />
      <Image className={styles.logoDark} src="/design/dark-imgSitc.svg" width={92} height={25} alt="" unoptimized />
    </span>
  )

  return (
    <span className={styles.artwork}>
      <Image unoptimized src={image.url} alt={image.alt} width={480} height={320} />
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
      <Artwork image={event.cover} />
      <div className={styles.cardBody}>
        <p className={styles.date}>{formatDate(event.startsAt, archiveDate)}</p>
        <h3>{event.title}</h3>
        <p className={styles.details}>{listingDetails(event)}</p>
        <span className={styles.cta}>{label} <Arrow /></span>
      </div>
    </Link>
  )
}

function Intro({ children }: { children?: ReactNode }) {
  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TogetherMark />SITConf</h1>
        <p>Конференции и митапы, которые проводит IT-сообщество SITC в Самаре.</p>
      </PageHero>
      {children}
    </main>
  )
}

export function SitConfView() {
  const { data, retry } = useContent(getEvents, 'sitc')
  if (data === undefined) return <Intro />
  if (!data) return <><ServiceNotice retry={retry} message="Не удалось загрузить события." /><Intro /></>
  const { archived, upcoming, message } = data
  return (
    <>
      <ServiceNotice retry={retry} message={message} />
      <Intro>
        <section className={styles.section} aria-labelledby="sitconf-upcoming">
          <h2 id="sitconf-upcoming"><HeadingMotif />Предстоящие события SITC</h2>
          <div className={styles.cards}>
            {upcoming.items.map(event => <ListingCard key={event.id} event={event} />)}
            {!upcoming.incomplete && !upcoming.items.length && <p>Пока нет анонсов.</p>}
          </div>
        </section>
        <section className={styles.section} aria-labelledby="sitconf-archive">
          <h2 id="sitconf-archive"><HeadingMotif />Прошедшие события SITC</h2>
          <div className={styles.cards}>{archived.items.map(event => <ListingCard key={event.id} event={event} />)}</div>
        </section>
      </Intro>
    </>
  )
}
