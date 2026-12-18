import type { ReactNode } from 'react'
import styles from './page-hero.module.css'

export function PageHero({ children }: { children: ReactNode }) {
  return <section className={styles.hero}>{children}</section>
}
