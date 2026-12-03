import type { ReactNode } from 'react'
import { PageHero } from '../page-hero'

import { DialogMark } from '../dialog-mark'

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
