import Link from 'next/link'
import styles from './profile.module.css'

export function AccountNav({ active }: { active: 'profile' | 'settings' | 'applications' }) {
  return (
    <nav className={styles.sections} aria-label="Личный кабинет">
      <Link href="/profile" aria-current={active === 'profile' ? 'page' : undefined}>Профиль</Link>
      <Link href="/profile/settings" aria-current={active === 'settings' ? 'page' : undefined}>Настройки</Link>
      <Link href="/profile/applications" aria-current={active === 'applications' ? 'page' : undefined}>Мои заявки</Link>
    </nav>
  )
}
