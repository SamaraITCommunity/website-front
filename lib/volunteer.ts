import type { components } from './api-schema'

export type VolunteerTask = components['schemas']['VolunteerTaskDetail']
export type VolunteerTaskCard = components['schemas']['VolunteerTaskCard']

export function taskTargets(task: VolunteerTaskCard): (readonly [string, string])[] {
  return [
    ...(task.event ? [[`event:${task.event.id}`, task.event.title] as const] : []),
    ...(task.project ? [[`project:${task.project.id}`, task.project.title] as const] : []),
  ]
}

export function taskTarget(task: VolunteerTaskCard) {
  return taskTargets(task)[0] ?? null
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
