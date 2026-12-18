import Link from 'next/link'
import { Arrow } from '../ui/arrow'
import { SiteSectionLinks } from './site-navigation'
import styles from '../../styles/site.module.css'

const socialLinks = [
  ['https://t.me/samara_it', 'Telegram'],
  ['https://www.youtube.com/@SamaraITCommunity', 'YouTube'],
  ['https://github.com/SamaraITCommunity', 'GitHub'],
]

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>SITC · IT-сообщество Самары</p>
      <nav aria-label="Разделы сайта и соцсети">
        <SiteSectionLinks />
        {socialLinks.map(([href, label]) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer">
            {label} <Arrow external />
          </a>
        ))}
      </nav>
      <nav aria-label="Документы">
        <Link href="/code-of-conduct">Code of Conduct</Link>
        <Link href="/privacy">Политика конфиденциальности</Link>
      </nav>
    </footer>
  )
}
