'use client'

import { useEffect } from 'react'
import { staticPath } from '../../lib/static-path'

export function MissingRedirect() {
  useEffect(() => {
    const { pathname, search, hash } = window.location
    if (/^\/404\/?$/.test(pathname)) return
    const path = pathname + search + hash
    const target = staticPath(path)
    window.location.replace(target === path ? '/404/' : target)
  }, [])
  return null
}
