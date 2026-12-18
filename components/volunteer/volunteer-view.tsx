'use client'

import type { ReactNode } from 'react'
import { useContent } from '../../lib/use-content'
import { ServiceNotice } from '../layout/service-notice'
import { getTasks } from '../../lib/content'
import { VolunteerHero } from '../volunteer/volunteer-hero'
import { VolunteerList } from '../volunteer/volunteer-list'
import styles from '../volunteer/volunteer.module.css'


function Intro({ children }: { children?: ReactNode }) {
  return (
    <main className={styles.main}>
      <VolunteerHero title="Волонтёрам">Выберите задачу и помогите команде провести встречу.</VolunteerHero>
      <p className={styles.intro}>Помогая на встречах, вы знакомитесь с сообществом и пробуете себя в организации мероприятий. Выберите задачу по навыкам.</p>
      {children}
    </main>
  )
}

export function VolunteerView() {
  const { data, retry } = useContent(getTasks)
  if (data === undefined) return <Intro />
  const { items, incomplete } = data ?? { items: [], incomplete: true }
  const message = incomplete ? 'Не удалось загрузить все волонтёрские задачи.' : ''
  return (
    <>
      <ServiceNotice retry={retry} message={message} />
      <Intro>
        {(!incomplete || items.length > 0) && <VolunteerList tasks={items} />}
      </Intro>
    </>
  )
}
