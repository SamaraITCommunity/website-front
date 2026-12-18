import type { components } from './api-schema'
import { api, checked } from './api'

type Schema = components['schemas']
export type Application = Schema['VolunteerApplication'] | Schema['SpeakerApplication']
export type ApplicationKind = Application['type']

export async function listApplications(type: ApplicationKind, signal: AbortSignal) {
  const items: Application[] = []
  let cursor: string | null = null
  const seen = new Set<string>()
  do {
    const page: Schema['ApplicationList'] = checked(await api.get('/me/applications', {
      params: { type, limit: 100, cursor }, signal,
    }))
    if (!Array.isArray(page?.items) || page.items.some(item =>
      !item || item.type !== type || (item.type === 'speaker' && !item.target)
    )) throw new Error('Некорректный ответ сервера')
    items.push(...page.items)
    cursor = page.nextCursor
    if (cursor && seen.has(cursor)) throw new Error('Повтор курсора API')
    if (cursor) seen.add(cursor)
  } while (cursor)
  return items
}

export function applicationHeaders() {
  return { headers: { 'Idempotency-Key': crypto.randomUUID() } }
}
