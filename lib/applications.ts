import type { components } from './api-schema'
import type { EventCard } from './events'
import type { VolunteerTask } from './volunteer'

export type ApplicationKind = 'volunteer' | 'speaker'
export type VolunteerInput = components['schemas']['VolunteerApplicationInput']
export type SpeakerInput = components['schemas']['SpeakerApplicationInput']
export type DemoApplication =
  | (components['schemas']['VolunteerApplication'] & { submission: VolunteerInput })
  | (components['schemas']['SpeakerApplication'] & { submission: SpeakerInput })

function applicationBase(title: string) {
  const submittedAt = new Date().toISOString()
  return { id: crypto.randomUUID(), title, status: 'pending' as const, submittedAt, updatedAt: submittedAt, organizerContact: null }
}

export function volunteerApplication(task: VolunteerTask, submission: VolunteerInput): DemoApplication {
  return {
    ...applicationBase(task.title),
    type: 'volunteer',
    task: { id: task.id, title: task.title },
    event: task.event,
    project: task.project,
    submission,
  }
}

export function speakerApplication(event: EventCard | undefined, submission: SpeakerInput): DemoApplication {
  return {
    ...applicationBase(submission.title),
    type: 'speaker',
    target: event ? {
      type: 'event',
      event: { id: event.id, slug: event.slug, title: event.title, startsAt: event.startsAt, isPast: event.period === 'past' },
    } : { type: 'talk_bank' },
    assignedEvent: null,
    submission,
  }
}

export function canApplyToTask(applications: readonly DemoApplication[], task: VolunteerTask) {
  return task.applicationStatus === 'open' && task.remainingSlots > 0
    && !applications.some(item => item.type === 'volunteer' && item.task.id === task.id
      && (item.status === 'pending' || item.status === 'approved' || item.status === 'rejected'))
}

export function withdrawApplication(applications: readonly DemoApplication[], id: string): DemoApplication[] {
  return applications.map(item => item.id === id && item.type === 'volunteer' && item.status === 'pending'
    ? { ...item, status: 'withdrawn', updatedAt: new Date().toISOString() }
    : item)
}
