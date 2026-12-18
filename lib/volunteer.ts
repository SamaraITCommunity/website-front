import type { components } from './api-schema'

export type VolunteerTask = components['schemas']['VolunteerTaskDetail']
export type TaskCard = components['schemas']['VolunteerTaskCard']

export function taskTarget(task: TaskCard) {
  if (task.event) return [`event:${task.event.id}`, task.event.title] as const
  if (task.project) return [`project:${task.project.id}`, task.project.title] as const
  return null
}

const hours = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'hour', unitDisplay: 'long' })
const number = new Intl.NumberFormat('ru-RU')

export function taskDuration(minutes: number | null) {
  return minutes === null ? null : hours.format(minutes / 60)
}

export function approximateTaskDuration(minutes: number | null) {
  if (minutes === null) return null
  const duration = minutes / 60
  const unit = duration === 1 || !Number.isInteger(duration) ? 'часа' : 'часов'
  return `около ${number.format(duration)} ${unit}`
}
