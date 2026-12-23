'use client'

import { useRouter } from 'next/navigation'
import { MissingResource } from './content'
import { useCallback, useEffect, useState } from 'react'

type Loader<T> = (key: string, signal: AbortSignal) => Promise<T>

// Only start I/O after hydration. The first Strict Mode cleanup runs before the microtask.
export function useContent<T>(load: Loader<T>, key = '') {
  const router = useRouter()
  const [result, setResult] = useState<{ key: string; data: T | null }>()
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt(value => value + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    queueMicrotask(async () => {
      if (signal.aborted) return
      try {
        const data = await load(key, signal)
        if (!signal.aborted) setResult({ key, data })
      } catch (error) {
        if (signal.aborted) return
        if (error instanceof MissingResource) {
          router.replace('/404')
          return
        }
        setResult({ key, data: null })
      }
    })
    return () => controller.abort()
  }, [load, key, attempt, router])

  return { data: result?.key === key ? result.data : undefined, retry }
}
