import type { Metadata } from 'next'
import { volunteerTasks } from '../../lib/volunteer'
import { VolunteerHero } from '../../components/volunteer/volunteer-hero'
import { VolunteerList } from '../../components/volunteer/volunteer-list'
import styles from '../../components/volunteer/volunteer.module.css'

export const metadata: Metadata = { title: 'Волонтёрам · SITC' }

export default function VolunteerPage() {
  return (
    <main className={styles.main}>
      <VolunteerHero title="Волонтёрам">Выберите задачу и помогите команде провести встречу.</VolunteerHero>
      <p className={styles.intro}>Помогая на встречах, вы знакомитесь с сообществом и пробуете себя в организации мероприятий. Выберите задачу по навыкам.</p>
      <VolunteerList tasks={volunteerTasks} />
    </main>
  )
}
