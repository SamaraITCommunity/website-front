import type { components } from './api-schema'

type EventCard = components['schemas']['EventCard']
export type Home = components['schemas']['Home']

const engineering = {
  id: 'engineering-evening',
  slug: 'engineering-evening',
  title: 'Инженерный вечер SITC',
  summary: 'Практические доклады об интерфейсах, тестировании API и надёжности сервисов.',
  type: { id: 'meetup', label: 'Митап' },
  format: 'offline',
  organizer: 'sitc',
  organizerName: 'SITC',
  city: 'Самара',
  startsAt: '2027-02-20T12:00:00+04:00',
  endsAt: '2027-02-20T18:00:00+04:00',
  timezone: 'Europe/Samara',
  dateStatus: 'scheduled',
  period: 'upcoming',
  cover: { url: '/design/imgSitConf.png', alt: '' },
  destination: { type: 'internal', path: '/events/engineering-evening' },
} satisfies EventCard

// Demo content from the design, served with the public API response shape.
export const homeMock = {
  heroEvent: engineering,
  upcomingEvents: [
    engineering,
    {
      ...engineering,
      id: 'samara-it-teams',
      slug: 'samara-it-teams',
      title: 'Встреча IT-команд Самары',
      summary: 'Обсуждение процессов и практик местных IT-команд.',
      organizer: 'partner',
      organizerName: null,
      startsAt: '2027-02-20T16:00:00+04:00',
      endsAt: null,
      cover: null,
      destination: { type: 'external', url: 'https://example.com/' },
    },
    {
      ...engineering,
      id: 'api-testing',
      slug: 'api-testing',
      title: 'Обсуждаем тестирование API',
      summary: 'Встреча о тестировании API',
      format: 'online',
      city: null,
      startsAt: '2027-02-27T12:00:00+04:00',
      endsAt: null,
      cover: null,
      destination: { type: 'internal', path: '/events/api-testing' },
    },
  ],
  openVolunteerTasks: [
    {
      id: 'welcome-guests',
      title: 'Встретить гостей',
      summary: 'Помочь гостям на площадке',
      event: { id: engineering.id, slug: engineering.slug, title: 'Инженерный вечер', startsAt: engineering.startsAt, isPast: false },
      project: null,
      deadlineAt: '2027-02-18T23:59:00+04:00',
      skills: [{ id: 'communication', label: 'общение' }],
    },
    {
      id: 'stream',
      title: 'Помочь с трансляцией',
      summary: 'Подготовить трансляцию',
      event: { id: 'api-testing', slug: 'api-testing', title: 'Тестирование API', startsAt: '2027-02-27T12:00:00+04:00', isPast: false },
      project: null,
      deadlineAt: '2027-02-25T23:59:00+04:00',
      skills: [{ id: 'obs', label: 'OBS' }],
    },
    {
      id: 'talk-cards',
      title: 'Подготовить карточки докладов',
      summary: 'Собрать карточки докладов в Figma',
      event: null,
      project: { id: 'meetups', title: 'Митапы SITC' },
      deadlineAt: '2027-02-26T23:59:00+04:00',
      skills: [{ id: 'figma', label: 'Figma' }],
    },
  ].map(task => ({
    ...task,
    format: null,
    estimatedMinutes: null,
    remainingSlots: 1,
    applicationStatus: 'open' as const,
  })),
  projects: [
    { id: 'sitconf', title: 'SITConf', summary: 'Городская IT-конференция.', logo: null, destination: { type: 'internal', path: '/sitconf' } },
    { id: 'meetups', title: 'Митапы SITC', summary: 'Локальные встречи и разборы рабочих кейсов.', logo: null, destination: { type: 'internal', path: '/events' } },
    { id: 'materials', title: 'Материалы встреч', summary: 'Записи и слайды прошедших событий.', logo: null, destination: { type: 'internal', path: '/events?period=past' } },
  ],
} satisfies Home
