'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { components } from '../../lib/api-schema'
import { demoResetToken } from '../../lib/password-reset-mock'
import { PageHero } from '../page-hero'
import { EmailField } from '../login/credential-fields'
import styles from '../login/login.module.css'
import { TerminalMark } from '../login/terminal-mark'
import { useCredentialValidation } from '../login/use-credential-validation'
import { MailMark } from '../register/mail-mark'
import shared from '../site.module.css'

export function ForgotPasswordForm({ returnTo }: { returnTo: string | null }) {
  const requestPending = useRef(false)
  const confirmationTitle = useRef<HTMLHeadingElement>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [pending, setPending] = useState(false)
  const [resent, setResent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const validation = useCredentialValidation('forgot')
  const returnQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''
  const resetQuery = new URLSearchParams({ token: demoResetToken, ...(returnTo ? { returnTo } : {}) })

  useEffect(() => {
    if (submittedEmail) confirmationTitle.current?.focus()
  }, [submittedEmail])

  async function send(email: string, form?: HTMLFormElement) {
    if (requestPending.current) return
    requestPending.current = true
    setPending(true)
    setError(null)
    setResent(false)
    try {
      const response = await fetch('/api/v1/auth/password/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!response.ok) {
        const problem: components['schemas']['ApiError'] = await response.json()
        if (!form || !validation.applyServerErrors(form, problem.fields)) setError(problem.message)
        return
      }
      if (form) setSubmittedEmail(email)
      else setResent(true)
    } catch {
      setError('Не удалось отправить запрос. Попробуйте ещё раз.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requestPending.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    setError(null)
    if (validation.validate(form, data)) void send(String(data.get('email')).trim(), form)
  }

  return (
    <main className={styles.main}>
      <PageHero>
        {submittedEmail ? (
          <>
            <h1 ref={confirmationTitle} tabIndex={-1}><MailMark />Проверьте почту</h1>
            <p>Если аккаунт существует, ссылка для смены пароля придёт на указанный email. В деморежиме письмо не отправляется.</p>
          </>
        ) : (
          <>
            <h1><TerminalMark />Восстановить пароль</h1>
            <p>Укажите почту аккаунта. Мы отправим ссылку для смены пароля.</p>
          </>
        )}
      </PageHero>
      {error && <div className={styles.notice} role="alert"><span>Проверьте данные</span><p>{error}</p></div>}
      {submittedEmail ? (
        <div className={styles.form} aria-busy={pending}>
          <Link className={`${shared.primary} ${styles.submit}`} href={`/login${returnQuery}`}>Вернуться ко входу</Link>
          <button type="button" className={styles.inlineAction} onClick={() => void send(submittedEmail)} disabled={pending}>Отправить ссылку ещё раз</button>
          <Link href={`/reset-password?${resetQuery}`}>Открыть демоссылку</Link>
          {resent && <p role="status">Демонстрационный запрос принят. Письмо не отправлено.</p>}
        </div>
      ) : (
        <form className={styles.form} noValidate onSubmit={submit} onChange={validation.onChange} onBlur={validation.onBlur} aria-busy={pending}>
          <EmailField error={validation.errors.email} />
          <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>{pending ? 'Отправляем…' : 'Отправить ссылку'}</button>
          <Link href={`/login${returnQuery}`}>Вернуться ко входу</Link>
        </form>
      )}
    </main>
  )
}
