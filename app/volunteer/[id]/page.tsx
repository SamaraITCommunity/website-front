import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate } from '../../../lib/event-date'
import { approximateTaskDuration, taskTarget, volunteerTasks } from '../../../lib/volunteer'
import { Arrow } from '../../../components/ui/arrow'
import { HeadingMotif } from '../../../components/ui/heading-motif'
import shared from '../../../styles/site.module.css'
import { VolunteerHero } from '../../../components/volunteer/volunteer-hero'
import styles from '../../../components/volunteer/volunteer.module.css'

const shiftTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Samara' })
const slots = new Intl.PluralRules('ru-RU')

export function generateStaticParams() {
  return volunteerTasks.map(task => ({ id: task.id }))
}

export default async function VolunteerTaskPage({ params }: PageProps<'/volunteer/[id]'>) {
  const { id } = await params
  const task = volunteerTasks.find(task => task.id === id)
  if (!task) notFound()

  const target = taskTarget(task)?.[1]
  const startsAt = task.shiftStartsAt
  const endsAt = task.shiftEndsAt
  const shiftDate = startsAt && formatDate(startsAt)
  const shiftHours = startsAt && [
    shiftTime.format(new Date(startsAt)),
    endsAt && shiftTime.format(new Date(endsAt)),
  ].filter(Boolean).join('–')
  const shift = shiftDate && `${shiftDate}, ${shiftHours}`
  const count = slots.select(task.remainingSlots)
  const duration = approximateTaskDuration(task.estimatedMinutes)
  const contact = task.publicContact

  return (
    <main className={styles.main}>
      <VolunteerHero title={task.title}>
        {[target, shiftDate, shiftHours].filter(Boolean).join(' · ')}
      </VolunteerHero>
      <div className={styles.detailGrid}>
        <section className={styles.panel}>
          <h2><HeadingMotif />Что предстоит делать</h2>
          <p>{task.description}</p>
          {task.conditions && <p className={styles.conditions}>{task.conditions}</p>}
        </section>
        <section className={styles.panel}>
          <span className={shared.tag}>{task.remainingSlots} {count === 'one' ? 'место' : count === 'few' ? 'места' : 'мест'}</span>
          <h2><HeadingMotif />Условия задачи</h2>
          <ul>
            {target && <li>{task.event ? 'Событие' : 'Проект'} · {target}</li>}
            <li>Срок отклика · {formatDate(task.deadlineAt)}</li>
            {shift && <li>Смена · {shift}</li>}
            {duration && <li>Занятость · {duration}</li>}
            {contact?.name && <li>Координатор · {contact.name}</li>}
          </ul>
          {contact?.email && <a className={styles.textLink} href={`mailto:${contact.email}`}>Связаться с координатором <Arrow /></a>}
          {task.applicationStatus === 'open' && <Link className={`${shared.primary} ${styles.applyButton}`} href={`/volunteer/${task.id}/apply`}>Откликнуться</Link>}
        </section>
      </div>
    </main>
  )
}
