'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import type { components } from '../../lib/api-schema'
import { saveDemoAccount } from '../../lib/demo-account'
import { PageHero } from '../content/page-hero'
import styles from './login.module.css'
import { TerminalMark } from '../ui/terminal-mark'
import { MailMark } from '../ui/mail-mark'
import shared from '../../styles/site.module.css'

export function VerifyEmailView({ token, email }: { token: string | null; email: string | null }) {
  const router = useRouter()
  const request = useRef(false)
  const [pending, setPending] = useState(false)
  const [resent, setResent] = useState(false)
  const [error, setError] = useState(token ? '' : 'Ссылка для подтверждения почты недействительна.')
  const [linkFailed, setLinkFailed] = useState(!token)

  async function verify() {
    if (!token || request.current) return
    request.current = true
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/v1/auth/email/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      if (!response.ok) {
        const problem = await response.json() as components['schemas']['ApiError']
        setLinkFailed(problem.code === 'TOKEN_INVALID' || problem.code === 'TOKEN_EXPIRED_OR_USED')
        setError(problem.message)
        return
      }
      const result = await response.json() as components['schemas']['AuthResult']
      saveDemoAccount(result.user)
      router.replace(result.returnTo ?? '/profile')
    } catch {
      setError('Не удалось подтвердить почту. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  async function resend() {
    if (!email || request.current) return
    request.current = true
    setPending(true)
    try {
      const response = await fetch('/api/v1/auth/email/resend', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!response.ok) throw new Error('Resend failed')
      setResent(true)
    } catch {
      setError('Не удалось запросить новую ссылку. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  return (
    <main className={styles.main}>
      <PageHero>
        <h1>{linkFailed ? <TerminalMark /> : <MailMark />}Подтвердите почту</h1>
        <p>Подтвердите адрес, чтобы активировать демоаккаунт SITC.</p>
      </PageHero>
      {error && <div className={styles.notice} role="alert"><span>Проверьте ссылку</span><p>{error}</p></div>}
      <div className={styles.form} aria-busy={pending}>
        {!linkFailed ? (
          <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={verify} disabled={pending}>Подтвердить почту</button>
        ) : email ? (
          <>
            <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={resend} disabled={pending}>Запросить новую ссылку</button>
            {resent && <a href="/verify-email/demo">Открыть новую демоссылку</a>}
          </>
        ) : <Link className={`${shared.primary} ${styles.submit}`} href="/register">Начать регистрацию заново</Link>}
        <Link href="/login">Вернуться ко входу</Link>
      </div>
    </main>
  )
}
