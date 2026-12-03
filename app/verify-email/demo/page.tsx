import { redirect } from 'next/navigation'
import { pendingRegistration } from '../../../lib/registration-mock'

export default async function DemoEmailPage() {
  const pending = await pendingRegistration()
  redirect(pending ? `/verify-email?token=${encodeURIComponent(pending.token)}` : '/verify-email')
}
