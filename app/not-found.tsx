import type { Metadata } from 'next'
import { MissingRedirect } from '../components/not-found/redirect'
import Link from 'next/link'
import '@fontsource/jersey-10/latin-400.css'
import shared from '../styles/site.module.css'
import styles from '../components/not-found/not-found.module.css'

export const metadata: Metadata = { title: '404 · Страница не найдена · SITC' }

export default function NotFound() {
  return (
    <main className={styles.page}>
      <MissingRedirect />
      <div className={styles.message}>
        <span className={styles.code} aria-hidden="true">404</span>
        <h1>Страница не найдена</h1>
        <Link href="/" className={`${shared.primary} ${styles.home}`}>На главную</Link>
      </div>
    </main>
  )
}
