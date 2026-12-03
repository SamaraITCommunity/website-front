'use client'

import { useMemo, useSyncExternalStore } from 'react'
import type { components } from './api-schema'
import type { DemoApplication } from './applications'

export type DemoAccount = components['schemas']['Me'] & { applications?: DemoApplication[] }
const storageKey = 'sitc-demo-account'
const signedOutKey = 'sitc-demo-signed-out'
const changeEvent = 'sitc:demo-account'
let memorySnapshot: string | null | undefined

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener)
  return () => window.removeEventListener(changeEvent, listener)
}

function getSnapshot() {
  if (memorySnapshot !== undefined) return memorySnapshot
  try {
    return sessionStorage.getItem(signedOutKey) ? null : sessionStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function getServerSnapshot() {
  return null
}

export function saveDemoAccount(account: DemoAccount) {
  const snapshot = JSON.stringify(account)
  memorySnapshot = snapshot
  try {
    sessionStorage.setItem(storageKey, snapshot)
    sessionStorage.removeItem(signedOutKey)
  } catch {}
  window.dispatchEvent(new Event(changeEvent))
}

export function startDemoAccount(account: DemoAccount) {
  let saved: DemoAccount | null = null
  try { saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as DemoAccount | null } catch {}
  saveDemoAccount(saved?.id === account.id ? saved : account)
}

export function endDemoAccount({ remove = false }: { remove?: boolean } = {}) {
  memorySnapshot = null
  try {
    sessionStorage.setItem(signedOutKey, '1')
    if (remove) sessionStorage.removeItem(storageKey)
  } catch {}
  window.dispatchEvent(new Event(changeEvent))
}

export function useDemoAccount() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return useMemo(() => {
    if (!snapshot) return null
    try { return JSON.parse(snapshot) as DemoAccount } catch { return null }
  }, [snapshot])
}
