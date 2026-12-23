'use client'


import { api, checked } from '../../lib/api'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { setAccount, useAccount, useAccountUnavailable, type Account } from '../../lib/account'
import { emailError } from '../../lib/auth-validation'
import { Arrow } from '../ui/arrow'
import { PageHero } from '../content/page-hero'
import { HeadingMotif } from '../ui/heading-motif'
import { EmailField, PasswordField } from '../auth/credential-fields'
import formStyles from '../auth/login.module.css'
import { TerminalMark } from '../ui/terminal-mark'
import { MailMark } from '../ui/mail-mark'
import shared from '../../styles/site.module.css'
import { AccountNav } from './account-nav'
import profileStyles from './profile.module.css'
import styles from './settings.module.css'

const settingsPath = '/profile/settings'
const loginUrl = `/login?returnTo=${encodeURIComponent(settingsPath)}`

function DeleteAccount({ onDelete }: { onDelete: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const request = useRef(false)
  const titleId = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  function close() {
    if (request.current) return
    dialog.current?.close()
    trigger.current?.focus()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const form = event.currentTarget
    const password = new FormData(form).get('password')
    const invalid = (message: string) => {
      setError(message)
      form.querySelector('input')?.focus()
    }
    if (!password) return invalid('Введите текущий пароль.')

    request.current = true
    setPending(true)
    setError('')
    try {
      const response = await api.delete('/me', { data: { currentPassword: password } })
      if (response.status >= 300) {
        const problem = response.data as { message: string }
        invalid(problem.message)
        return
      }
      dialog.current?.close()
      onDelete()
    } catch {
      setError('Не удалось удалить аккаунт. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  return (
    <>
      <button type="button" ref={trigger} className={`${styles.textButton} ${styles.danger}`} onClick={() => {
        setError('')
        setVersion(value => value + 1)
        dialog.current?.showModal()
      }}>Удалить аккаунт</button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); close() }}>
        <form className={formStyles.form} noValidate onSubmit={submit} onChange={() => { if (error) setError('') }}>
          <h2 id={titleId}>Удалить аккаунт?</h2>
          <p>Аккаунт будет удалён, все сессии завершатся, а заявки будут отменены. Подтвердите действие текущим паролем.</p>
          <PasswordField key={version} name="password" label="Текущий пароль" placeholder="Введите пароль" error={error} />
          <div className={styles.actions}>
            <button type="submit" className={styles.deleteButton} disabled={pending}>Удалить аккаунт</button>
            <button type="button" className={styles.textButton} onClick={close} disabled={pending}>Отмена</button>
          </div>
        </form>
      </dialog>
    </>
  )
}

function AccountSettings({ account, token }: { account: Account; token?: string }) {
  const router = useRouter()
  const [view, setView] = useState<'settings' | 'email' | 'email-confirm' | 'password'>('settings')
  const [newAddress, setNewAddress] = useState('')
  const [error, setError] = useState('')

  function changeView(next: typeof view) {
    setError('')
    setView(next)
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = String(new FormData(form).get('email') ?? '').trim()
    const problem = emailError(email) ?? (email.toLowerCase() === account.email.toLowerCase() ? 'Укажите новый адрес.' : '')
    if (problem) {
      setError(problem)
      form.querySelector('input')?.focus()
      return
    }
    if (!await send('/me/email-change', { newEmail: email })) return
    setNewAddress(email)
    changeView('email-confirm')
  }

  const sending = useRef(false)
  async function send(path: string, data?: object) {
    if (sending.current) return false
    sending.current = true
    try {
      checked(await api.post(path, data))
      return true
    } catch {
      setError('Не удалось выполнить запрос. Попробуйте ещё раз.')
      return false
    } finally {
      sending.current = false
    }
  }

  async function confirmAddress() {
    if (!token || !await send('/me/email-change/confirm', { token })) return
    window.location.replace(settingsPath)
  }

  const title = view === 'email' ? 'Изменить почту' : view === 'settings' ? 'Настройки аккаунта' : 'Проверьте почту'
  const description = view === 'email' ? 'Отправим ссылку для подтверждения на новый адрес.'
    : view === 'email-confirm' ? `Подтверждение для ${newAddress}.`
    : view === 'password' ? 'Ссылка для смены пароля запрошена.'
    : 'Управляйте почтой и паролем аккаунта.'

  return (
    <main className={`${profileStyles.main} ${formStyles.main}`}>
      <PageHero>
        <h1>{view === 'email-confirm' || view === 'password' ? <MailMark /> : <TerminalMark />}{title}</h1>
        <p>{description}</p>
      </PageHero>
      {view === 'settings' ? (
        <>
          <AccountNav active="settings" />
          {token && <button type="button" className={shared.primary} onClick={confirmAddress}>Подтвердить изменение почты</button>}
          {error && <p role="alert">{error}</p>}
          <div className={styles.grid}>
            <section className={styles.panel}>
              <h2><HeadingMotif />Почта аккаунта</h2>
              <p>{account.email}</p>
              <button type="button" className={styles.textButton} onClick={() => { setNewAddress(''); changeView('email') }}>Изменить почту <Arrow /></button>
            </section>
            <section className={styles.panel}>
              <h2><HeadingMotif />Пароль</h2>
              <p>Для смены пароля отправим ссылку на вашу почту.</p>
              <button type="button" className={styles.textButton} onClick={async () => { if (await send('/me/password/change-request')) changeView('password') }}>Изменить пароль <Arrow /></button>
            </section>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.textButton} onClick={async () => { if (await send('/auth/logout')) { setAccount(null); router.replace('/login') } }}>Выйти</button>
            <DeleteAccount onDelete={() => { setAccount(null); router.replace('/login') }} />
          </div>
        </>
      ) : view === 'email' ? (
        <form className={formStyles.form} noValidate onSubmit={submitEmail} onChange={() => { if (error) setError('') }}>
          <EmailField label="Новый email" placeholder="new@example.com" error={error} defaultValue={newAddress} />
          <button type="submit" className={`${shared.primary} ${formStyles.submit}`}>Подтвердить по почте</button>
          <button type="button" className={styles.textButton} onClick={() => changeView('settings')}>Вернуться к настройкам</button>
        </form>
      ) : (
        <div className={formStyles.form}>
          <button type="button" className={styles.textButton} onClick={() => changeView('settings')}>Вернуться к настройкам</button>
        </div>
      )}
    </main>
  )
}

export function SettingsView() {
  const query = useSearchParams()
  const token = query.get('token') ?? undefined
  const account = useAccount()
  const unavailable = useAccountUnavailable()
  if (account) return <AccountSettings account={account} token={token} />

  return (
    <main className={`${profileStyles.main} ${formStyles.main}`}>
      <PageHero>
        <h1><TerminalMark />Настройки аккаунта</h1>
        <p>{unavailable ? 'Не удалось проверить сессию. Обновите данные позже.' : account === undefined ? 'Проверяем сессию…' : 'Войдите, чтобы открыть настройки.'}</p>
      </PageHero>
      <div className={formStyles.form}><Link className={`${shared.primary} ${formStyles.submit}`} href={loginUrl}>Войти</Link></div>
    </main>
  )
}
