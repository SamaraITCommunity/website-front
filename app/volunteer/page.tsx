import type { Metadata } from 'next'
import { fetchVolunteerTasks } from '../../lib/volunteer-api'
import { VolunteerHero } from './volunteer-hero'
import { VolunteerList } from './volunteer-list'
import styles from './volunteer.module.css'

export const metadata: Metadata = { title: 'Волонтёрам · SITC' }

export default async function VolunteerPage() {
  const tasks = await fetchVolunteerTasks()
  return (
    <main className={styles.main}>
      <VolunteerHero title="Волонтёрам">Выберите задачу и помогите команде провести встречу.</VolunteerHero>
      <p className={styles.intro}>Помогая на встречах, вы знакомитесь с сообществом и пробуете себя в организации мероприятий. Выберите задачу по навыкам.</p>
      <VolunteerList tasks={tasks} />
    </main>
  )
}
