import { useId, useState } from 'react'
import type { CredentialField } from '../../lib/auth-validation'
import styles from './login.module.css'

export function EmailField({ error, defaultValue, label = 'Email', placeholder = 'name@example.com' }: { error?: string; defaultValue?: string; label?: string; placeholder?: string }) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="email" name="email" autoComplete="email" placeholder={placeholder} defaultValue={defaultValue} required
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <span className={styles.fieldError} id={`${id}-error`}>{error}</span>}
    </div>
  )
}

export function PasswordField({ name, label, placeholder, newPassword = false, error }: {
  name: Exclude<CredentialField, 'email'>
  label: string
  placeholder: string
  newPassword?: boolean
  error?: string
}) {
  const id = useId()
  const [passwordVisible, setPasswordVisible] = useState(false)
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.passwordControl}>
        <input id={id} type={passwordVisible ? 'text' : 'password'} name={name} autoComplete={newPassword ? 'new-password' : 'current-password'} placeholder={placeholder} required
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
        <button type="button" className={styles.passwordToggle} aria-controls={id} aria-label={passwordVisible ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setPasswordVisible(visible => !visible)}>
          <svg aria-hidden="true" width="22" height="18" viewBox="0 0 11 9" fill="currentColor" shapeRendering="crispEdges">
            <path d="M3 1h5v1h2v2h1v1h-1v2H8v1H3V7H1V5H0V4h1V2h2zm0 1v1H2v1H1v1h1v1h1v1h5V6h1V5h1V4H9V3H8V2z" fillRule="evenodd" />
            <path d="M4 3h3v3H4z" />
            {passwordVisible && <>
              <path d="M0 0h3v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H8V8H7V7H6V6H5V5H4V4H3V3H2V2H1V1H0z" fill="var(--bg)" />
              <path d="M1 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H9V8H8V7H7V6H6V5H5V4H4V3H3V2H2V1H1z" />
            </>}
          </svg>
        </button>
      </div>
      {error && <span className={styles.fieldError} id={`${id}-error`}>{error}</span>}
    </div>
  )
}
