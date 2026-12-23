import { staticPath } from '../../lib/static-path'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { components } from '../../lib/api-schema'
import { Arrow } from './arrow'

type Destination = components['schemas']['Destination']

export function DestinationLink({ destination, children }: { destination: Destination; children: ReactNode }) {
  const href = destinationHref(destination)
  if (destination.type === 'external') {
    return <a href={href} target="_blank" rel="noopener noreferrer">{children} <Arrow external /></a>
  }
  return <Link href={href}>{children} <Arrow /></Link>
}

export function destinationHref(destination: Destination) {
  return destination.type === 'internal' ? staticPath(destination.path) : destination.url
}
