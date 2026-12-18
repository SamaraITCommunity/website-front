import { aboutContent } from '../../lib/about'
import Image from 'next/image'
import type { Metadata } from 'next'
import { DialogMark } from '../../components/ui/dialog-mark'
import { DestinationLink } from '../../components/ui/destination-link'
import { HeadingMotif } from '../../components/ui/heading-motif'
import { PageHero } from '../../components/content/page-hero'
import styles from '../../components/about/about.module.css'

export const metadata: Metadata = {
  title: 'О SITC · IT-сообщество Самары',
  description: aboutContent.intro,
}

export default function AboutPage() {
  const { title, intro, mission, history, team, participation, partners, contacts, links } = aboutContent

  return (
    <main className={styles.main}>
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
        <section className={styles.panel}>
          <h2>Как развивалось сообщество</h2>
          <ul className={styles.history}>
            {history.map(item => <li key={item.period}>{item.title} — {item.description}</li>)}
          </ul>
        </section>
      </div>
      <section className={styles.section} aria-labelledby="team-title">
        <h2 className={styles.sectionTitle} id="team-title"><HeadingMotif />Команда</h2>
        <div className={styles.grid}>
          {team.map(person => (
            <article key={person.id} className={`${styles.panel} ${styles.person}`}>
              {person.photo && <Image unoptimized src={person.photo.url} alt={person.photo.alt} width={80} height={80} />}
              <div><h3>{person.name}</h3><p>{person.role}</p></div>
            </article>
          ))}
        </div>
      </section>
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
