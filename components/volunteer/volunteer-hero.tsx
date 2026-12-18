import type { ReactNode } from 'react'
import { PageHero } from '../content/page-hero'

import { DialogMark } from '../ui/dialog-mark'

export function VolunteerHero({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PageHero>
      <h1>
        <DialogMark />
        {title}
      </h1>
      <p>{children}</p>
    </PageHero>
  )
}
