'use client'

import axios from 'axios'
import { publicApi } from './api'
import Ajv from 'ajv/dist/2020'
import addFormats from 'ajv-formats'
import type { components } from './api-schema'
import contract from '../openapi.json'

type Schema = components['schemas']
const validator = new Ajv({ strict: false, formats: { uri: true, email: true } })
addFormats(validator, ['date', 'date-time'])
validator.addSchema({ components: contract.components }, 'sitc')

function valid<K extends keyof Schema>(schema: K, value: unknown): value is Schema[K] {
  return validator.validate('sitc#/components/schemas/' + schema, value) === true
}

export class MissingResource extends Error {}

async function read<K extends keyof Schema>(schema: K, path: string, signal: AbortSignal): Promise<Schema[K] | null> {
  try {
    const { data } = await publicApi.get<unknown>(path, { signal })
    if (valid(schema, data)) return data
  } catch (error) {
    if (axios.isCancel(error)) throw error
    const detail = schema === 'EventDetail' || schema === 'VolunteerTaskDetail'
    if (detail && axios.isAxiosError(error) && error.response?.status === 404) {
      throw new MissingResource(path)
    }
  }
  return null
}

// Keep successful pages when the next cursor fails. Bound the whole request, not each page.
async function list<K extends 'EventCard' | 'VolunteerTaskCard'>(schema: K, path: string, signal: AbortSignal, filters: Record<string, string> = {}) {
  const items: Schema[K][] = []
  const cursors = new Set<string>()
  const deadline = Date.now() + 6000
  let incomplete = false
  let cursor = ''
  try {
    do {
      if (cursors.has(cursor)) return { items, incomplete: true }
      cursors.add(cursor)
      const timeout = deadline - Date.now()
      if (timeout <= 0) return { items, incomplete: true }
      const { data } = await publicApi.get(path, { signal, timeout, params: { ...filters, limit: 100, cursor: cursor || undefined } })
      if (!Array.isArray(data?.items)) return { items, incomplete: true }
      for (const item of data.items) {
        if (valid(schema, item)) items.push(item)
        else incomplete = true
      }
      if (data.nextCursor != null && typeof data.nextCursor !== 'string') return { items, incomplete: true }
      cursor = data.nextCursor ?? ''
    } while (cursor)
  } catch {
    incomplete = true
  }
  return { items, incomplete }
}

export const getHome = (_: string, signal: AbortSignal) => read('Home', '/home', signal)
export const getTargets = (_: string, signal: AbortSignal) => read('SpeakerTargets', '/speaker/application-targets', signal)
export const getTasks = (_: string, signal: AbortSignal) => list('VolunteerTaskCard', '/volunteer/tasks', signal)
export const getTask = (id: string, signal: AbortSignal) => read('VolunteerTaskDetail', '/volunteer/tasks/' + encodeURIComponent(id), signal)
export const getEvent = (slug: string, signal: AbortSignal) => read('EventDetail', '/events/' + encodeURIComponent(slug), signal)

export async function getEvents(organizer: string, signal: AbortSignal) {
  const load = (period: string) => list('EventCard', '/events', signal, { period, ...(organizer && { organizer }) })
  const [upcoming, archived] = await Promise.all([load('upcoming'), load('past')])
  const message = upcoming.incomplete && archived.incomplete ? 'Не удалось загрузить все события.'
    : upcoming.incomplete ? 'Не удалось загрузить все предстоящие события.'
    : archived.incomplete ? 'Не удалось полностью загрузить архив событий.' : ''
  return { upcoming, archived, message }
}
