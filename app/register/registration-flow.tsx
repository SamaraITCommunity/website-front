'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { emailError } from '../../lib/auth-validation'
import { accountRequest } from '../../lib/account-api'
import type { components } from '../../lib/api-schema'
import { PageHero } from '../page-hero'
import { EmailField, PasswordField } from '../login/credential-fields'
import styles from '../login/login.module.css'
import { TerminalMark } from '../login/terminal-mark'
import { useCredentialValidation } from '../login/use-credential-validation'
import shared from '../site.module.css'
import { MailMark } from './mail-mark'

export function RegistrationFlow({ returnTo }: { returnTo: string | null }) {
  const requestPending = useRef(false)
  const confirmationTitle = useRef<HTMLHeadingElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [correcting, setCorrecting] = useState(false)
  const [correctionError, setCorrectionError] = useState('')
  const [resent, setResent] = useState(false)
  const validation = useCredentialValidation('register')
  const returnQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''

  useEffect(() => {
    if (confirming) confirmationTitle.current?.focus()
  }, [confirming])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requestPending.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    setError(null)
    if (!validation.validate(form, data)) return

    const address = String(data.get('email')).trim()
    requestPending.current = true
    setPending(true)
    try {
      const response = await accountRequest('/api/v1/auth/register', 'POST', {
        email: address, password: data.get('password'), returnTo: returnTo ?? undefined,
      })
      if (!response.ok) {
        const problem: components['schemas']['ApiError'] = await response.json()
        if (!validation.applyServerErrors(form, problem.fields)) setError(problem.message)
        return
      }
      form.reset()
      validation.reset()
      setEmail(address)
      setConfirming(true)
    } catch {
      setError('Не удалось продолжить регистрацию. Попробуйте ещё раз.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  async function correct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (requestPending.current) return
    const form = event.currentTarget
    const address = String(new FormData(form).get('email')).trim()
    const invalid = emailError(address)
    if (invalid) {
      setCorrectionError(invalid)
      form.querySelector('input')?.focus()
      return
    }

    requestPending.current = true
    setPending(true)
    setError(null)
    setCorrectionError('')
    try {
      const response = await accountRequest('/api/v1/auth/email/correction', 'POST', { newEmail: address })
      if (!response.ok) {
        const problem = await response.json() as components['schemas']['ApiError']
        if (problem.code === 'REGISTRATION_CONTEXT_EXPIRED') {
          setConfirming(false)
          setCorrecting(false)
        }
        setError(problem.message)
        return
      }
      setEmail(address)
      setCorrecting(false)
      setConfirming(true)
    } catch {
      setError('Не удалось изменить адрес. Попробуйте ещё раз.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  async function resend() {
    if (requestPending.current) return
    requestPending.current = true
    setPending(true)
    setError(null)
    setResent(false)
    try {
      const response = await accountRequest('/api/v1/auth/email/resend', 'POST', { email })
      if (!response.ok) throw new Error('Resend failed')
      setResent(true)
    } catch {
      setError('Не удалось повторить запрос. Попробуйте ещё раз.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  return (
    <main className={styles.main}>
      <PageHero>
        {confirming ? (
          <>
            <h1 ref={confirmationTitle} tabIndex={-1}><MailMark />Проверьте почту</h1>
            <p>Откройте ссылку подтверждения из письма на {email}.</p>
          </>
        ) : correcting ? (
          <>
            <h1><TerminalMark />Изменить почту</h1>
            <p>Укажите новый адрес для подтверждения регистрации.</p>
          </>
        ) : (
          <>
            <h1><TerminalMark />Создать аккаунт</h1>
            <p>Аккаунт нужен для заявок спикера и волонтёра.</p>
          </>
        )}
      </PageHero>
      {error && <div className={styles.notice} role="alert"><span>Проверьте данные</span><p>{error}</p></div>}
      {confirming ? (
        <div className={styles.form} aria-busy={pending}>
          <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={resend} disabled={pending}>Отправить письмо ещё раз</button>
          <button type="button" className={styles.inlineAction} disabled={pending} onClick={() => {
            setConfirming(false)
            setCorrecting(true)
            setResent(false)
            setError(null)
          }}>Изменить адрес</button>
          {resent && <p role="status">Запрос на отправку письма принят.</p>}
        </div>
      ) : correcting ? (
        <form className={styles.form} noValidate onSubmit={correct} onChange={() => setCorrectionError('')} aria-busy={pending}>
          <EmailField label="Новый email" placeholder="new@example.com" error={correctionError} defaultValue={email} />
          <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>Подтвердить по почте</button>
          <button type="button" className={styles.inlineAction} disabled={pending} onClick={() => {
            setCorrecting(false)
            setConfirming(true)
            setError(null)
          }}>Вернуться к подтверждению</button>
        </form>
      ) : (
        <form method="post" className={styles.form} noValidate onSubmit={submit} onChange={validation.onChange} onBlur={validation.onBlur} aria-busy={pending}>
          <EmailField error={validation.errors.email} defaultValue={email} />
          <PasswordField name="password" label="Пароль" placeholder="Не менее 8 символов" newPassword error={validation.errors.password} />
          <PasswordField name="confirmPassword" label="Повторите пароль" placeholder="Введите пароль ещё раз" newPassword error={validation.errors.confirmPassword} />
          <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>{pending ? 'Создаём аккаунт…' : 'Создать аккаунт'}</button>
          <Link href={`/login${returnQuery}`}>Уже есть аккаунт? Войти</Link>
        </form>
      )}
    </main>
  )
}
