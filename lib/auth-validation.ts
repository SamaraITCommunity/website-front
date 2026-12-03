export type CredentialField = 'email' | 'password' | 'confirmPassword'
export type CredentialErrors = Partial<Record<CredentialField, string>>
export type AuthMode = 'login' | 'register' | 'forgot' | 'reset'

export function emailError(value: string) {
  const email = value.trim()
  if (!email) return 'Введите email.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
    return 'Введите email в формате name@example.com.'
  }
}

export function passwordError(password: string, mode: 'login' | 'register' | 'reset') {
  if (!password) return 'Введите пароль.'
  if (mode !== 'login' && Array.from(password).length < 8) return 'Пароль должен содержать не менее 8 символов.'
}

export function credentialErrors(form: FormData, mode: AuthMode): CredentialErrors {
  const email = mode === 'reset' ? undefined : emailError(String(form.get('email') ?? ''))
  if (mode === 'forgot') return { email }
  const password = String(form.get('password') ?? '')
  const errors = {
    email,
    password: passwordError(password, mode),
  }
  if (mode === 'login') return errors

  const confirmation = String(form.get('confirmPassword') ?? '')
  return {
    ...errors,
    confirmPassword: !confirmation ? 'Повторите пароль.' : confirmation !== password ? 'Пароли не совпадают.' : undefined,
  }
}
