import type { Metadata } from 'next'
import { conferenceDemo } from '../../../lib/conference'
import { ApplicationFlow } from '../../../components/applications/application-form'

export const metadata: Metadata = { title: 'Заявка спикера · SITC' }

export default async function SpeakerApplicationPage({ searchParams }: PageProps<'/speaker/apply'>) {
  const { event } = await searchParams
  const preselected = event === conferenceDemo.slug
  const path = preselected ? `/speaker/apply?event=${conferenceDemo.slug}` : '/speaker/apply'
  return <ApplicationFlow target={{ kind: 'speaker', event: conferenceDemo, preselected }} returnTo={path} />
}
