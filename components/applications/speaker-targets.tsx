'use client'

import { useSearchParams } from 'next/navigation'

import { ServiceNotice } from '../layout/service-notice'
import { getTargets } from '../../lib/content'
import { useContent } from '../../lib/use-content'
import { ApplicationFlow } from './application-form'

export function SpeakerTargets() {
  const query = useSearchParams()
  const event = query.get('event') ?? undefined
  const { data: targets, retry } = useContent(getTargets)
  if (targets === undefined) return <main className="unavailable"><h1>Заявка спикера</h1></main>
  const events = targets?.events ?? []
  const preselected = events.find(item => item.slug === event)
  const path = preselected ? `/speaker/apply?event=${encodeURIComponent(preselected.slug)}` : '/speaker/apply'
  return <>
    {!targets && <ServiceNotice retry={retry} message="Не удалось загрузить список конференций. Доклад можно предложить в банк докладов." />}
    <ApplicationFlow target={{ kind: 'speaker', events, selected: preselected?.id }} returnTo={path} />
  </>
}
