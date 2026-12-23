'use client'

import { useEffect } from 'react'
import { redirect, useSearchParams } from 'next/navigation'
import { useContent } from '../../../lib/use-content'
import { ServiceNotice } from '../../../components/layout/service-notice'
import Link from 'next/link'
import { getEvent } from '../../../lib/content'
import { EventDetail } from '../../../components/events/detail/conference-detail'

export default function EventPage() {
  const slug = useSearchParams().get('slug')
  if (!slug || slug === '.' || slug === '..') redirect('/404')
  return <Detail key={slug} slug={slug} />
}

function Detail({ slug }: { slug: string }) {
  const { data: event, retry } = useContent(getEvent, slug)
  useEffect(() => {
    document.title = event ? `${event.title} · SITC` : 'Событие · SITC'
  }, [event])
  if (event === undefined) return <main className="unavailable"><h1>Событие</h1></main>
  if (!event) return (
    <>
      <ServiceNotice retry={retry} message="Не удалось загрузить информацию о событии." />
      <main className="unavailable">
        <h1>Событие</h1>
        <Link href="/events">Все события →</Link>
      </main>
    </>
  )
  return <EventDetail event={event} />
}
