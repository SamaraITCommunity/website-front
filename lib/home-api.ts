import type { components } from './api-schema'
import { websiteApiUrl } from './website-api'

export async function fetchHome(): Promise<components['schemas']['Home']> {
  const response = await fetch(websiteApiUrl('/api/v1/home'), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`Home API returned ${response.status}`)
  return response.json()
}
