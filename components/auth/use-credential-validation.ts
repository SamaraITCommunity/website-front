'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { credentialErrors, type AuthMode, type CredentialErrors, type CredentialField } from '../../lib/auth-validation'

const fields: CredentialField[] = ['email', 'password', 'confirmPassword']

export function useCredentialValidation(mode: AuthMode) {
  const [errors, setErrors] = useState<CredentialErrors>({})
  const [touched, setTouched] = useState<CredentialField[]>([])
  const [submitted, setSubmitted] = useState(false)

  function onBlur(event: FormEvent<HTMLFormElement>) {
    const field = fields.find(name => name === (event.target as HTMLInputElement).name)
    if (!field) return
    const next = credentialErrors(new FormData(event.currentTarget), mode)
    setTouched(current => current.includes(field) ? current : [...current, field])
    setErrors(current => ({ ...current, [field]: next[field] }))
  }

  function onChange(event: FormEvent<HTMLFormElement>) {
    const next = credentialErrors(new FormData(event.currentTarget), mode)
    setErrors(current => {
      const updated = { ...current }
      for (const field of fields) {
        if (submitted || touched.includes(field)) updated[field] = next[field]
      }
      return updated
    })
  }

  function applyErrors(form: HTMLFormElement, next: CredentialErrors) {
    setErrors(next)
    const field = fields.find(name => next[name])
    if (field) (form.elements.namedItem(field) as HTMLInputElement | null)?.focus()
    return !field
  }

  function validate(form: HTMLFormElement, data: FormData) {
    setSubmitted(true)
    return applyErrors(form, credentialErrors(data, mode))
  }

  function applyServerErrors(form: HTMLFormElement, problem: Record<string, string[]> | undefined) {
    if (!problem) return false
    const next = Object.fromEntries(fields.map(field => [field, problem[field]?.[0]]))
    return !applyErrors(form, next)
  }

  function reset() {
    setErrors({})
    setTouched([])
    setSubmitted(false)
  }

  return { errors, onBlur, onChange, validate, applyServerErrors, reset }
}
