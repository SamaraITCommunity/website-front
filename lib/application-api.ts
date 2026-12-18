import { accountRequest } from './account-api'
import type { components } from './api-schema'
import type { Application, ApplicationKind, SpeakerApplication, SpeakerInput, VolunteerApplication, VolunteerInput } from './applications'

export class ApplicationRequestError extends Error {
  constructor(message: string, public fields: Record<string, string[]> = {}) {
    super(message)
  }
}

async function result<T>(response: Response): Promise<T> {
  if (response.ok) return response.json()
  const data: components['schemas']['ApiError'] | null = await response.json().catch(() => null)
  throw new ApplicationRequestError(data?.message ?? 'Сервис заявок временно недоступен.', data?.fields)
}

export async function submitVolunteerApplication(id: string, input: VolunteerInput) {
  return result<VolunteerApplication>(await accountRequest(`/api/v1/volunteer/tasks/${encodeURIComponent(id)}/applications`, 'POST', input))
}

export async function submitSpeakerApplication(input: SpeakerInput) {
  return result<SpeakerApplication>(await accountRequest('/api/v1/speaker/applications', 'POST', input))
}

export async function withdrawVolunteerApplication(id: string) {
  return result<VolunteerApplication>(await accountRequest(`/api/v1/me/applications/${encodeURIComponent(id)}/withdraw`, 'POST'))
}

export async function fetchApplications(kind: ApplicationKind, signal: AbortSignal): Promise<Application[]> {
  const applications = new Map<string, Application>()
  const cursors = new Set<string>()
  const params = new URLSearchParams({ type: kind, limit: '100' })
  while (true) {
    const response = await fetch(`/api/v1/me/applications?${params}`, { cache: 'no-store', signal })
    const page = await result<components['schemas']['ApplicationList']>(response)
    for (const application of page.items) applications.set(application.id, application)
    if (!page.nextCursor) return [...applications.values()]
    if (cursors.has(page.nextCursor)) throw new Error('Applications API repeated a cursor')
    cursors.add(page.nextCursor)
    params.set('cursor', page.nextCursor)
  }
}
