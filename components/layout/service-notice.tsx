'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from 'react'
import { retryAccount, useAccountUnavailable } from '../../lib/account'
import styles from './service-notice.module.css'

type PageError = { text: string; retry?: () => void }
const PageNotice = createContext<(error: PageError | null) => void>(() => {})

export function ServiceNotice({ message, retry }: { message?: string; retry?: () => void }) {
  const setMessage = useContext(PageNotice)
  useEffect(() => {
    if (!message) return
    setMessage({ text: message, retry })
    return () => setMessage(null)
  }, [message, retry, setMessage])
  return null
}

type Notice = PageError & { source: 'page' | 'account' | 'request' }

export function NoticeProvider({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/$/, '')
  const unavailable = useAccountUnavailable()
  const needsAccount = path === '/profile' || path.startsWith('/profile/')
    || path === '/speaker/apply' || path === '/volunteer/apply'
  const [accountDismissed, setAccountDismissed] = useState(false)
  const [page, setPage] = useState<PageError | null>(null)
  const [request, setRequest] = useState('')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!unavailable) setAccountDismissed(false)
  }, [unavailable])

  useEffect(() => {
    setRequest('')
    setDismissed(false)
    function change(event: Event) {
      const text = (event as CustomEvent<string>).detail
      setRequest(text)
      if (text) setDismissed(false)
    }
    window.addEventListener('sitc:request', change)
    return () => window.removeEventListener('sitc:request', change)
  }, [path])

  const notice: Notice | null = request ? { source: 'request', text: request }
    : page ? { source: 'page', ...page }
    : needsAccount && unavailable && !accountDismissed ? { source: 'account', text: 'Личный кабинет временно недоступен.' }
    : null

  return (
    <PageNotice.Provider value={setPage}>
      {!dismissed && notice && (
        <Toast key={notice.text} notice={notice} onDismiss={() => {
          if (notice.source === 'account') setAccountDismissed(true)
          else setDismissed(true)
        }} />
      )}
      {children}
    </PageNotice.Provider>
  )
}

function Toast({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  const [pending, start] = useTransition()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (pending || hovered || focused) return
    const timeout = window.setTimeout(onDismiss, 10000)
    return () => window.clearTimeout(timeout)
  }, [pending, hovered, focused, onDismiss])

  return (
    <aside className={styles.toast}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      onKeyDown={event => { if (event.key === 'Escape') onDismiss() }}>
      <span className={styles.icon} aria-hidden="true">!</span>
      <div>
        <p role="alert">{notice.text}</p>
        {notice.source !== 'request' && (
          <button type="button" className={styles.retry} disabled={pending} onClick={() => start(async () => {
            if (notice.retry) notice.retry()
            if (notice.source === 'account') await retryAccount()
          })}>{pending ? 'Обновляем…' : 'Обновить'}</button>
        )}
      </div>
      <button type="button" className={styles.close} aria-label="Скрыть сообщение" onClick={onDismiss}>×</button>
    </aside>
  )
}
