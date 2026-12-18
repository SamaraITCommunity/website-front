import { notFound } from 'next/navigation'
import { volunteerTasks } from '../../../../lib/volunteer'
import { ApplicationFlow } from '../../../../components/applications/application-form'

export default async function ApplyPage({ params }: PageProps<'/volunteer/[id]/apply'>) {
  const { id } = await params
  const task = volunteerTasks.find(task => task.id === id && task.applicationStatus === 'open')
  if (!task) notFound()
  return <ApplicationFlow target={{ kind: 'volunteer', task }} returnTo={`/volunteer/${task.id}/apply`} />
}
