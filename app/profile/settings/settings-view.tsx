'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useRef, useState, useSyncExternalStore } from 'react'
import { endAccount, useAccount } from '../../../lib/account'
import { accountRequest } from '../../../lib/account-api'
import { PageHero } from '../../page-hero'
import { HeadingMotif } from '../../heading-motif'
import formStyles from '../../login/login.module.css'
import { TerminalMark } from '../../login/terminal-mark'
import shared from '../../site.module.css'
import { AccountNav } from '../account-nav'
import profileStyles from '../profile.module.css'
import styles from './settings.module.css'

function subscribeToEmailChangeLink(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

function emailChangeToken() {
  return new URLSearchParams(window.location.hash.slice(1)).get('email-change')
}

export function SettingsView() {
  const account = useAccount()
  const router = useRouter()
  const request = useRef(false)
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [passwordPending, setPasswordPending] = useState(false)
  const [notice, setNotice] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailPending, setEmailPending] = useState(false)
  const token = useSyncExternalStore(subscribeToEmailChangeLink, emailChangeToken, () => null)

  async function changeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    request.current = true
    setEmailPending(true)
    setError('')
    setNotice('')
    try {
      const path = token === null ? '/api/v1/me/email-change' : '/api/v1/me/email-change/confirm'
      const response = await accountRequest(path, 'POST', token === null ? { newEmail } : { token })
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        const fieldError = problem?.fields?.newEmail?.[0]
        setError(fieldError ?? problem?.message ?? 'Не удалось изменить адрес. Попробуйте ещё раз.')
        return
      }
      if (token !== null) {
        window.location.replace('/profile/settings')
        return
      }
      setNotice('На новый адрес отправлена ссылка. Подтвердите её в браузере, где вы вошли в аккаунт. Ссылка действует 30 минут.')
    } catch {
      setError('Не удалось изменить адрес. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setEmailPending(false)
    }
  }

  async function changePassword() {
    if (request.current) return
    request.current = true
    setPasswordPending(true)
    setError('')
    setNotice('')
    try {
      const response = await accountRequest('/api/v1/me/password/change-request', 'POST')
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        setError(problem?.message ?? 'Не удалось отправить ссылку. Попробуйте ещё раз.')
        return
      }
      setNotice('Ссылка для смены пароля отправлена на почту аккаунта. Она действует 30 минут.')
    } catch {
      setError('Не удалось отправить ссылку. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPasswordPending(false)
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const form = event.currentTarget
    const currentPassword = new FormData(form).get('currentPassword')
    request.current = true
    setDeletePending(true)
    setDeleteError('')
    try {
      const response = await accountRequest('/api/v1/me', 'DELETE', { currentPassword })
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        setDeleteError(problem?.fields?.currentPassword?.[0] ?? problem?.message ?? 'Не удалось удалить аккаунт. Попробуйте ещё раз.')
        return
      }
      form.reset()
      deleteDialog.current?.close()
      endAccount()
      router.replace('/login')
    } catch {
      setDeleteError('Не удалось удалить аккаунт. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setDeletePending(false)
    }
  }

  async function logout() {
    if (request.current) return
    request.current = true
    setPending(true)
    setError('')
    try {
      const response = await accountRequest('/api/v1/auth/logout', 'POST')
      if (!response.ok && response.status !== 401) throw new Error('Logout failed')
      endAccount()
      router.replace('/login')
    } catch {
      setError('Не удалось выйти. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setPending(false)
    }
  }

  return (
    <main className={`${profileStyles.main} ${formStyles.main}`}>
      <PageHero><h1><TerminalMark />Настройки аккаунта</h1></PageHero>
      {account ? (
        <>
          <AccountNav active="settings" />
          <div className={styles.grid}>
            <section className={styles.panel}>
              <h2><HeadingMotif />Почта аккаунта</h2>
              <p>{account.email}</p>
              <form className={styles.emailForm} onSubmit={changeEmail}>
                {token === null ? (
                  <>
                    <label className={formStyles.field}>
                      <span>Новый email</span>
                      <input type="email" name="newEmail" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} autoComplete="email" maxLength={254} required />
                    </label>
                    <button className={styles.textButton} type="submit" disabled={pending || passwordPending || emailPending}>
                      {emailPending ? 'Отправляем…' : 'Запросить смену почты'}
                    </button>
                  </>
                ) : (
                  <div className={styles.actions}>
                    <button className={styles.textButton} type="submit" disabled={pending || passwordPending || emailPending}>
                      {emailPending ? 'Подтверждаем…' : 'Подтвердить новый email'}
                    </button>
                    <button className={styles.textButton} type="button" disabled={emailPending} onClick={() => window.location.replace('/profile/settings')}>
                      К настройкам без подтверждения
                    </button>
                  </div>
                )}
              </form>
            </section>
            <section className={styles.panel}>
              <h2><HeadingMotif />Пароль</h2>
              <button type="button" className={styles.textButton} onClick={changePassword} disabled={pending || passwordPending || emailPending}>
                {passwordPending ? 'Отправляем…' : 'Запросить смену пароля'}
              </button>
            </section>
          </div>
          {notice && <p className={styles.notice} role="status">{notice}</p>}
          {error && <p className={styles.notice} role="alert">{error}</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.textButton} onClick={logout} disabled={pending || passwordPending || emailPending}>
              {pending ? 'Выходим…' : 'Выйти'}
            </button>
            <button type="button" className={`${styles.textButton} ${styles.danger}`}
              onClick={() => deleteDialog.current?.showModal()} disabled={pending || passwordPending || emailPending}>
              Удалить аккаунт
            </button>
          </div>
          <dialog ref={deleteDialog} className={styles.dialog} aria-labelledby="delete-account-heading"
            onCancel={(event) => { if (deletePending) event.preventDefault() }}
            onClose={() => {
              deleteDialog.current?.querySelector('form')?.reset()
              setDeleteError('')
            }}>
            <form className={styles.panel} onSubmit={deleteAccount}>
              <h2 id="delete-account-heading">Удалить аккаунт</h2>
              <p>Доступ к профилю будет закрыт. Активные заявки будут отменены.</p>
              <label className={formStyles.field}>
                <span>Текущий пароль</span>
                <input type="password" name="currentPassword" autoComplete="current-password" maxLength={128} required disabled={deletePending} />
              </label>
              {deleteError && <p role="alert">{deleteError}</p>}
              <div className={styles.actions}>
                <button type="button" className={styles.textButton} onClick={() => deleteDialog.current?.close()} disabled={deletePending}>
                  Отмена
                </button>
                <button type="submit" className={styles.deleteButton} disabled={deletePending}>
                  {deletePending ? 'Удаляем…' : 'Подтвердить удаление'}
                </button>
              </div>
            </form>
          </dialog>
        </>
      ) : account === undefined ? (
        <p role="status">Загружаем настройки…</p>
      ) : (
        <div className={formStyles.form}>
          {token !== null && <p>Войдите в аккаунт, затем снова откройте ссылку из письма.</p>}
          <Link className={`${shared.primary} ${formStyles.submit}`} href="/login?returnTo=%2Fprofile%2Fsettings">Войти</Link>
        </div>
      )}
    </main>
  )
}
