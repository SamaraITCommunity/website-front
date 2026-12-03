import { permanentRedirect } from 'next/navigation'

export default async function CalendarRedirect({ searchParams }: PageProps<'/calendar'>) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(await searchParams)) {
    if (name === 'period') continue
    for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) {
      query.append(name, item)
    }
  }
  permanentRedirect(query.size ? `/events?${query}` : '/events')
}
