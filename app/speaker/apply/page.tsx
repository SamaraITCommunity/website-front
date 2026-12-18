import type { Metadata } from 'next'
import { SpeakerTargets } from '../../../components/applications/speaker-targets'

export const metadata: Metadata = { title: 'Заявка спикера · SITC' }

export default async function SpeakerApplicationPage({ searchParams }: PageProps<'/speaker/apply'>) {
  const { event } = await searchParams
  return <SpeakerTargets event={typeof event === 'string' ? event : undefined} />
}
