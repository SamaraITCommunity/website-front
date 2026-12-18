'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { components } from '../../lib/api-schema'
import { startAccount } from '../../lib/account'
import { accountRequest } from '../../lib/account-api'
import { emailError } from '../../lib/auth-validation'
import { EmailField } from '../login/credential-fields'
import { PageHero } from '../page-hero'
import styles from '../login/login.module.css'
import { TerminalMark } from '../login/terminal-mark'
import { MailMark } from '../register/mail-mark'
import shared from '../site.module.css'

export function VerifyEmailView({ token }: { token: string | null }) {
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
      const response = await accountRequest('/api/v1/auth/email/verify', 'POST', { token })
      if (!response.ok) {
        const problem = await response.json() as components['schemas']['ApiError']
        setLinkFailed(problem.code === 'TOKEN_INVALID' || problem.code === 'TOKEN_EXPIRED_OR_USED')
        setError(problem.message)
        return
      }
      const result = await response.json() as components['schemas']['AuthResult']
      startAccount(result.user)
      router.replace(result.returnTo ?? '/profile')
    } catch {
      setError('Не удалось подтвердить почту. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim()
    const invalid = emailError(email)
    if (invalid) {
      setError(invalid)
      return
    }
    request.current = true
    setPending(true)
    setError('')
    try {
      const response = await accountRequest('/api/v1/auth/email/resend', 'POST', { email })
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
        <p>Подтвердите адрес, чтобы активировать аккаунт SITC.</p>
      </PageHero>
      {error && <div className={styles.notice} role="alert"><span>Проверьте ссылку</span><p>{error}</p></div>}
      <div className={styles.form} aria-busy={pending}>
        {!linkFailed ? (
          <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={verify} disabled={pending}>Подтвердить почту</button>
        ) : (
          <form onSubmit={resend}>
            <EmailField />
            <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>Запросить новую ссылку</button>
            {resent && <p role="status">Запрос на отправку письма принят.</p>}
          </form>
        )}
        <Link href="/login">Вернуться ко входу</Link>
      </div>
    </main>
  )
}
