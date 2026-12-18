import Image from 'next/image'
import Link from 'next/link'
import { fetchHome } from '../lib/home-api'
import styles from './site.module.css'
import { HeadingMotif } from './heading-motif'
import { Arrow } from './arrow'
import { DestinationLink, destinationHref } from './destination-link'
import { EventTile } from './event-tile'
import { eventTime, formatDate } from '../lib/event-date'

const projectLinks: Record<string, string> = {
  sitconf: 'Открыть SITConf',
  meetups: 'Ближайшие встречи',
  materials: 'Найти материалы',
}

export default async function HomePage() {
  const home = await fetchHome().catch(() => null)
  const { heroEvent, upcomingEvents, openVolunteerTasks, projects } = home ?? {
    heroEvent: null, upcomingEvents: [], openVolunteerTasks: [], projects: [],
  }
  const externalHero = heroEvent?.destination.type === 'external'

  return (
    <main className={styles.main}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>IT-сообщество Самары</p>
          <div className={styles.people} aria-hidden="true">
            <Image src="/design/imgLeftPerson.svg" width={16.25} height={22.75} alt="" unoptimized />
            <Image src="/design/imgMiddlePerson.svg" width={16.25} height={29.25} alt="" unoptimized />
            <Image src="/design/imgLeftPerson.svg" width={16.25} height={22.75} alt="" unoptimized />
          </div>
          <h1 id="home-title">IT-события<br className={styles.desktopBreak} /> и люди Самары</h1>
          <p className={styles.lead}>Находите встречи SITC и партнёров, знакомьтесь с местными командами и помогайте делать события.</p>
          <div className={styles.heroActions}>
            <Link href="/events" className={styles.primary}>Найти событие</Link>
            <a href="#participate">Как участвовать <Arrow /></a>
          </div>
        </div>
        {heroEvent && (
          <Link
            href={destinationHref(heroEvent.destination)}
            className={styles.featured}
            target={externalHero ? '_blank' : undefined}
            rel={externalHero ? 'noopener noreferrer' : undefined}
          >
            {heroEvent.cover && (
              <img className={styles.cover} src={heroEvent.cover.url} width={2912} height={1632} alt={heroEvent.cover.alt} />
            )}
            <div className={styles.featuredBody}>
              <p className={styles.eyebrow}>{['Главный анонс', heroEvent.organizerName].filter(Boolean).join(' / ')}</p>
              <h2>{heroEvent.title}</h2>
              <p>{[formatDate(heroEvent.startsAt), eventTime(heroEvent), heroEvent.city].filter(Boolean).join(' · ')}</p>
              <span className={styles.corner} aria-hidden="true" />
            </div>
          </Link>
        )}
      </section>
      {upcomingEvents.length > 0 && (
        <section>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}><HeadingMotif />Ближайшие события</h2>
            <Link href="/events">Все события <Arrow /></Link>
          </div>
          <div className={styles.grid}>{upcomingEvents.map(event => <EventTile key={event.id} event={event} />)}</div>
        </section>
      )}
      <section id="participate">
        <h2 className={styles.sectionTitle}><HeadingMotif />Как принять участие</h2>
        <div className={styles.participation}>
          <article>
            <h3>Стать волонтёром</h3>
            <p>Выберите задачу и помогите команде провести встречу.</p>
            <Link href="/volunteer">Открытые задачи <Arrow /></Link>
          </article>
          <article>
            <h3>Предложить доклад</h3>
            <p>Поделитесь опытом на одном из событий SITC.</p>
            <Link href="/speaker/apply">Стать спикером <Arrow /></Link>
          </article>
        </div>
      </section>
      {openVolunteerTasks.length > 0 && (
        <section>
          <h2 className={styles.sectionTitle}><HeadingMotif />Открытые задачи</h2>
          <div className={styles.grid}>
            {openVolunteerTasks.map(task => (
              <article className={styles.card} key={task.id}>
                <h3>{task.title}</h3>
                <p>{[task.event?.title ?? task.project?.title, `до ${formatDate(task.deadlineAt)}`, ...task.skills.map(skill => skill.label)].filter(Boolean).join(' · ')}</p>
                <Link href={`/volunteer/${task.id}`}>Подробнее <Arrow /></Link>
              </article>
            ))}
          </div>
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <h2 className={styles.sectionTitle}><HeadingMotif />Проекты сообщества</h2>
          <div className={styles.grid}>
            {projects.map(project => (
              <article className={styles.card} key={project.id}>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <DestinationLink destination={project.destination}>{projectLinks[project.id] ?? 'О проекте'}</DestinationLink>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
