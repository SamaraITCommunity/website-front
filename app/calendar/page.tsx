'use client'

import { useEffect } from 'react'

export default function CalendarRedirect() {
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    query.delete('period')
    window.location.replace('/events/' + (query.size ? '?' + query : ''))
  }, [])
  return <main><a href="/events/">События</a></main>
}
