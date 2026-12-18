'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Arrow } from '../ui/arrow'
import { siteLinks } from './site-navigation'
import { PixelMark, conversationPixels } from '../ui/pixel-mark'
import styles from './mobile-menu.module.css'
import header from '../../styles/site.module.css'

const links = [
  ['/', 'Главная'],
  siteLinks.events,
  siteLinks.sitconf,
  siteLinks.volunteer,
  ['/speaker/apply', 'Подать доклад'],
  siteLinks.about,
]

export function MobileMenu({ logo, themeSwitch, profileAvatar }: {
  logo: ReactNode
  themeSwitch: ReactNode
  profileAvatar: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    dialog.current?.close()
  }, [pathname])

  useEffect(() => {
    const mobile = matchMedia('(max-width: 740px)')
    const closeOnDesktop = () => {
      if (!mobile.matches) dialog.current?.close()
    }
    mobile.addEventListener('change', closeOnDesktop)
    return () => mobile.removeEventListener('change', closeOnDesktop)
  }, [])

  function show() {
    const menu = dialog.current
    if (!menu || menu.open) return
    menu.showModal()
    menu.scrollTop = 0
    setOpen(true)
  }

  function close() {
    dialog.current?.close()
  }

  return (
    <>
      <button ref={trigger} type="button" className={`${header.login} ${header.menuButton}`} aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded={open} onClick={show}>Меню</button>
      <dialog ref={dialog} id="mobile-menu" className={styles.dialog} aria-labelledby="mobile-menu-title" onClose={() => {
        setOpen(false)
        trigger.current?.focus({ preventScroll: true })
      }}>
        <div className={styles.top}>
          <Link href="/" aria-label="SITC — главная" className={header.logoLink} onNavigate={close}>{logo}</Link>
          <div className={styles.actions}>
            {themeSwitch}
            <button type="button" className={`${header.login} ${styles.close}`} onClick={close} autoFocus>Закрыть</button>
          </div>
        </div>
        <section className={styles.hero}>
          <h2 id="mobile-menu-title"><PixelMark rows={conversationPixels} className={styles.mark} height={23} />Меню SITC</h2>
          <p>Разделы портала и личный кабинет.</p>
        </section>
        <nav className={styles.panel} aria-label="Разделы портала">
          {links.map(([href, label]) => (
            <Link key={href} href={href} onNavigate={close}>{label} <Arrow /></Link>
          ))}
        </nav>
        {profileAvatar ? (
          <div className={styles.panel}>
            <Link href="/profile" className={styles.profileLink} onNavigate={close}>
              {profileAvatar}
              <span>Мой профиль <Arrow /></span>
            </Link>
          </div>
        ) : (
          <section className={styles.panel} aria-labelledby="menu-account">
            <h3 id="menu-account">Аккаунт</h3>
            <p>Подайте заявку или проверьте её статус.</p>
            <Link href="/login" onNavigate={close}>Войти <Arrow /></Link>
          </section>
        )}
      </dialog>
    </>
  )
}
