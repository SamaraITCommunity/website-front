import Image from 'next/image'
import type { Metadata } from 'next'
import { fetchAbout } from '../../lib/about'
import { DialogMark } from '../dialog-mark'
import { DestinationLink } from '../destination-link'
import { HeadingMotif } from '../heading-motif'
import { PageHero } from '../page-hero'
import styles from './about.module.css'

const seasonByMonth = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'] as const
const samaraMonth = new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'Europe/Samara' })

export async function generateMetadata(): Promise<Metadata> {
  const about = await fetchAbout()
  return { title: 'О SITC · IT-сообщество Самары', description: about?.intro }
}

export default async function AboutPage() {
  const about = await fetchAbout()
  if (!about) {
    return (
      <main className={styles.main}>
        <PageHero>
          <h1>О SITC</h1>
          <p role="status">Страница временно недоступна.</p>
        </PageHero>
      </main>
    )
  }

  const { title, intro, mission, history, team, participation, partners, contacts, links } = about
  const season = seasonByMonth[Number(samaraMonth.format(new Date())) - 1]

  return (
    <main className={styles.main}>
      <div className={styles.panorama} aria-hidden="true" style={{ backgroundImage: `url(/design/about/samara-${season}.webp)` }} />
      <PageHero>
        <h1><DialogMark />{title}</h1>
        <p>{intro}</p>
      </PageHero>
      <div className={styles.grid}>
        <section className={`${styles.panel} ${styles.mission}`} id={mission.id}>
          <Image className={styles.cover} src="/design/imgSitConf.png" alt="" width={2912} height={1632} sizes="(max-width: 640px) 85vw, (max-width: 1100px) 45vw, 584px" />
          <h2>{mission.title}</h2>
          <p>{mission.body}</p>
          <span className={styles.corner} aria-hidden="true" />
        </section>
        {history.length > 0 && (
          <section className={styles.panel}>
            <h2>Как развивалось сообщество</h2>
            <ul className={styles.history}>
              {history.map(item => <li key={item.period}>{item.title} — {item.description}</li>)}
            </ul>
          </section>
        )}
      </div>
      {team.length > 0 && (
        <section className={styles.section} aria-labelledby="team-title">
          <h2 className={styles.sectionTitle} id="team-title"><HeadingMotif />Команда</h2>
          <div className={styles.grid}>
            {team.map(person => (
              <article key={person.id} className={`${styles.panel} ${styles.person}`}>
                {person.photo && <Image src={person.photo.url} alt={person.photo.alt} width={80} height={80} />}
                <div><h3>{person.name}</h3><p>{person.role}</p></div>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className={styles.section} aria-labelledby="participation-title">
        <h2 className={styles.sectionTitle} id="participation-title"><HeadingMotif />Как участвовать</h2>
        <div className={`${styles.grid} ${styles.participation}`}>
          {participation.map(({ title, description, action }) => (
            <article className={styles.panel} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <DestinationLink destination={action.destination}>{action.label}</DestinationLink>
            </article>
          ))}
        </div>
      </section>
      <div className={styles.grid}>
        {partners.length > 0 && (
          <section className={styles.panel}>
            <h2>Партнёры</h2>
            <p>{partners.map(partner => `«${partner.name}» · ${partner.level}.`).join(' ')}</p>
          </section>
        )}
        <section className={styles.panel} id="contacts">
          <h2>Контакты</h2>
          {contacts.map(contact => <p key={contact.telegram}>{contact.role}</p>)}
          {links.map(link => <DestinationLink key={link.label} destination={link.destination}>{link.label}</DestinationLink>)}
        </section>
      </div>
    </main>
  )
}
