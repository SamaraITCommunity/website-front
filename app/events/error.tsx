'use client'

import styles from './events.module.css'

export default function EventsError({ reset }: { reset: () => void }) {
  return (
    <main className={styles.main}>
      <p className={styles.empty} role="alert">События временно недоступны.</p>
      <button type="button" className={styles.control} onClick={reset}>Повторить</button>
    </main>
  )
}
