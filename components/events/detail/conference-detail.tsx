import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Arrow } from '../../ui/arrow'
import { HeadingMotif } from '../../ui/heading-motif'
import { conferenceImages, conferenceSchedule, conferenceVenue, organizers, partners, speakers } from '../../../lib/conference'
import { eventTime, eventYear, formatDate } from '../../../lib/event-date'
import type { EventCard } from '../../../lib/events'
import { MicrophoneMark } from '../../ui/microphone-mark'
import { RegistrationDemo } from './registration-demo'
import styles from './event-detail.module.css'

const sections = [
  ['schedule', 'Расписание'],
  ['speakers', 'Спикеры'],
  ['organizers', 'Организаторы'],
  ['partners', 'Партнёры'],
  ['venue', 'Площадка'],
]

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

function People({ items, team = false }: { items: typeof speakers; team?: boolean }) {
  return (
    <div className={team ? styles.team : styles.people}>
      {items.map(person => (
        <article className={`${styles.panel} ${styles.person}`} key={person.name}>
          <Image src={`${conferenceImages}/${person.photo}.png`} alt="" width={88} height={88} />
          <div><h3>{person.name}</h3><p>{person.role}</p></div>
        </article>
      ))}
    </div>
  )
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className={styles.textLink} href={href} target="_blank" rel="noopener noreferrer">{children} <Arrow external /></a>
}

export function ConferenceDetail({ event }: { event: EventCard }) {
  const past = event.period === 'past'
  const ticketDate = `${formatDate(event.startsAt)} · ${eventTime(event)}`
  const format = [
    ['Доклады', past ? 'Шесть экспертов поделились кейсами и практическими инструментами.' : 'Шесть экспертов поделятся кейсами и практическими инструментами.'],
    ['Кофебрейк и обед', past ? 'В 14:00 участники встретились за кофе и обедом.' : 'В 14:00 — обед и время на знакомство.'],
    ['Афтепати', past ? 'После докладов участники продолжили общение.' : 'После докладов можно продолжить общение на афтепати.'],
  ]
  const faq = [
    ['Могу ли я зарегистрироваться?', past ? 'Нет. Конференция прошла 26 октября 2024 года.' : 'Бесплатный билет оформляется через Timepad. Покажите его на входе.'],
    [past ? 'Для кого была конференция?' : 'Для кого эта конференция?', 'Для разработчиков, менеджеров, тестировщиков и всех, кто хочет лучше общаться и работать в команде.'],
    ['Где посмотреть программу?', 'В разделе «Расписание» есть время выступлений, темы и описания докладов.'],
  ]

  return (
    <main className={styles.main}>
      <section className={`${styles.hero} ${styles.conferenceHero}`}>
        <div className={styles.heroBody}>
          {past && <span className={styles.status}>Событие прошло</span>}
          <h1><MicrophoneMark />{event.title}</h1>
          <EventDate event={event} />
          <p>Самара, коворкинг YellowRockets</p>
          {!past && <div className={styles.actions}><RegistrationDemo date={ticketDate} /><Link className={styles.secondary} href={`/speaker/apply?event=${event.slug}`}>Стать спикером <Arrow /></Link></div>}
        </div>
        <Image className={styles.conferenceLogo} src={`${conferenceImages}/soft-skills.png`} alt="" width={335} height={160} preload />
      </section>

      <nav className={styles.jumpLinks} aria-label="Разделы конференции">
        {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <EventSection id="about-event" title="О конференции">
        <article className={`${styles.panel} ${styles.aboutPanel}`}>
          <h3>Коммуникация и карьера в IT</h3>
          <p>Конференция для разработчиков, менеджеров и тестировщиков. В программе — опыт реальных команд, критическое мышление, управление эмоциями и временем.</p>
          <span className={styles.corner} aria-hidden="true" />
        </article>
        <div className={styles.threeColumns}>
          {format.map(([title, copy]) => <article key={title} className={styles.panel}><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </EventSection>

      <EventSection id="schedule" title="Расписание">
        <ol className={`${styles.panel} ${styles.schedule}`}>
          {conferenceSchedule.map(entry => (
            <li key={entry.time}>
              <time dateTime={entry.time.slice(0, 5)}>{entry.time}</time>
              <div>
                <h3>{entry.title}</h3>
                {entry.speaker && <><p className={styles.speakerName}>{entry.speaker.name}</p><p>{entry.speaker.role}</p></>}
                {entry.description && <p>{entry.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </EventSection>

      <EventSection id="speakers" title="Спикеры"><People items={speakers} /></EventSection>

      {!past && (
        <>
          <EventSection id="tickets" title="Билеты и участие">
            <div className={styles.team}>
              <article className={styles.panel}>
                <h3>Бесплатный билет</h3><p>Оформите билет через Timepad и покажите его на входе.</p>
                <RegistrationDemo date={ticketDate} />
              </article>
              <article className={styles.panel}>
                <h3>Предложить доклад</h3><p>Поделитесь опытом коммуникации, командной работы или развития карьеры в IT.</p>
                <Link className={styles.textLink} href={`/speaker/apply?event=${event.slug}`}>Стать спикером <Arrow /></Link>
              </article>
            </div>
          </EventSection>
          <EventSection id="volunteering" title="Волонтёрство">
            <article className={styles.panel}>
              <h3>Встретить гостей конференции</h3>
              <p>Помогите проверить билеты и подсказать дорогу к залу. Смена — 23 октября, с 10:00 до 14:00.</p>
              <Link className={styles.primary} href="/volunteer">Посмотреть волонтёрские задачи</Link>
            </article>
          </EventSection>
        </>
      )}

      <EventSection id="organizers" title="Организаторы"><People items={organizers} team /></EventSection>

      <EventSection id="partners" title="Партнёры">
        <p className={styles.sectionCopy}>{past ? 'Конференция прошла при поддержке Министерства экономического развития и инвестиций Самарской области.' : 'В макете показаны партнёры архивного выпуска.'}</p>
        <div className={styles.partners}>
          {partners.map(partner => (
            <article className={`${styles.panel} ${styles.partner}`} key={partner.name}>
              <Image src={`${conferenceImages}/${partner.logo}.png`} alt="" width={244} height={59} />
              <h3>{partner.name}</h3>
            </article>
          ))}
        </div>
      </EventSection>

      <EventSection id="venue" title="Как добраться">
        <article className={styles.panel}>
          <h3>{conferenceVenue.name}</h3><p>{conferenceVenue.address}</p>
          <ExternalLink href={conferenceVenue.map}>Открыть на карте</ExternalLink>
        </article>
      </EventSection>

      <EventSection id="faq" title="Частые вопросы">
        <div className={`${styles.panel} ${styles.faq}`}>
          {faq.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
        </div>
      </EventSection>

      <EventSection id="materials" title="Материалы встречи">
        <article className={styles.panel}>
          <p>{past ? 'В архиве встречи доступны программа, темы и описания шести выступлений.' : 'После конференции здесь появятся материалы встречи. Темы и описания докладов доступны в расписании.'}</p>
          <a className={styles.textLink} href="#schedule">{past ? 'К программе и описаниям докладов' : 'К программе конференции'} <Arrow /></a>
        </article>
      </EventSection>

      <EventSection id="chat" title="Чат конференции">
        <article className={styles.panel}>
          <p>{past ? 'В чате конференции участники обсуждали программу и обменивались впечатлениями.' : 'Анонсы встречи и новости сообщества — в Telegram SITC.'}</p>
          <ExternalLink href={past ? 'https://t.me/+JWaQCGyn9sNkYzM6' : 'https://t.me/samara_it'}>{past ? 'Открыть чат конференции' : 'Telegram сообщества'}</ExternalLink>
        </article>
      </EventSection>
    </main>
  )
}
