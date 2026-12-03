import { demoPassword } from '../../../../lib/login-mock'

export async function DELETE(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const input = await request.json().catch(() => null)
  if (typeof input?.currentPassword !== 'string' || !input.currentPassword) {
    return Response.json({ code: 'VALIDATION_ERROR', message: 'Введите текущий пароль.' }, { status: 422, headers })
  }
  if (input.currentPassword !== demoPassword) {
    return Response.json({ code: 'INVALID_CURRENT_PASSWORD', message: 'Текущий пароль указан неверно.' }, { status: 403, headers })
  }

  // The account and its edits live only in the demo tab.
  return new Response(null, { status: 204, headers })
}
