import type { EventCard } from '../../lib/events'
import { archiveDate, eventTime, formatDate, shortDate } from '../../lib/event-date'
import { DestinationLink } from '../ui/destination-link'
import styles from '../../styles/site.module.css'

export function EventTile({ event, listing = false, archived = false, calendar = false }: { event: EventCard; listing?: boolean; archived?: boolean; calendar?: boolean }) {
  const partner = event.organizer === 'partner'
  return (
    <article className={`${styles.card} ${styles.event} ${listing ? styles.eventListing : ''} ${partner ? styles.partnerEvent : ''}`}>
      <div className={styles.eventTop}>
        <span className={`${styles.tag} ${partner ? styles.partner : ''}`}>{partner ? 'Партнёр' : 'SITC'}</span>
        {!calendar && <span>{formatDate(event.startsAt, archived ? archiveDate : shortDate)}</span>}
      </div>
      <h3>{event.title}</h3>
      <p>{[archived ? null : eventTime(event), event.format === 'online' ? 'Онлайн' : 'Офлайн', event.city, (calendar || listing && (archived || event.format === 'offline')) ? event.type.label : null].filter(Boolean).join(' · ')}</p>
      {calendar && event.summary && <p>{event.summary}</p>}
      <div className={styles.eventLink}>
        <DestinationLink destination={event.destination}>{partner ? 'На сайт организатора' : 'О событии'}</DestinationLink>
      </div>
    </article>
  )
}

