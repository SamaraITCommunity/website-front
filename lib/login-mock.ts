import type { components } from './api-schema'
import { conferenceDemo } from './conference'
import { volunteerTasks } from './volunteer'

export const demoEmail = 'demo@example.com'
export const demoPassword = 'sitc-demo'
export const demoUser: components['schemas']['Me'] = {
  id: 'demo-member',
  email: demoEmail,
  emailVerified: true,
  profile: {
    fullName: 'Анна Соколова',
    city: 'Самара',
    profession: { id: 'qa', label: 'Инженер по тестированию' },
    bio: 'Тестирую API и помогаю на митапах.',
    company: 'Команда «Контур»',
    programmingLanguages: ['TypeScript', 'Python'],
    links: ['https://example.com/anna'],
    avatar: { id: 'demo-avatar', url: '/design/about/olga-vlasova.png', expiresAt: '2099-12-31T23:59:59Z' },
  },
}

export function loginReturnPath(value: unknown) {
  if (value === '/profile/settings' || value === '/profile/applications' || value === '/speaker/apply') return value
  if (value === `/speaker/apply?event=${conferenceDemo.slug}`) return value
  return volunteerTasks.some(task => value === `/volunteer/${task.id}` || value === `/volunteer/${task.id}/apply`) ? String(value) : null
}
