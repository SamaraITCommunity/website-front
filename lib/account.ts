'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { api, checked } from './api'
import type { components } from './api-schema'

export type Account = components['schemas']['Me']
let account: Account | null | undefined
let unavailable = false
let loading: Promise<void> | undefined
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('sitc:session-expired', expire)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('sitc:session-expired', expire)
  }
}

function expire() {
  setAccount(null)
}

export function setAccount(next: Account | null) {
  unavailable = false
  account = next
  listeners.forEach(listener => listener())
}

export function validAccount(value: unknown): value is Account {
  const account = value as Account | null
  return typeof account?.id === 'string' && typeof account.email === 'string'
    && Array.isArray(account.profile?.links) && Array.isArray(account.profile.programmingLanguages)
    && (account.profile.fullName == null || typeof account.profile.fullName === 'string')
}

async function load() {
  try {
    const result = await api.get<Account>('/me')
    if (account !== undefined) return
    if (result.status === 401) return setAccount(null)
    const data = checked(result)
    if (!validAccount(data)) throw new Error('Invalid profile')
    setAccount(data)
  } catch {
    if (account === undefined) {
      unavailable = true
      listeners.forEach(listener => listener())
    }
  }
}

export function retryAccount() {
  if (account === undefined) loading ??= load().finally(() => { loading = undefined })
  return loading
}

export function useAccountUnavailable() {
  return useSyncExternalStore(subscribe, () => unavailable, () => false)
}

export function useAccount(enabled = true) {
  const current = useSyncExternalStore(subscribe, () => account, () => undefined)
  useEffect(() => {
    if (enabled && !unavailable) void retryAccount()
  }, [enabled])
  return current
}
