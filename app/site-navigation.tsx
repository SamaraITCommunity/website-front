import Link from 'next/link'

export const siteLinks = {
  events: ['/events', 'События'],
  sitconf: ['/sitconf', 'SITConf'],
  volunteer: ['/volunteer', 'Волонтёрам'],
  about: ['/about', 'О SITC'],
} as const

export function SiteSectionLinks() {
  return Object.values(siteLinks).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)
}
