'use client'

import Link from 'next/link'
import { useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { SpeakerTarget } from '../../lib/applications'
import { emailError } from '../../lib/auth-validation'
import { ApplicationRequestError, submitSpeakerApplication, submitVolunteerApplication } from '../../lib/application-api'
import { useAccount, type Account } from '../../lib/account'
import { formatDate } from '../../lib/event-date'
import type { VolunteerTask } from '../../lib/volunteer'
import { DialogMark } from '../dialog-mark'
import { EventFilter } from '../events/event-filter'
import { PageHero } from '../page-hero'
import { MicrophoneMark } from '../events/[slug]/microphone-mark'
import { HeadingMotif } from '../heading-motif'
import { TerminalMark } from '../login/terminal-mark'
import { MailMark } from '../register/mail-mark'
import shared from '../site.module.css'
import styles from './applications.module.css'

type FormTarget = { kind: 'volunteer'; task: VolunteerTask }
  | { kind: 'speaker'; events: SpeakerTarget[]; selectedId?: string }
type Errors = Record<string, string | undefined>

function Field({ name, label, error, defaultValue, placeholder, type = 'text', multiline, required = true }: {
  name: string; label: string; error?: string; defaultValue?: string | null; placeholder?: string
  type?: 'text' | 'email' | 'tel' | 'url'; multiline?: boolean; required?: boolean
}) {
  const id = useId()
  const props = { name, id, defaultValue: defaultValue ?? undefined, placeholder, required,
    'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined }
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}{required && ' *'}</label>
      {multiline ? <textarea {...props} rows={3} /> : <input {...props} type={type} />}
      {error && <span className={styles.error} id={`${id}-error`}>{error}</span>}
    </div>
  )
}

function Hero({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return <PageHero><h1>{icon}{title}</h1><p>{children}</p></PageHero>
}

function telegramError(value: string) {
  return !/^(@|https:\/\/t\.me\/)[a-zA-Z0-9_]{5,32}\/?$/.test(value)
    ? 'Укажите @username или ссылку https://t.me/username.' : undefined
}

function normalizePhone(phone: string) {
  const cleaned = phone.replace(/[\s()-]/g, '')
  if (/^8\d{10}$/.test(cleaned)) return `+7${cleaned.slice(1)}`
  if (/^7\d{10}$/.test(cleaned)) return `+${cleaned}`
  return /^\+[1-9]\d{6,14}$/.test(cleaned) ? cleaned : ''
}

function isHttps(value: string) {
  try { return new URL(value).protocol === 'https:' } catch { return false }
}

function SignedInForm({ target, account }: { target: FormTarget; account: Account }) {
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [destination, setDestination] = useState(target.kind === 'speaker' ? target.selectedId ?? (target.events.length ? '' : 'talk_bank') : '')
  const submitting = useRef(false)
  const volunteer = target.kind === 'volunteer'
  const blocked = volunteer && target.task.applicationStatus === 'closed'
  const field = (name: string) => errors[name]
  const profile = account.profile

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || blocked) return
    setNotice('')
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (name: string) => String(data.get(name) ?? '').trim()
    const fullName = value('fullName')
    const telegram = value('telegram')
    const phone = normalizePhone(value('phone'))
    const photoUrl = value('photoUrl')
    const errors: Errors = {}

    if (!volunteer && !destination) errors.target = 'Выберите конференцию или банк докладов.'
    if (!fullName) errors.fullName = 'Введите имя и фамилию.'
    if (volunteer) errors.telegram = telegram ? telegramError(telegram) : 'Укажите Telegram для связи.'
    if (volunteer) {
      if (!value('availability')) errors.availability = 'Укажите, когда сможете помочь.'
    } else {
      if (!value('city')) errors.city = 'Укажите город.'
      if (!phone) errors.phone = 'Введите телефон с кодом страны, например +7 900 000-00-00.'
      errors.email = emailError(value('email'))
      if (!value('title')) errors.title = 'Введите название доклада.'
      if (!value('description')) errors.description = 'Расскажите, о чём доклад.'
      if (telegram && telegramError(telegram)) errors.telegram = telegramError(telegram)
      if (photoUrl && !isHttps(photoUrl)) errors.photoUrl = 'Укажите ссылку, начинающуюся с https://.'
    }

    setErrors(errors)
    const firstError = Array.from(form.querySelectorAll<HTMLElement>('[data-application-target], input[name], textarea[name]'))
      .find(element => errors[element.dataset.applicationTarget ? 'target' : element.getAttribute('name') ?? ''])
    if (firstError) {
      (firstError.matches('button, input, textarea') ? firstError : firstError.querySelector('button'))?.focus()
      return
    }

    submitting.current = true
    setPending(true)
    try {
      if (volunteer) {
        await submitVolunteerApplication(target.task.id, { fullName, telegram, availability: value('availability'), comment: value('comment') || undefined })
      } else {
        await submitSpeakerApplication({
          target: destination === 'talk_bank' ? { type: 'talk_bank' } : { type: 'event', eventId: destination },
          fullName, city: value('city'), phone, email: value('email'), telegram: telegram || undefined,
          title: value('title'), description: value('description'), photoUrl: photoUrl || undefined,
          bio: value('bio') || undefined, company: value('company') || undefined, position: value('position') || undefined,
        })
      }
      setSubmitted(true)
    } catch (error) {
      if (error instanceof ApplicationRequestError) {
        setErrors(Object.fromEntries(Object.entries(error.fields).map(([name, messages]) => [name, messages[0]])))
        setNotice(error.message)
      } else {
        setNotice('Не удалось отправить заявку. Попробуйте ещё раз.')
      }
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  if (submitted) return (
    <main className={styles.main}>
      <Hero title="Заявка отправлена" icon={<MailMark />}>Статус заявки можно проверить в личном кабинете.</Hero>
      <div className={`${styles.form} ${styles.shortForm}`}>
        <Link className={`${shared.primary} ${styles.submit}`} href={`/profile/applications?type=${target.kind}`}>Перейти в мои заявки</Link>
        <Link className={styles.textLink} href="/events">К событиям SITC</Link>
      </div>
    </main>
  )

  const volunteerSubtitle = volunteer ? [
    target.task.title,
    target.task.event && [target.task.event.title, target.task.event.startsAt && formatDate(target.task.event.startsAt)].filter(Boolean).join(', '),
    target.task.project?.title,
  ].filter(Boolean).join(' · ') : ''

  return (
    <main className={styles.main}>
      <Hero title={volunteer ? 'Заявка волонтёра' : 'Заявка спикера'} icon={volunteer ? <DialogMark /> : <MicrophoneMark />}>
        {volunteer ? volunteerSubtitle : 'Подайте доклад на конференцию или предложите его для будущих событий.'}
      </Hero>
      {blocked ? (
        <div className={styles.form}>
          <p>Отклик на эту задачу сейчас недоступен. Проверьте уже поданные заявки в личном кабинете.</p>
          <Link className={styles.textLink} href="/profile/applications">Перейти в мои заявки</Link>
        </div>
      ) : (
        <form className={styles.form} noValidate onSubmit={submit} onChange={event => {
          const name = event.target.getAttribute('name')
          if (name && errors[name]) setErrors(current => ({ ...current, [name]: undefined }))
        }}>
          {volunteer ? (
            <>
              <Field name="fullName" label="Имя и фамилия" defaultValue={profile.fullName} error={field('fullName')} />
              <Field name="telegram" label="Telegram для связи" placeholder="@username" error={field('telegram')} />
              <Field name="availability" label="Когда сможете помочь?" placeholder="С 11:00 до 14:00" error={field('availability')} />
              <Field name="comment" error={field('comment')} label="Опыт или комментарий" required={false} placeholder="Расскажите об опыте или добавьте уточнение." multiline />
            </>
          ) : (
            <>
              <div className={styles.field} data-application-target="true">
                <span className={styles.fieldLabel}>Куда подаёте доклад? *</span>
                <EventFilter label="Куда подаёте доклад?" allLabel="Выберите вариант" placeholderOnly required invalid={Boolean(field('target'))}
                  value={destination} onChange={value => { setDestination(value); setErrors(current => ({ ...current, target: undefined })) }}
                  options={[...target.events.map(event => [event.id, event.title] as const), ['talk_bank', 'В банк докладов']]}
                  descriptions={{ ...Object.fromEntries(target.events.map(event => [event.id, [event.startsAt ? formatDate(event.startsAt) : null, event.city].filter(Boolean).join(' · ')])), talk_bank: 'Без привязки к конференции' }}
                  triggerClassName={styles.targetTrigger} />
                {field('target') ? <span className={styles.error}>{field('target')}</span> : <p>Можно выбрать конференцию или банк докладов.</p>}
              </div>
              <section className={styles.formSection}>
                <h2><HeadingMotif />Контакты</h2>
                <p>Телефон, почту и Telegram увидят только организаторы.</p>
                <Field name="fullName" label="Имя и фамилия" defaultValue={profile.fullName} error={field('fullName')} />
                <Field name="city" label="Город" defaultValue={profile.city} error={field('city')} />
                <Field name="phone" label="Телефон" type="tel" placeholder="+7 (___) ___-__-__" error={field('phone')} />
                <Field name="email" label="Почта" type="email" defaultValue={account.email} error={field('email')} />
                <Field name="telegram" label="Telegram" required={false} placeholder="@username или https://t.me/username" error={field('telegram')} />
              </section>
              <section className={styles.formSection}>
                <h2><HeadingMotif />О докладе</h2>
                <Field name="title" label="Название доклада" placeholder="Как мы тестируем контракты API" error={field('title')} />
                <Field name="description" label="Описание доклада" placeholder="Опишите, о чём доклад и что слушатели смогут применить у себя." error={field('description')} multiline />
              </section>
              <section className={styles.formSection}>
                <h2><HeadingMotif />О спикере</h2>
                <Field name="bio" error={field('bio')} label="Пара предложений о себе" required={false} placeholder="Опыт, навыки, достижения или интересы" multiline />
                <Field name="photoUrl" label="Ссылка на фото" required={false} type="url" placeholder="https://…" error={field('photoUrl')} />
                <Field name="company" error={field('company')} label="Компания" required={false} placeholder="Название компании" />
                <Field name="position" error={field('position')} label="Должность" required={false} placeholder="Ваша должность" />
              </section>
            </>
          )}
          {notice && <p role="alert" className={styles.error}>{notice}</p>}
          <button type="submit" disabled={pending} className={`${shared.primary} ${styles.submit}`}>
            {pending ? 'Отправляем…' : 'Отправить заявку'}
          </button>
        </form>
      )}
    </main>
  )
}

export function ApplicationFlow({ target, returnTo }: { target: FormTarget; returnTo: string }) {
  const account = useAccount()
  if (account) return <SignedInForm account={account} target={target} />
  const query = `?returnTo=${encodeURIComponent(returnTo)}`
  const volunteer = target.kind === 'volunteer'
  return (
    <main className={styles.main}>
      <Hero title="Войдите, чтобы подать заявку" icon={<TerminalMark />}>
        {volunteer ? 'После входа вы вернётесь к выбранной задаче.' : 'После входа вы вернётесь к заявке спикера.'}
      </Hero>
      <div className={`${styles.form} ${styles.shortForm}`}>
        <Link className={`${shared.primary} ${styles.submit}`} href={`/login${query}`}>Войти</Link>
        <Link className={styles.textLink} href={`/register${query}`}>Создать аккаунт</Link>
        <Link className={styles.textLink} href={volunteer ? `/volunteer/${target.task.id}` : '/events'}>{volunteer ? 'Вернуться к задаче' : 'Вернуться к событиям'}</Link>
      </div>
    </main>
  )
}
