'use client'

import { taskPath } from '../../../lib/static-path'
import { redirect, useSearchParams } from 'next/navigation'
import { useContent } from '../../../lib/use-content'
import { ServiceNotice } from '../../../components/layout/service-notice'
import { getTask } from '../../../lib/content'
import Link from 'next/link'
import { formatDate } from '../../../lib/event-date'
import { approximateTaskDuration, taskTarget } from '../../../lib/volunteer'
import { Arrow } from '../../../components/ui/arrow'
import { HeadingMotif } from '../../../components/ui/heading-motif'
import shared from '../../../styles/site.module.css'
import { VolunteerHero } from '../../../components/volunteer/volunteer-hero'
import styles from '../../../components/volunteer/volunteer.module.css'

const shiftTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Samara' })
const slots = new Intl.PluralRules('ru-RU')


export default function VolunteerTaskPage() {
  const id = useSearchParams().get('id')
  if (!id || id === '.' || id === '..') redirect('/404')
  return <Detail key={id} id={id} />
}

function Detail({ id }: { id: string }) {
  const { data: task, retry } = useContent(getTask, id)
  if (task === undefined) return <main className="unavailable"><h1>Задача волонтёра</h1></main>
  if (!task) return (
    <>
      <ServiceNotice retry={retry} message="Не удалось загрузить описание задачи." />
      <main className="unavailable">
        <h1>Задача волонтёра</h1>
        <Link href="/volunteer">Все задачи →</Link>
      </main>
    </>
  )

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
          {task.applicationStatus === 'open' && <Link className={`${shared.primary} ${styles.applyButton}`} href={taskPath(task.id, true)}>Откликнуться</Link>}
        </section>
      </div>
    </main>
  )
}
