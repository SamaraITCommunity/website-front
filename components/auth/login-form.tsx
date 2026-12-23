'use client'

import { loginReturnPath } from '../../lib/return-path'

import { api } from '../../lib/api'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { components } from '../../lib/api-schema'
import { setAccount, validAccount } from '../../lib/account'
import shared from '../../styles/site.module.css'
import { EmailField, PasswordField } from './credential-fields'
import { useCredentialValidation } from './use-credential-validation'
import styles from './login.module.css'

export function LoginForm() {
  const query = useSearchParams()
  const returnTo = loginReturnPath(query.get('returnTo'))
  const router = useRouter()
  const pendingRequest = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldVersion, setFieldVersion] = useState(0)
  const validation = useCredentialValidation('login')
  const returnQuery = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRequest.current) return
    const form = event.currentTarget
    const fields = new FormData(form)
    setError(null)
    if (!validation.validate(form, fields)) return
    pendingRequest.current = true
    setPending(true)

    try {
      const response = await api.post('/auth/login', { email: fields.get('email'), password: fields.get('password'), returnTo: returnTo ?? undefined })
      if (response.status >= 300) {
        const problem: components['schemas']['ApiError'] = response.data
        if (!validation.applyServerErrors(form, problem.fields)) {
          setError(problem.message)
          if (problem.code === 'INVALID_CREDENTIALS') {
            validation.applyServerErrors(form, { email: ['Проверьте email.'], password: ['Проверьте пароль.'] })
          }
        }
        return
      }

      const result: components['schemas']['AuthResult'] = response.data
      form.reset()
      setFieldVersion(version => version + 1)
      validation.reset()
      if (!validAccount(result?.user)) throw new Error("Invalid account")
      setAccount(result.user)
      router.push(returnTo && result.returnTo === returnTo ? returnTo : '/profile')
    } catch {
      setError('Не удалось выполнить вход. Попробуйте ещё раз.')
    } finally {
      pendingRequest.current = false
      setPending(false)
    }
  }

  return (
    <>
      {error && (
        <div className={styles.notice} role="alert" id="login-error">
          <span>Проверьте данные</span>
          <p>{error}</p>
        </div>
      )}
      <form className={styles.form} noValidate onSubmit={submit} onBlur={validation.onBlur} onChange={validation.onChange} aria-busy={pending}>
        <EmailField error={validation.errors.email} />
        <PasswordField key={fieldVersion} name="password" label="Пароль" placeholder="Введите пароль" error={validation.errors.password} />
        <button className={`${shared.primary} ${styles.submit}`} type="submit" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</button>
        <Link href={`/forgot-password${returnQuery}`}>Забыли пароль?</Link>
        <Link href={`/register${returnQuery}`}>Создать аккаунт</Link>
      </form>
    </>
  )
}
