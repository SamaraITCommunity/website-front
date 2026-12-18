'use client'

import type { components } from '../../lib/api-schema'
import { api, checked } from '../../lib/api'
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { setAccount, useAccount, useAccountUnavailable, validAccount } from '../../lib/account'
import type { Account } from '../../lib/account'
import { PageHero } from '../content/page-hero'
import { EventFilter } from '../events/event-filter'
import { TerminalMark } from '../ui/terminal-mark'
import shared from '../../styles/site.module.css'
import { AccountNav } from './account-nav'
import styles from './profile.module.css'

type Profile = Account['profile']

const fields = [
  { name: 'fullName', label: 'Имя и фамилия' },
  { name: 'city', label: 'Город' },
  { name: 'profession', label: 'Профессия' },
  { name: 'bio', label: 'О себе' },
  { name: 'company', label: 'Место работы' },
  { name: 'programmingLanguages', label: 'Языки программирования' },
  { name: 'links', label: 'Ссылки' },
] as const

function fieldValues(profile: Profile) {
  return {
    fullName: profile.fullName ?? '',
    city: profile.city ?? '',
    profession: profile.profession?.id ?? '',
    bio: profile.bio ?? '',
    company: profile.company ?? '',
    programmingLanguages: profile.programmingLanguages.join(', '),
    links: profile.links.join(', '),
  }
}

function list(value: string) {
  return [...new Set(value.split(/[,\n]/).map(item => item.trim()).filter(Boolean))]
}

function validLink(value: string) {
  try { return new URL(value).protocol === 'https:' } catch { return false }
}

function ProfileEditor({ account }: { account: Account }) {
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [draft, setDraft] = useState(() => fieldValues(account.profile))
  const [avatar, setAvatar] = useState(account.profile.avatar)
  const [avatarError, setAvatarError] = useState('')
  const [readingAvatar, setReadingAvatar] = useState(false)
  const [errors, setErrors] = useState<{ fullName?: string; links?: string }>({})
  const picker = useRef<HTMLInputElement>(null)
  const values = editing ? draft : fieldValues(account.profile)
  const photo = editing ? avatar : account.profile.avatar

  const [professions, setProfessions] = useState<[string, string][]>([])
  const saving = useRef(false)
  async function edit() {
    try {
      const catalog = checked(await api.get<components['schemas']['Catalogs']>('/catalogs?include=professions'))
      setProfessions((catalog.professions ?? []).map(item => [item.id, item.label]))
    } catch {
      setAvatarError('Не удалось загрузить список профессий.')
      return
    }
    setDraft(fieldValues(account.profile))
    setAvatar(account.profile.avatar)
    setAvatarError('')
    setErrors({})
    setSaved(false)
    setEditing(true)
  }

  async function pickAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setAvatarError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarError('Выберите фото в формате JPEG, PNG или WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Размер фото должен быть не больше 5 МБ.')
      return
    }
    setReadingAvatar(true)
    try {
      const body = new FormData()
      body.append('file', file)
      setAvatar(checked(await api.post<components['schemas']['Avatar']>('/me/avatar', body)))
    } catch {
      setAvatarError('Не удалось открыть фото. Выберите другой файл.')
    } finally {
      setReadingAvatar(false)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || readingAvatar) return
    const links = list(draft.links)
    const next = {
      fullName: draft.fullName.trim() ? undefined : 'Введите имя и фамилию.',
      links: links.every(validLink) ? undefined : 'Укажите ссылки, которые начинаются с https://.',
    }
    setErrors(next)
    const invalid = next.fullName ? 'fullName' : next.links ? 'links' : null
    if (invalid) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${invalid}"]`)?.focus()
      return
    }

    if (saving.current) return
    saving.current = true
    try {
      const input: components['schemas']['ProfileUpdate'] = {
        fullName: draft.fullName.trim(),
        city: draft.city.trim() || null,
        professionId: draft.profession || null,
        bio: draft.bio.trim() || null,
        company: draft.company.trim() || null,
        programmingLanguages: list(draft.programmingLanguages),
        links,
        avatarId: avatar?.id ?? null,
      }
      const profile = checked(await api.patch<Profile>('/me/profile', input))
      if (!validAccount({ ...account, profile })) throw new Error("Invalid profile")
      setAccount({ ...account, profile })
      setSaved(true)
      setEditing(false)
    } catch {
      setAvatarError('Не удалось сохранить профиль.')
    } finally {
      saving.current = false
    }
  }

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />{editing ? 'Изменить профиль' : 'Мой профиль'}</h1>
        <p>{editing ? 'Обновите данные, которые используете при подаче заявок.' : 'Ваши данные для заявок. Профиль виден только вам.'}</p>
      </PageHero>
      <AccountNav active="profile" />
      <form className={styles.form} noValidate onSubmit={save}>
        <div className={styles.photoRow}>
          {photo ? <img className={styles.avatar} src={photo.url} width={64} height={64} alt="" /> : (
            <span className={styles.avatar} aria-hidden="true">{account.profile.fullName?.slice(0, 1) || 'S'}</span>
          )}
          <div className={styles.photoInfo}>
            <strong>Фото профиля</strong>
            {editing && (
              <div className={styles.photoActions}>
                <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickAvatar} />
                <button type="button" className={styles.textButton} onClick={() => picker.current?.click()} disabled={readingAvatar}>{photo ? 'Заменить фото' : 'Загрузить фото'}</button>
                {photo && <button type="button" className={styles.secondaryText} disabled={readingAvatar} onClick={() => { setAvatar(null); setAvatarError('') }}>Удалить</button>}
              </div>
            )}
            <p>Фото видно только вам.</p>
          </div>
        </div>
        {avatarError && <p className={styles.error} role="alert">{avatarError}</p>}
        {saved && <p className={styles.status} role="status">Профиль сохранён.</p>}
        {!editing && <button type="button" className={`${shared.primary} ${styles.primary}`} onClick={edit}>Редактировать профиль</button>}
        {fields.map(({ name, label }) => {
          const error = name === 'fullName' || name === 'links' ? errors[name] : undefined
          const id = `profile-${name}`
          if (name === 'profession' && editing) return (
            <div className={styles.field} key={name}>
              <span className={styles.fieldLabel}>{label}</span>
              <EventFilter label={label} allLabel="Не указано" value={draft.profession}
                onChange={profession => setDraft(current => ({ ...current, profession }))}
                options={professions} triggerClassName={styles.profession} />
            </div>
          )
          const value = name === 'profession' ? account.profile.profession?.label ?? '' : values[name]
          const inputProps = {
            id, name, value, readOnly: !editing,
            'aria-invalid': Boolean(error),
            'aria-describedby': error ? `${id}-error` : undefined,
            onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
              setDraft(current => ({ ...current, [name]: event.target.value }))
              if (error) setErrors(current => ({ ...current, [name]: undefined }))
            },
          }
          return (
            <div className={styles.field} key={name}>
              <label className={styles.fieldLabel} htmlFor={id}>{label}{editing && name === 'fullName' ? ' *' : ''}</label>
              {name === 'bio' ? <textarea {...inputProps} rows={3} /> : <input {...inputProps} type="text" required={editing && name === 'fullName'} />}
              {error && <span id={`${id}-error`} className={styles.error}>{error}</span>}
            </div>
          )
        })}
        {editing && (
          <>
            <button type="submit" className={`${shared.primary} ${styles.primary}`} disabled={readingAvatar}>Сохранить профиль</button>
            <button type="button" className={styles.textButton} disabled={readingAvatar} onClick={() => setEditing(false)}>Отмена</button>
          </>
        )}
      </form>
    </main>
  )
}

export function ProfileView() {
  const account = useAccount()
  const unavailable = useAccountUnavailable()
  if (account) return <ProfileEditor account={account} />

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />Мой профиль</h1>
        <p>{unavailable ? 'Не удалось проверить сессию. Обновите данные позже.' : account === undefined ? 'Проверяем сессию…' : 'Войдите, чтобы открыть профиль.'}</p>
      </PageHero>
      <div className={styles.form}><Link className={`${shared.primary} ${styles.primary}`} href="/login">Войти</Link></div>
    </main>
  )
}
