'use client'


import { api } from '../../lib/api'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import type { components } from '../../lib/api-schema'
import { setAccount, validAccount } from '../../lib/account'
import { PageHero } from '../content/page-hero'
import styles from './login.module.css'
import { TerminalMark } from '../ui/terminal-mark'
import { MailMark } from '../ui/mail-mark'
import shared from '../../styles/site.module.css'

export function VerifyEmailView() {
  const query = useSearchParams()
  const token = query.get('token')
  const router = useRouter()
  const [email, setEmail] = useState('')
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
      const response = await api.post('/auth/email/verify', { token })
      if (response.status >= 300) {
        const problem = response.data as components['schemas']['ApiError']
        setLinkFailed(problem.code === 'TOKEN_INVALID' || problem.code === 'TOKEN_EXPIRED_OR_USED')
        setError(problem.message)
        return
      }
      const result = response.data as components['schemas']['AuthResult']
      if (!validAccount(result?.user)) throw new Error("Invalid account")
      setAccount(result.user)
      router.replace(result.returnTo ?? '/profile')
    } catch {
      setError('Не удалось подтвердить почту. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  async function resend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email || request.current) return
    request.current = true
    setPending(true)
    try {
      const response = await api.post('/auth/email/resend', { email })
      if (response.status >= 300) throw new Error('Resend failed')
      setResent(true)
      setError('')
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
        <p>Подтвердите адрес, чтобы активировать аккаунт SITC.</p>
      </PageHero>
      {error && <div className={styles.notice} role="alert"><span>Проверьте ссылку</span><p>{error}</p></div>}
      <div className={styles.form} aria-busy={pending}>
        {!linkFailed ? (
          <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={verify} disabled={pending}>Подтвердить почту</button>
        ) : resent ? <p role="status">Запрос на новую ссылку принят.</p> : (
          <form onSubmit={resend} className={styles.form}>
            <label>Email <input type="email" required value={email} onChange={event => setEmail(event.target.value)} /></label>
            <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>Запросить новую ссылку</button>
          </form>
        )}
        <Link href="/login">Вернуться ко входу</Link>
      </div>
    </main>
  )
}
