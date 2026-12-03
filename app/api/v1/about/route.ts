import { aboutMock } from '../../../../lib/about'

export function GET() {
  return Response.json(aboutMock)
}
