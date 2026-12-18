import type { components } from './api-schema'

export type ApplicationKind = 'volunteer' | 'speaker'
export type VolunteerInput = components['schemas']['VolunteerApplicationInput']
export type SpeakerInput = components['schemas']['SpeakerApplicationInput']
export type VolunteerApplication = components['schemas']['VolunteerApplication']
export type SpeakerApplication = components['schemas']['SpeakerApplication']
export type SpeakerTarget = components['schemas']['SpeakerTargetEvent']
export type Application = VolunteerApplication | SpeakerApplication
