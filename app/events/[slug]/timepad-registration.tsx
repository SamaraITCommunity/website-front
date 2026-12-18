'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { components } from '../../../lib/api-schema'
import styles from './event-detail.module.css'

export function TimepadRegistration({ registration }: { registration: components['schemas']['Registration'] }) {
  const { timepadEventId, fallbackUrl } = registration
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const widget = useRef<HTMLDivElement>(null)
  const [requested, setRequested] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const container = widget.current
    if (!requested || !container) return

    const loader = document.createElement('script')
    loader.src = 'https://timepad.ru/js/tpwf/loader/min/loader.js'
    loader.charset = 'UTF-8'
    loader.setAttribute('data-timepad-widget-v2', 'event_register')
    loader.setAttribute('data-twf2s-event--id', timepadEventId)
    loader.text = '(function () { return { "display": "iframe", "hidePreloading": true } })();'
    loader.onerror = () => setFailed(true)
    container.append(loader)

    return () => {
      loader.onerror = null
      container.replaceChildren()
    }
  }, [requested, timepadEventId])

  return (
    <>
      <a className={styles.primary} href={fallbackUrl} onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return
        event.preventDefault()
        dialog.current.showModal()
        setRequested(true)
      }}>
        Зарегистрироваться
      </a>
      <dialog className={styles.registration} ref={dialog} aria-labelledby={titleId}>
        <div className={styles.registrationTop}>
          <button type="button" onClick={() => dialog.current?.close()}>Закрыть</button>
        </div>
        <h2 id={titleId}>Регистрация на событие</h2>
        <a href={fallbackUrl} target="_blank" rel="noopener noreferrer">Открыть на Timepad</a>
        {failed && <p role="status">Виджет не загрузился. Воспользуйтесь ссылкой на Timepad.</p>}
        <div ref={widget} />
      </dialog>
    </>
  )
}
