'use client'

import { useEffect, useSyncExternalStore } from 'react'
import type { components } from './api-schema'

type Me = components['schemas']['Me']
export type Account = Me

const changeEvent = 'sitc:account'
let snapshot: Account | null | undefined
let pending: Promise<void> | undefined

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener)
  return () => window.removeEventListener(changeEvent, listener)
}

function getSnapshot() {
  return snapshot
}

function getServerSnapshot() {
  return undefined
}

function publish(account: Account | null) {
  snapshot = account
  window.dispatchEvent(new Event(changeEvent))
}

export function startAccount(account: Me) {
  publish(account)
}

export function saveAccount(account: Account) {
  if (snapshot?.id !== account.id || snapshot.email !== account.email) return
  publish(account)
}

export function endAccount() {
  publish(null)
}

function loadAccount() {
  if (snapshot !== undefined || pending) return
  pending = (async () => {
    try {
      const response = await fetch('/api/v1/me', { cache: 'no-store' })
      if (response.ok) {
        const account = await response.json() as Me
        if (snapshot === undefined) startAccount(account)
      } else if (snapshot === undefined) {
        endAccount()
      }
    } catch {
      if (snapshot === undefined) endAccount()
    } finally {
      pending = undefined
    }
  })()
}

export function useAccount() {
  const account = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  useEffect(loadAccount, [])
  return account
}
