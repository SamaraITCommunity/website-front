'use client'

import { taskPath } from '../../../lib/static-path'
import { redirect, useSearchParams } from 'next/navigation'
import { useContent } from '../../../lib/use-content'
import { ServiceNotice } from '../../../components/layout/service-notice'
import Link from 'next/link'
import { getTask } from '../../../lib/content'
import { ApplicationFlow } from '../../../components/applications/application-form'

export default function ApplyPage() {
  const id = useSearchParams().get('id')
  if (!id || id === '.' || id === '..') redirect('/404')
  return <Detail key={id} id={id} />
}

function Detail({ id }: { id: string }) {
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
  if (task.applicationStatus !== 'open') redirect('/404')
  return <ApplicationFlow target={{ kind: 'volunteer', task }} returnTo={taskPath(task.id, true)} />
}
