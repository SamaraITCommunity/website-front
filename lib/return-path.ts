export function loginReturnPath(value: unknown) {
  if (typeof value !== 'string') return null
  return /^\/(profile(\/(settings|applications))?|speaker\/apply(\?event=[\w-]+)?|volunteer\/(task|apply)\/\?id=[\w-]+)$/.test(value) ? value : null
}
