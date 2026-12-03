'use client'

import Link from 'next/link'
import { useId, useRef, useState } from 'react'
import { withdrawApplication, type ApplicationKind, type DemoApplication } from '../../../lib/applications'
import { saveDemoAccount, useDemoAccount } from '../../../lib/demo-account'
import { eventYear, formatDate } from '../../../lib/event-date'
import { Arrow } from '../../arrow'
import styles from '../../applications/applications.module.css'
import { PageHero } from '../../page-hero'
import { TerminalMark } from '../../login/terminal-mark'
import shared from '../../site.module.css'
import { AccountNav } from '../account-nav'

const statusLabels: Record<DemoApplication['status'], string> = {
  pending: 'На рассмотрении',
  approved: 'Одобрена',
  rejected: 'Отклонена',
  withdrawn: 'Отозвана',
  cancelled: 'Отменена',
}

function applicationEvent(application: DemoApplication) {
  if (application.type === 'volunteer') return application.event
  return application.target.type === 'event' ? application.target.event : application.assignedEvent
}

function ApplicationCard({ item, onWithdraw }: { item: DemoApplication; onWithdraw: (id: string) => void }) {
  const event = applicationEvent(item)
  const contact = item.status === 'approved' ? item.organizerContact : null
  const context = event?.title ?? (item.type === 'volunteer' ? item.project?.title : 'Банк докладов')
  return (
    <article className={styles.card}>
      <div className={styles.statusRow}>
        <span className={styles.status} data-status={item.status}>{statusLabels[item.status]}</span>
        {event?.isPast && <span className={styles.status} data-status="past">Событие прошло</span>}
      </div>
      <h2>{item.title}</h2>
      <p>{context}{event?.startsAt && <> · <time dateTime={event.startsAt}>{formatDate(event.startsAt)} {eventYear.format(new Date(event.startsAt))}</time></>}</p>
      {contact && (
        <div className={styles.contact}>
          <p>Контакт организатора</p>
          <strong>{[contact.name, contact.role].filter(Boolean).join(' · ')}</strong>
          {contact.email && <a className={styles.textLink} href={`mailto:${contact.email}`}>{contact.email}</a>}
          {contact.telegram && <p>{contact.telegram}</p>}
        </div>
      )}
      {item.type === 'volunteer' && item.status === 'pending' && (
        <button type="button" className={styles.textLink} onClick={() => onWithdraw(item.id)}>Отозвать заявку</button>
      )}
    </article>
  )
}

export function MyApplications({ initialKind }: { initialKind: ApplicationKind }) {
  const account = useDemoAccount()
  const [kind, setKind] = useState(initialKind)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const applications = account?.applications ?? []
  const visible = applications.filter(item => item.type === kind)
  const volunteer = kind === 'volunteer'

  function confirmWithdrawal() {
    if (!account || !selectedId) return
    saveDemoAccount({ ...account, applications: withdrawApplication(applications, selectedId) })
    dialog.current?.close()
    setSelectedId(null)
    setNotice('Заявка отозвана.')
  }

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />Мои заявки</h1>
        <p>{!account ? 'Войдите, чтобы посмотреть свои заявки.' : applications.length ? 'Здесь собраны ваши заявки на выступления и волонтёрские задачи.' : 'Здесь будут ваши заявки на выступления и волонтёрские задачи.'}</p>
      </PageHero>
      {account ? (
        <>
          <AccountNav active="applications" />
          <div className={styles.tabs} role="group" aria-label="Тип заявки">
            {([['volunteer', 'Волонтёрство'], ['speaker', 'Выступления']] as const).map(([id, label]) => (
              <button type="button" key={id} aria-pressed={kind === id} onClick={() => { setKind(id); setNotice('') }}>{label}</button>
            ))}
          </div>
          {notice && <p className={styles.textLink} role="status">{notice}</p>}
          {visible.length ? (
            <div className={styles.cards}>
              {visible.map(item => <ApplicationCard key={item.id} item={item} onWithdraw={id => { setSelectedId(id); dialog.current?.showModal() }} />)}
            </div>
          ) : (
            <div className={styles.card}>
              <h2>{volunteer ? 'Заявок на волонтёрство пока нет' : 'Заявок на выступление пока нет'}</h2>
              <p>{volunteer ? 'Здесь появятся ваши отклики на волонтёрские задачи.' : 'Здесь появятся доклады, которые вы предложите для событий SITC.'}</p>
              <Link className={styles.textLink} href={volunteer ? '/volunteer' : '/speaker/apply'}>{volunteer ? 'Посмотреть открытые задачи' : 'Подать доклад'} <Arrow /></Link>
            </div>
          )}
          <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onClose={() => setSelectedId(null)}>
            <div className={styles.card}>
              <h2 id={titleId}>Отозвать заявку?</h2>
              <p>Заявка останется в истории со статусом «Отозвана».</p>
              <div className={styles.statusRow}>
                <button type="button" className={`${shared.primary} ${styles.submit}`} onClick={confirmWithdrawal}>Отозвать заявку</button>
                <button type="button" className={styles.textLink} onClick={() => dialog.current?.close()}>Отмена</button>
              </div>
            </div>
          </dialog>
        </>
      ) : (
        <div className={`${styles.form} ${styles.shortForm}`}>
          <Link className={`${shared.primary} ${styles.submit}`} href="/login?returnTo=%2Fprofile%2Fapplications">Войти</Link>
        </div>
      )}
    </main>
  )
}
