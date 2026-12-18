import { cache } from 'react'
import type { components } from './api-schema'
import { websiteApiUrl } from './website-api'

export const fetchAbout = cache(async (): Promise<components['schemas']['AboutPage'] | null> => {
  try {
    const response = await fetch(websiteApiUrl('/api/v1/about'), {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
})
