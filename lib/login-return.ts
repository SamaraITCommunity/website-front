export function loginReturnPath(value: unknown) {
  if (value === '/profile/settings' || value === '/profile/applications' || value === '/speaker/apply') return value
  if (typeof value === 'string' && /^\/speaker\/apply\?event=[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return value
  return typeof value === 'string' && /^\/volunteer\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/apply)?$/.test(value) ? value : null
}
