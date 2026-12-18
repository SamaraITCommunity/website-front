'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { saveAccount, useAccount } from '../../lib/account'
import type { Account } from '../../lib/account'
import { accountRequest } from '../../lib/account-api'
import type { components } from '../../lib/api-schema'
import { PageHero } from '../page-hero'
import { TerminalMark } from '../login/terminal-mark'
import shared from '../site.module.css'
import { AccountNav } from './account-nav'
import styles from './profile.module.css'

type Profile = Account['profile']
type Avatar = components['schemas']['Avatar']
type Profession = components['schemas']['Option']

const fields = [
  { name: 'fullName', label: 'Имя и фамилия' },
  { name: 'city', label: 'Город' },
  { name: 'bio', label: 'О себе' },
  { name: 'company', label: 'Место работы' },
  { name: 'programmingLanguages', label: 'Языки программирования' },
  { name: 'links', label: 'Ссылки' },
] as const

function fieldValues(profile: Profile) {
  return {
    fullName: profile.fullName ?? '',
    city: profile.city ?? '',
    professionId: profile.profession?.id ?? '',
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
  const [saving, setSaving] = useState(false)
  const [avatarDraft, setAvatarDraft] = useState<Avatar | null>()
  const [uploading, setUploading] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const avatarInput = useRef<HTMLInputElement>(null)
  const [professions, setProfessions] = useState<Profession[]>([])
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [saveError, setSaveError] = useState('')
  const request = useRef(false)
  const focusProfession = useRef(false)
  const professionSelect = useRef<HTMLSelectElement>(null)
  const [errors, setErrors] = useState<{ fullName?: string; links?: string; professionId?: string }>({})
  const values = editing ? draft : fieldValues(account.profile)
  const photo = editing && avatarDraft !== undefined ? avatarDraft : account.profile.avatar

  useEffect(() => {
    if (!editing) return
    const controller = new AbortController()
    fetch('/api/v1/catalogs?include=professions', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Professions catalogue is unavailable')
        const { professions }: components['schemas']['Catalogs'] = await response.json()
        if (!controller.signal.aborted) {
          setProfessions(professions ?? [])
          setCatalogStatus('ready')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogStatus('error')
      })
    return () => controller.abort()
  }, [editing])

  useEffect(() => {
    if (catalogStatus !== 'ready' || !focusProfession.current) return
    focusProfession.current = false
    if (document.activeElement === document.body) professionSelect.current?.focus()
  }, [catalogStatus])

  function edit(focusOnProfession = false) {
    focusProfession.current = focusOnProfession
    setDraft(fieldValues(account.profile))
    setAvatarDraft(undefined)
    setAvatarError('')
    setSaveError('')
    setErrors({})
    setSaved(false)
    setCatalogStatus('loading')
    setEditing(true)
  }

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file || request.current) return
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Размер файла не должен превышать 5 МБ.')
      return
    }

    request.current = true
    setUploading(true)
    setAvatarError('')
    try {
      const data = new FormData()
      data.append('file', file)
      const response = await accountRequest('/api/v1/me/avatar', 'POST', data)
      if (!response.ok) {
        const problem: components['schemas']['ApiError'] | null = await response.json().catch(() => null)
        setAvatarError(problem?.message ?? 'Не удалось загрузить изображение.')
        return
      }
      setAvatarDraft(await response.json() as Avatar)
    } catch {
      setAvatarError('Не удалось загрузить изображение. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setUploading(false)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || request.current) return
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

    request.current = true
    setSaving(true)
    setSaveError('')
    try {
      const response = await accountRequest('/api/v1/me/profile', 'PATCH', {
        fullName: draft.fullName.trim(),
        city: draft.city.trim() || null,
        ...(draft.professionId !== (account.profile.profession?.id ?? '') ? { professionId: draft.professionId || null } : {}),
        ...(avatarDraft !== undefined ? { avatarId: avatarDraft?.id ?? null } : {}),
        bio: draft.bio.trim() || null,
        company: draft.company.trim() || null,
        programmingLanguages: list(draft.programmingLanguages),
        links,
      })
      if (!response.ok) {
        const problem: components['schemas']['ApiError'] = await response.json()
        setErrors(current => ({ ...current, professionId: problem.fields?.professionId?.[0] }))
        if (problem.fields?.professionId) document.getElementById('profile-profession')?.focus()
        if (problem.fields?.avatarId) setAvatarError(problem.fields.avatarId[0])
        setSaveError(problem.message ?? 'Не удалось сохранить профиль.')
        return
      }
      const updated = await response.json() as Profile
      saveAccount({ ...account, profile: updated })
      setSaved(true)
      setAvatarDraft(undefined)
      setEditing(false)
    } catch {
      setSaveError('Не удалось сохранить профиль. Попробуйте ещё раз.')
    } finally {
      request.current = false
      setSaving(false)
    }
  }

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />{editing ? 'Изменить профиль' : 'Мой профиль'}</h1>
        <p>{editing ? 'Обновите данные, которые используете при подаче заявок.' : 'Ваши данные для заявок. Профиль виден только вам.'}</p>
      </PageHero>
      <AccountNav active="profile" />
      <form className={styles.form} noValidate onSubmit={save} aria-busy={saving}>
        <div className={styles.photoRow}>
          {photo ? <img className={styles.avatar} src={photo.url} width={64} height={64} alt="" /> : (
            <span className={styles.avatar} aria-hidden="true">{account.profile.fullName?.slice(0, 1) || 'S'}</span>
          )}
          {editing && (
            <div className={styles.photoInfo}>
              <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} hidden />
              <div className={styles.photoActions}>
                <button type="button" className={styles.textButton} disabled={saving || uploading} onClick={() => avatarInput.current?.click()}>
                  {uploading ? 'Загружаем…' : photo ? 'Заменить фото' : 'Загрузить фото'}
                </button>
                {photo && <button type="button" className={styles.textButton} disabled={saving || uploading} onClick={() => { setAvatarDraft(null); setAvatarError('') }}>Удалить фото</button>}
              </div>
              <p>JPEG, PNG или WebP, до 5 МБ</p>
            </div>
          )}
        </div>
        {editing && avatarError && <p className={styles.error} role="alert">{avatarError}</p>}
        {saveError && <p className={styles.error} role="alert">{saveError}</p>}
        {saved && <p className={styles.status} role="status">Профиль сохранён.</p>}
        {!editing && <button type="button" className={`${shared.primary} ${styles.primary}`} onClick={() => edit()}>Редактировать профиль</button>}
        {fields.map(({ name, label }) => {
          const error = name === 'fullName' || name === 'links' ? errors[name] : undefined
          const id = `profile-${name}`
          const value = values[name]
          const inputProps = {
            id, name, value, readOnly: !editing || saving,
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
        <div className={styles.field}>
          {editing
            ? <label className={styles.fieldLabel} htmlFor="profile-profession">Профессия</label>
            : <span className={styles.fieldLabel}>Профессия</span>}
          {editing ? (
            <>
              <select
                id="profile-profession"
                ref={professionSelect}
                className={styles.profession}
                value={draft.professionId}
                disabled={saving || catalogStatus !== 'ready'}
                aria-invalid={Boolean(errors.professionId)}
                aria-describedby={errors.professionId ? 'profile-profession-error' : undefined}
                onChange={event => {
                  setDraft(current => ({ ...current, professionId: event.target.value }))
                  setErrors(current => ({ ...current, professionId: undefined }))
                }}
              >
                <option value="">Не указана</option>
                {account.profile.profession && !professions.some(profession => profession.id === account.profile.profession?.id) && (
                  <option value={account.profile.profession.id}>{account.profile.profession.label}</option>
                )}
                {professions.map(profession => <option value={profession.id} key={profession.id}>{profession.label}</option>)}
              </select>
              {catalogStatus === 'loading' && <p role="status">Загружаем профессии…</p>}
              {catalogStatus === 'error' && <p role="status">Справочник профессий временно недоступен.</p>}
              {errors.professionId && <span id="profile-profession-error" className={styles.error}>{errors.professionId}</span>}
            </>
          ) : (
            <button type="button" className={styles.profession} onClick={() => edit(true)}>
              <span>{account.profile.profession?.label ?? 'Не указана'}</span>
              <span className={styles.textButton}>{account.profile.profession ? 'Изменить профессию' : 'Выбрать профессию'}</span>
            </button>
          )}
        </div>
        {editing && (
          <>
            <button type="submit" className={`${shared.primary} ${styles.primary}`} disabled={saving || uploading}>{saving ? 'Сохраняем…' : 'Сохранить профиль'}</button>
            <button type="button" className={styles.textButton} disabled={saving || uploading} onClick={() => { setAvatarDraft(undefined); setEditing(false) }}>Отмена</button>
          </>
        )}
      </form>
    </main>
  )
}

export function ProfileView() {
  const account = useAccount()
  if (account) return <ProfileEditor account={account} />

  return (
    <main className={styles.main}>
      <PageHero>
        <h1><TerminalMark />Мой профиль</h1>
        <p>{account === undefined ? 'Загружаем профиль…' : 'Войдите, чтобы открыть профиль.'}</p>
      </PageHero>
      {account === null && <div className={styles.form}><Link className={`${shared.primary} ${styles.primary}`} href="/login">Войти</Link></div>}
    </main>
  )
}
