'use client'

import { useId, useRef, useState } from 'react'
import styles from './event-detail.module.css'

export function RegistrationDemo({ date }: { date: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [submitted, setSubmitted] = useState(false)

  function close() {
    dialog.current?.close()
    trigger.current?.focus()
  }

  return (
    <>
      <button ref={trigger} type="button" className={styles.primary} onClick={() => {
        setSubmitted(false)
        dialog.current?.showModal()
      }}>Зарегистрироваться</button>
      <dialog ref={dialog} className={styles.registration} aria-labelledby={titleId} onCancel={event => {
        event.preventDefault()
        close()
      }}>
        <div className={styles.registrationTop}>
          <span>Timepad</span>
          <button type="button" onClick={close}>Закрыть ×</button>
        </div>
        <h2 id={titleId}>Бесплатный билет</h2>
        <p>{date} · Самара</p>
        {submitted ? (
          <p role="status">Демонстрация завершена. Данные не отправлены, билет не оформлен.</p>
        ) : (
          <form onSubmit={event => {
            event.preventDefault()
            setSubmitted(true)
          }}>
            <label>Имя<input name="given-name" placeholder="Анна" required /></label>
            <label>Фамилия<input name="family-name" placeholder="Соколова" required /></label>
            <label>Почта<input name="email" type="email" placeholder="anna@example.com" required /></label>
            <button type="submit" className={styles.primary}>Зарегистрироваться</button>
          </form>
        )}
        <p>Демонстрационный виджет Timepad.</p>
      </dialog>
    </>
  )
}
