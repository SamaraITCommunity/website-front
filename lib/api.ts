'use client'

import axios, { type AxiosRequestConfig } from 'axios'
import type { paths } from './api-schema'

const baseURL = process.env.NEXT_PUBLIC_API_URL
if (!baseURL) throw new Error('NEXT_PUBLIC_API_URL is required')

export const publicApi = axios.create({ baseURL, timeout: 6000, adapter: 'xhr' })
export const api = axios.create({
  baseURL,
  adapter: 'xhr',
  withCredentials: true,
  timeout: 8000,
  validateStatus: () => true,
})

function notify(message: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('sitc:request', { detail: message }))
}

function report(config: AxiosRequestConfig) {
  if (config.method === 'get' && config.url === '/me') return
  if (config.url === '/me/applications') notify('Не удалось загрузить заявки. Попробуйте позже.')
  else if (config.url?.includes('applications')) notify('Не удалось получить ответ по заявке. Проверьте её статус перед повторной отправкой.')
  else notify('Сервис временно недоступен. Попробуйте ещё раз позже.')
}

type Csrf = paths['/auth/csrf']['get']['responses'][200]['content']['application/json']
let pending: Promise<string> | undefined

async function csrfToken() {
  const { status, data } = await api.get<Csrf>('/auth/csrf')
  if (status !== 200 || typeof data?.token !== 'string' || !data.token) {
    notify('Не удалось подтвердить сессию. Повторите попытку позже.')
    throw new Error('CSRF token unavailable')
  }
  return data.token
}

api.interceptors.request.use(async config => {
  if (['post', 'patch', 'put', 'delete'].includes(config.method ?? '')) {
    pending ??= csrfToken().finally(() => { pending = undefined })
    config.headers.set('X-CSRF-Token', await pending)
  }
  return config
})

api.interceptors.response.use(response => {
  const { config, status, data } = response
  if (status >= 500 || [404, 405, 408, 429].includes(status)) {
    report(config)
    response.data = { code: 'API_ERROR', message: 'Сервис временно недоступен. Попробуйте позже.' }
  } else if (status >= 400 && typeof data?.message !== 'string') {
    response.data = { code: 'API_ERROR', message: 'Не удалось выполнить запрос.' }
  } else if (status < 300) {
    if (status !== 204 && (!data || typeof data !== 'object')) {
      report(config)
      throw new Error('Invalid API response')
    }
    if (config.url !== '/auth/csrf' && config.url !== '/me') notify('')
  }
  if (status === 401 && config.url?.startsWith('/me/') && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('sitc:session-expired'))
  }
  return response
}, error => {
  if (axios.isAxiosError(error) && !axios.isCancel(error) && error.config) report(error.config)
  return Promise.reject(error)
})

export function checked<T>(response: { status: number; data: T }): T {
  if (response.status < 200 || response.status >= 300) {
    const problem = response.data as { message?: string }
    throw new Error(problem?.message || 'Не удалось выполнить запрос.')
  }
  return response.data
}
