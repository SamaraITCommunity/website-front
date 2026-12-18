import type { Metadata } from 'next'
import { SitConfView } from '../../components/sitconf/sitconf-view'

export const metadata: Metadata = {
  title: 'SITConf · Конференции и митапы SITC',
  description: 'Предстоящие события и архив конференций и митапов сообщества SITC в Самаре.',
}

export default function SitConfPage() {
  return <SitConfView />
}
