'use client'

import { useParams } from 'next/navigation'
import { useContent } from '../../../../lib/use-content'
import { ServiceNotice } from '../../../../components/layout/service-notice'
import Link from 'next/link'
import { getTask } from '../../../../lib/content'
import { notFound } from 'next/navigation'
import { ApplicationFlow } from '../../../../components/applications/application-form'

export default function ApplyPage() {
  const { id } = useParams<{ id: string }>()
  const { data: task, retry } = useContent(getTask, id)
  if (task === undefined) return <main className="unavailable"><h1>Заявка волонтёра</h1></main>
  if (!task) return (
    <>
      <ServiceNotice retry={retry} message="Не удалось загрузить условия задачи." />
      <main className="unavailable">
        <h1>Заявка волонтёра</h1>
        <Link href="/volunteer">Все задачи →</Link>
      </main>
    </>
  )
  if (task.applicationStatus !== 'open') notFound()
  return <ApplicationFlow target={{ kind: 'volunteer', task }} returnTo={`/volunteer/${task.id}/apply`} />
}
