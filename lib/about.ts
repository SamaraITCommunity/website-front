import type { components } from './api-schema'

export const aboutContent = {
  title: 'IT-сообщество Самары',
  intro: 'Помогаем местным IT-специалистам знакомиться, делиться опытом и делать события вместе.',
  mission: {
    id: 'mission',
    title: 'Делаем обмен опытом доступным',
    body: 'Объединяем местных IT-специалистов. Наши принципы — практическая польза, взаимное уважение и открытые встречи.',
    links: [],
  },
  history: [
    { period: 'Первые встречи', title: 'Первые встречи', description: 'начали собираться для обсуждения рабочих кейсов.' },
    { period: 'SITConf', title: 'SITConf', description: 'выросли до конференции с несколькими направлениями.' },
    { period: 'Сегодня', title: 'Сегодня', description: 'проводим митапы и помогаем командам делиться опытом.' },
  ],
  team: [
    {
      id: 'olga-vlasova', name: 'Ольга Власова', role: 'Программа и работа со спикерами.',
      company: null, photo: { url: '/design/about/olga-vlasova.png', alt: '' }, bio: null, links: [],
    },
    {
      id: 'daniil-rudnev', name: 'Даниил Руднев', role: 'Площадка и команда волонтёров.',
      company: null, photo: { url: '/design/about/daniil-rudnev.png', alt: '' }, bio: null, links: [],
    },
  ],
  participation: [
    { title: 'Прийти на событие', description: 'Выберите ближайшую встречу.', action: { label: 'Открыть события', destination: { type: 'internal', path: '/events' } } },
    { title: 'Стать спикером', description: 'Предложите доклад о рабочем кейсе.', action: { label: 'Стать спикером', destination: { type: 'internal', path: '/speaker/apply' } } },
    { title: 'Стать волонтёром', description: 'Помогите провести встречу.', action: { label: 'Открытые задачи', destination: { type: 'internal', path: '/volunteer' } } },
    { title: 'Стать партнёром', description: 'Предложите площадку, тему или формат сотрудничества.', action: { label: 'Связаться с командой', destination: { type: 'internal', path: '/about#contacts' } } },
  ],
  partners: [] as components['schemas']['Partner'][],
  contacts: [{ name: null, role: 'Организация событий, партнёрства и вопросы сообщества.', email: null, telegram: 'https://t.me/samara_it' }],
  links: [
    { label: 'Telegram', destination: { type: 'external', url: 'https://t.me/samara_it' } },
    { label: 'Code of Conduct', destination: { type: 'internal', path: '/code-of-conduct' } },
  ],
} satisfies components['schemas']['AboutPage']
