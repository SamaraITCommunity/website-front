'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useAccount } from '../../lib/account'
import { themeStorageKey } from '../../lib/site-theme'
import styles from '../../styles/site.module.css'
import { ThemeSwitchArt } from './theme-switch-art'
import { MobileMenu } from './mobile-menu'
import { SiteSectionLinks } from './site-navigation'

export function Header({ logo }: { logo: ReactNode }) {
  const path = usePathname().replace(/\/$/, '')
  const account = useAccount(path !== '/about' && path !== '/404')
  const name = account?.profile.fullName?.split(/\s+/)[0] ?? 'Профиль'
  const photo = account?.profile.avatar
  const avatar = photo
    ? <img className={styles.avatar} src={photo.url} width={24} height={24} alt="" />
    : <span className={styles.avatar} aria-hidden="true">{name.slice(0, 1)}</span>
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => {
      const theme = document.documentElement.dataset.theme
      setDark(theme ? theme === 'dark' : media.matches)
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  function toggleTheme() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    setDark(!dark)
    try { localStorage.setItem(themeStorageKey, theme) } catch {}
  }

  const themeSwitch = (
    <button type="button" className={styles.theme} onClick={toggleTheme} aria-label="Тёмная тема" aria-pressed={dark}><ThemeSwitchArt /></button>
  )

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink} aria-label="SITC — главная">
        {logo}
      </Link>
      <nav className={styles.desktopNav} aria-label="Разделы сайта"><SiteSectionLinks /></nav>
      <div className={styles.headerActions}>
        {themeSwitch}
        {account ? (
          <Link href="/profile" aria-label="Мой профиль" className={`${styles.login} ${styles.desktopLogin} ${styles.accountLink}`}>
            {avatar}
            <span className={styles.accountName}>{name}</span>
          </Link>
        ) : <Link href="/login" className={`${styles.login} ${styles.desktopLogin}`}>Войти</Link>}
        <MobileMenu logo={logo} themeSwitch={themeSwitch} profileAvatar={account ? avatar : null} />
      </div>
    </header>
  )
}
