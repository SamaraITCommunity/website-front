export function loginReturnPath(value: unknown) {
  if (typeof value !== 'string') return null
  return /^\/(profile(\/(settings|applications))?|speaker\/apply(\?event=[\w-]+)?|volunteer\/[\w-]+(\/apply)?)$/.test(value) ? value : null
}
