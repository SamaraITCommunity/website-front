'use client'

import { useSearchParams } from 'next/navigation'
import { loginReturnPath } from '../../lib/return-path'

import { setAccount } from '../../lib/account'
import { api } from '../../lib/api'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { components } from '../../lib/api-schema'
import { PageHero } from '../content/page-hero'
import { PasswordField } from './credential-fields'
import styles from './login.module.css'
import { TerminalMark } from '../ui/terminal-mark'
import { useCredentialValidation } from './use-credential-validation'
import { MailMark } from '../ui/mail-mark'
import shared from '../../styles/site.module.css'

export function ResetPasswordForm() {
  const query = useSearchParams()
  const returnTo = loginReturnPath(query.get('returnTo'))
  const token = query.get('token')
  const requestPending = useRef(false)
  const doneTitle = useRef<HTMLHeadingElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [linkError, setLinkError] = useState(!token)
  const [done, setDone] = useState(false)
  const validation = useCredentialValidation('reset')
  const returnQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''

  useEffect(() => {
    if (done) doneTitle.current?.focus()
  }, [done])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || requestPending.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setError(null)
    if (!validation.validate(form, fields)) return

    requestPending.current = true
    setPending(true)
    try {
      const response = await api.post('/auth/password/reset', { token, newPassword: fields.get('password') })
      if (response.status >= 300) {
        const problem: components['schemas']['ApiError'] = response.data
        if (problem.code === 'TOKEN_INVALID' || problem.code === 'TOKEN_EXPIRED_OR_USED') {
          setLinkError(true)
          setError(problem.message)
        } else if (!validation.applyServerErrors(form, { password: problem.fields?.newPassword ?? [] })) {
          setError(problem.message)
        }
        return
      }
      setAccount(null)
      form.reset()
      setDone(true)
    } catch {
      setError('Не удалось сохранить пароль. Попробуйте ещё раз.')
    } finally {
      requestPending.current = false
      setPending(false)
    }
  }

  return (
    <main className={styles.main}>
      <PageHero>
        {done ? (
          <>
            <h1 ref={doneTitle} tabIndex={-1}><MailMark />Проверка завершена</h1>
            <p>Пароль изменён.</p>
          </>
        ) : (
          <>
            <h1><TerminalMark />Установить новый пароль</h1>
            <p>Придумайте пароль из 8 или более символов.</p>
          </>
        )}
      </PageHero>
      {(error || linkError) && (
        <div className={styles.notice} role="alert">
          <span>{linkError ? 'Проверьте ссылку' : 'Проверьте данные'}</span>
          <p>{error ?? 'Ссылка для смены пароля недействительна.'}</p>
          {linkError && <Link className={styles.inlineAction} href={`/forgot-password${returnQuery}`}>Запросить новую ссылку</Link>}
        </div>
      )}
      {done ? (
        <div className={styles.form}><Link className={`${shared.primary} ${styles.submit}`} href={`/login${returnQuery}`}>Вернуться ко входу</Link></div>
      ) : !linkError && (
        <form className={styles.form} noValidate onSubmit={submit} onChange={validation.onChange} onBlur={validation.onBlur} aria-busy={pending}>
          <PasswordField name="password" label="Новый пароль" placeholder="Не менее 8 символов" newPassword error={validation.errors.password} />
          <PasswordField name="confirmPassword" label="Повторите пароль" placeholder="Введите пароль ещё раз" newPassword error={validation.errors.confirmPassword} />
          <button type="submit" className={`${shared.primary} ${styles.submit}`} disabled={pending}>{pending ? 'Сохраняем…' : 'Сохранить пароль'}</button>
        </form>
      )}
    </main>
  )
}
