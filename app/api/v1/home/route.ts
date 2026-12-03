import { homeMock } from '../../../../lib/home'

export function GET() {
  return Response.json(homeMock)
}
