'use client'

import Link from 'next/link'
import { useState } from 'react'
import { formatDate, shortDate } from '../../lib/event-date'
import { taskDuration, taskTarget, taskTargets, type VolunteerTaskCard } from '../../lib/volunteer'
import { Arrow } from '../arrow'
import { EventFilter } from '../events/event-filter'
import shared from '../site.module.css'
import styles from './volunteer.module.css'

function taskFormat(task: VolunteerTaskCard) {
  if (task.format === 'online') return 'Онлайн'
  if (task.format === 'offline') return 'Офлайн'
  return 'Проект'
}

export function VolunteerList({ tasks }: { tasks: readonly VolunteerTaskCard[] }) {
  const [target, setTarget] = useState('')
  const [skill, setSkill] = useState('')
  const targets = [...new Map(tasks.flatMap(taskTargets))]
  const skills = [...new Map(tasks.flatMap(task => task.skills.map(item => [item.id, item.label] as const)))]
  const visible = tasks.filter(task =>
    (!target || taskTargets(task).some(([id]) => id === target))
    && (!skill || task.skills.some(item => item.id === skill)),
  )

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Фильтры волонтёрских задач">
        <EventFilter label="Событие или проект" allLabel="Событие или проект" value={target} onChange={setTarget} options={targets} />
        <EventFilter label="Навыки" allLabel="Навыки" value={skill} onChange={setSkill} options={skills.map(([id, label]) => [id, label.charAt(0).toUpperCase() + label.slice(1)])} />
      </div>
      {visible.length ? (
        <div className={styles.grid} role="region" aria-label="Волонтёрские задачи">
          {visible.map(task => (
            <article key={task.id} className={`${shared.card} ${shared.event} ${shared.eventListing}`}>
              <div className={shared.eventTop}>
                <span className={shared.tag}>{taskFormat(task)}</span>
                <span>до {formatDate(task.deadlineAt, shortDate)}</span>
              </div>
              <h2 className={styles.cardTitle}>{task.title}</h2>
              <p>{[taskTarget(task)?.[1], taskDuration(task.estimatedMinutes), ...task.skills.map(({ label }) => label.charAt(0).toUpperCase() + label.slice(1))].filter(Boolean).join(' · ')}</p>
              <div className={shared.eventLink}><Link href={`/volunteer/${task.id}`}>Подробнее <Arrow /></Link></div>
            </article>
          ))}
        </div>
      ) : <p className={styles.empty} role="status">{tasks.length ? 'По выбранным фильтрам задач нет.' : 'Открытых задач пока нет.'}</p>}
    </>
  )
}
