import type { components } from './api-schema'
import type { VolunteerTask, VolunteerTaskCard } from './volunteer'
import { websiteApiUrl } from './website-api'

function request(url: URL) {
  return fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
}

export async function fetchVolunteerTasks(): Promise<VolunteerTaskCard[]> {
  const tasks = new Map<string, VolunteerTaskCard>()
  const cursors = new Set<string>()
  const url = websiteApiUrl('/api/v1/volunteer/tasks')
  url.searchParams.set('limit', '100')
  while (true) {
    const response = await request(url)
    if (!response.ok) throw new Error(`Volunteer API returned ${response.status}`)
    const page: components['schemas']['VolunteerTaskList'] = await response.json()
    for (const task of page.items) tasks.set(task.id, task)
    if (!page.nextCursor) return [...tasks.values()]
    if (cursors.has(page.nextCursor)) throw new Error('Volunteer API repeated a cursor')
    cursors.add(page.nextCursor)
    url.searchParams.set('cursor', page.nextCursor)
  }
}

export async function fetchVolunteerTask(id: string): Promise<VolunteerTask | null> {
  const response = await request(websiteApiUrl(`/api/v1/volunteer/tasks/${encodeURIComponent(id)}`))
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Volunteer API returned ${response.status}`)
  return response.json()
}
