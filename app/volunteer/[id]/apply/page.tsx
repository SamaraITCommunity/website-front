import { notFound, redirect } from 'next/navigation'
import { fetchVolunteerTask } from '../../../../lib/volunteer-api'
import { ApplicationFlow } from '../../../applications/application-form'

export default async function ApplyPage({ params }: PageProps<'/volunteer/[id]/apply'>) {
  const { id } = await params
  const task = await fetchVolunteerTask(id)
  if (!task) notFound()
  if (task.applicationStatus === 'closed') redirect(`/volunteer/${task.id}`)
  return <ApplicationFlow target={{ kind: 'volunteer', task }} returnTo={`/volunteer/${task.id}/apply`} />
}
