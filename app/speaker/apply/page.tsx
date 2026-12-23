import type { Metadata } from 'next'
import { SpeakerTargets } from '../../../components/applications/speaker-targets'

export const metadata: Metadata = { title: 'Заявка спикера · SITC' }

export default function SpeakerApplicationPage() {
  return <SpeakerTargets />
}
