import type { Metadata } from 'next'
import type { components } from '../../../lib/api-schema'
import { websiteApiUrl } from '../../../lib/website-api'
import { ApplicationFlow } from '../../applications/application-form'

export const metadata: Metadata = { title: 'Заявка спикера · SITC' }

export default async function SpeakerApplicationPage({ searchParams }: PageProps<'/speaker/apply'>) {
  const { event } = await searchParams
  const response = await fetch(websiteApiUrl('/api/v1/speaker/application-targets'), {
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`Speaker targets API returned ${response.status}`)
  const { events }: components['schemas']['SpeakerTargets'] = await response.json()
  const selected = events.find(candidate => candidate.slug === event)
  const path = selected ? `/speaker/apply?event=${selected.slug}` : '/speaker/apply'
  return <ApplicationFlow target={{ kind: 'speaker', events, selectedId: selected?.id }} returnTo={path} />
}
