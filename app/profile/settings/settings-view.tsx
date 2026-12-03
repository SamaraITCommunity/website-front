'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { endDemoAccount, saveDemoAccount, useDemoAccount, type DemoAccount } from '../../../lib/demo-account'
import { demoResetToken } from '../../../lib/password-reset-mock'
import { emailError } from '../../../lib/auth-validation'
import { Arrow } from '../../arrow'
import { PageHero } from '../../page-hero'
import { HeadingMotif } from '../../heading-motif'
import { EmailField, PasswordField } from '../../login/credential-fields'
import formStyles from '../../login/login.module.css'
import { TerminalMark } from '../../login/terminal-mark'
import { MailMark } from '../../register/mail-mark'
import shared from '../../site.module.css'
import { AccountNav } from '../account-nav'
import profileStyles from '../profile.module.css'
import styles from './settings.module.css'

const settingsPath = '/profile/settings'
const loginUrl = `/login?returnTo=${encodeURIComponent(settingsPath)}`
const resetQuery = new URLSearchParams({ token: demoResetToken, returnTo: settingsPath })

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
      const response = await fetch('/api/v1/me', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: password }),
      })
      if (!response.ok) {
        const problem = await response.json() as { message: string }
        invalid(problem.message)
        return
      }
      dialog.current?.close()
      onDelete()
    } catch {
      setError('Не удалось удалить демоаккаунт. Попробуйте ещё раз.')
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
          <p>Данные демоаккаунта в этой вкладке будут удалены. Подтвердите действие текущим паролем.</p>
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

function AccountSettings({ account }: { account: DemoAccount }) {
  const router = useRouter()
  const [view, setView] = useState<'settings' | 'email' | 'email-confirm' | 'password'>('settings')
  const [newAddress, setNewAddress] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function changeView(next: typeof view) {
    setError('')
    setNotice('')
    setView(next)
  }

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = String(new FormData(form).get('email') ?? '').trim()
    const problem = emailError(email) ?? (email.toLowerCase() === account.email.toLowerCase() ? 'Укажите новый адрес.' : '')
    if (problem) {
      setError(problem)
      form.querySelector('input')?.focus()
      return
    }
    setNewAddress(email)
    changeView('email-confirm')
  }

  function confirmEmail() {
    saveDemoAccount({ ...account, email: newAddress })
    setNewAddress('')
    setView('settings')
    setNotice('Почта демоаккаунта обновлена.')
  }

  const title = view === 'email' ? 'Изменить почту' : view === 'settings' ? 'Настройки аккаунта' : 'Проверьте почту'
  const description = view === 'email' ? 'Отправим ссылку для подтверждения на новый адрес.'
    : view === 'email-confirm' ? `Подтверждение для ${newAddress}. В деморежиме письмо не отправляется.`
    : view === 'password' ? 'Ссылка для смены пароля запрошена. В деморежиме письмо не отправляется.'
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
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          <div className={styles.grid}>
            <section className={styles.panel}>
              <h2><HeadingMotif />Почта аккаунта</h2>
              <p>{account.email}</p>
              <button type="button" className={styles.textButton} onClick={() => { setNewAddress(''); changeView('email') }}>Изменить почту <Arrow /></button>
            </section>
            <section className={styles.panel}>
              <h2><HeadingMotif />Пароль</h2>
              <p>Для смены пароля отправим ссылку на вашу почту.</p>
              <button type="button" className={styles.textButton} onClick={() => changeView('password')}>Изменить пароль <Arrow /></button>
            </section>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.textButton} onClick={() => { endDemoAccount(); router.replace('/login') }}>Выйти</button>
            <DeleteAccount onDelete={() => { endDemoAccount({ remove: true }); router.replace('/login') }} />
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
          {view === 'email-confirm'
            ? <button type="button" className={`${shared.primary} ${formStyles.submit}`} onClick={confirmEmail}>Подтвердить в деморежиме</button>
            : <Link className={`${shared.primary} ${formStyles.submit}`} href={`/reset-password?${resetQuery}`}>Открыть демоссылку</Link>}
          <button type="button" className={styles.textButton} onClick={() => changeView('settings')}>Вернуться к настройкам</button>
        </div>
      )}
    </main>
  )
}

export function SettingsView() {
  const account = useDemoAccount()
  if (account) return <AccountSettings account={account} />

  return (
    <main className={`${profileStyles.main} ${formStyles.main}`}>
      <PageHero>
        <h1><TerminalMark />Настройки аккаунта</h1>
        <p>Войдите, чтобы открыть настройки.</p>
      </PageHero>
      <div className={formStyles.form}><Link className={`${shared.primary} ${formStyles.submit}`} href={loginUrl}>Войти</Link></div>
    </main>
  )
}
