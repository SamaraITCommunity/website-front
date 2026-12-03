import type { components } from './api-schema'
import { homeMock } from './home'

export type VolunteerTask = components['schemas']['VolunteerTaskDetail']

const [guests, stream, talks] = homeMock.openVolunteerTasks

export const volunteerTasks: readonly VolunteerTask[] = [
  {
    ...guests,
    title: 'Помочь со встречей гостей',
    format: 'offline',
    event: guests.event && { ...guests.event, title: 'Инженерный вечер SITC' },
    estimatedMinutes: 180,
    remainingSlots: 2,
    description: 'Встречать гостей, сканировать билеты и подсказывать дорогу к залам. Перед открытием координатор покажет, где находятся стойка и входы.',
    conditions: 'Навыки · общение с гостями, внимательность. Опыт регистрации участников будет плюсом.',
    shiftStartsAt: '2027-02-20T11:00:00+04:00',
    shiftEndsAt: '2027-02-20T14:00:00+04:00',
    publicContact: { name: 'Даниил, команда SITC', role: null, email: null, telegram: null },
  },
  {
    ...stream,
    title: 'Помочь с онлайн-трансляцией',
    format: 'online',
    estimatedMinutes: 150,
    description: stream.summary,
    conditions: null,
    shiftStartsAt: null,
    shiftEndsAt: null,
    publicContact: null,
  },
  {
    ...talks,
    estimatedMinutes: 120,
    description: talks.summary,
    conditions: null,
    shiftStartsAt: null,
    shiftEndsAt: null,
    publicContact: null,
  },
]

export function taskTarget(task: VolunteerTask) {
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
