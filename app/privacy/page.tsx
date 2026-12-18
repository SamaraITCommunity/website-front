import type { Metadata } from 'next'
import { Arrow } from '../../components/ui/arrow'
import { DocumentPage } from '../../components/content/document-page'

const title = 'Политика конфиденциальности'

export const metadata: Metadata = { title }

const sections = [
  { id: 'operator', title: 'Оператор и сфера действия' },
  { id: 'data', title: 'Какие данные нужны' },
  { id: 'purposes', title: 'Зачем обрабатываются данные' },
  { id: 'storage', title: 'Хранение, доступ и защита' },
  { id: 'services', title: 'Сторонние сервисы' },
  { id: 'rights', title: 'Ваши права и обращения' },
]

export default function PrivacyPage() {
  return (
    <DocumentPage title={title} mark="privacy" sections={sections} note={{
      title: 'Черновик для согласования',
      link: <a href="https://mintrud.gov.ru/docs/laws/130" target="_blank" rel="noopener noreferrer">Федеральный закон № 152-ФЗ <Arrow external /></a>,
    }} />
  )
}
