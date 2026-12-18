import type { Metadata } from 'next'
import Link from 'next/link'
import { Arrow } from '../../components/ui/arrow'
import { DocumentPage } from '../../components/content/document-page'

const title = 'Code of Conduct'

export const metadata: Metadata = { title }

const sections = [
  { id: 'scope', title: 'Где действуют правила' },
  { id: 'communication', title: 'Как мы общаемся' },
  { id: 'unacceptable-behavior', title: 'Какое поведение недопустимо' },
  { id: 'reporting', title: 'Как сообщить о нарушении' },
  { id: 'response', title: 'Что происходит после обращения' },
]

export default function CodeOfConductPage() {
  return (
    <DocumentPage title={title} mark="conduct" sections={sections} note={{
      title: 'Канал для частных обращений',
      link: <Link href="/about#contacts">Контакты SITC <Arrow /></Link>,
    }} />
  )
}
