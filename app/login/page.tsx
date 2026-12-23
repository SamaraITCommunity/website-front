import type { Metadata } from 'next'
import { PageHero } from '../../components/content/page-hero'
import { LoginForm } from '../../components/auth/login-form'
import styles from '../../components/auth/login.module.css'
import { TerminalMark } from '../../components/ui/terminal-mark'

export const metadata: Metadata = { title: 'Войти в SITC' }

export default function LoginPage() {
  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />Войти в SITC</h1>
        <p>Войдите, чтобы подать заявку или проверить её статус.</p>
      </PageHero>
      <LoginForm />
    </main>
  )
}
