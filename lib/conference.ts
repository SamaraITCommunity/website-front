import { conferenceArchive, type EventCard } from './events'

export const conferenceDemo: EventCard = {
  ...conferenceArchive,
  id: 'sitconf-soft-skills-demo',
  slug: 'sitconf-soft-skills-demo',
  startsAt: '2027-10-23T11:00:00+04:00',
  endsAt: '2027-10-23T18:00:00+04:00',
  period: 'upcoming',
  destination: { type: 'internal', path: '/events/sitconf-soft-skills-demo' },
}

export const conferenceImages = '/design/conference'
export const conferenceVenue = {
  name: 'Коворкинг YellowRockets',
  address: 'Самара, ул. Ново-Садовая, 23',
  map: 'https://yandex.ru/maps/?text=' + encodeURIComponent('Самара, Ново-Садовая улица, 23'),
}

export const speakers = [
  { name: 'Сергей Семикин', role: 'Заместитель IT-директора по техподдержке и эксплуатации, ООО «Алгоритм»', photo: 'sergey-semikin' },
  { name: 'Павел Гордеев', role: 'Lead Java Developer, Т-Банк', photo: 'pavel-gordeev' },
  { name: 'Ирина Орлова', role: 'Руководитель комитета конструктивных коммуникаций сети бизнес-клубов «Деловые связи»', photo: 'irina-orlova' },
  { name: 'Алексей Сундуков', role: 'Инженер-программист, Flowwow', photo: 'alexey-sundukov' },
  { name: 'Александра Сергеева', role: 'HR BP', photo: 'alexandra-sergeeva' },
  { name: 'Варвара Ланцова', role: 'Senior T&D, Звук', photo: 'varvara-lantsova' },
]

export const organizers = [
  { name: 'Алексей Сундуков', role: 'Инженер-программист', photo: 'organizer-alexey' },
  { name: 'Алина Филиппенко', role: 'TeamLead Frontend', photo: 'alina-filippenko' },
  { name: 'Максим Ковалевский', role: 'Backend developer', photo: 'maxim-kovalevsky' },
  { name: 'Михаил Жирнов', role: 'Test Automation Engineer', photo: 'mikhail-zhirnov' },
]

export const partners = [
  { name: 'Startup Samara', logo: 'startup-samara' },
  { name: 'YellowRockets', logo: 'yellowrockets' },
  { name: 'Минэкономразвития Самарской области', logo: 'samara-ministry' },
  { name: 'Додо Пицца', logo: 'dodo-pizza' },
]

export const conferenceSchedule = [
  { time: '11:00–11:10', title: 'Открытие' },
  { time: '11:10–12:00', title: 'А вы знаете зачем пришли на конференцию?', speaker: speakers[0], description: 'Пять вопросов помогают понять свои ожидания от конференции и решить, как провести время на ней.' },
  { time: '12:00–12:50', title: 'Научись говорить на птичьем языке бизнеса', speaker: speakers[1], description: 'Как объяснять технические решения на языке бизнеса, выяснять потребности заказчика и связывать цели и сроки с результатом проекта.' },
  { time: '13:00–13:50', title: 'Инструкции к ясности в коммуникациях', speaker: speakers[2], description: 'На примерах из медиации, переговоров и IT-аналитики Ирина показывает, как выстроить ясный диалог с коллегами и заказчиками.' },
  { time: '14:00–15:00', title: 'Обед' },
  { time: '15:00–15:50', title: 'Поиск работы, я на рынке, что дальше? 🤔', speaker: speakers[3], description: 'Как организовать поиск работы: следить за рынком, вести воронку, читать вакансии, замечать красные флаги, писать резюме, проходить интервью и оценивать офер.' },
  { time: '16:00–16:50', title: 'Разработчик + EQ = Денежки', speaker: speakers[4], description: 'Кому и зачем в IT нужен эмоциональный интеллект. На докладе разбирали, как лучше понимать реакции коллег, отвечать без обид и практиковать эти навыки.' },
  { time: '17:00–17:50', title: 'Чего боятся люди в айти: когнитивные ошибки и популярные страхи тех, кто строит карьеру в ИТ', speaker: speakers[5], description: 'Какие страхи и когнитивные искажения встречаются у IT-специалистов и как с ними справляться, чтобы увереннее развиваться в профессии.' },
]
