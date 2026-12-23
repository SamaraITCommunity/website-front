// Convert detail links supplied by the API or saved before static export.
export function staticPath(path: string) {
  const match = /^\/(events|volunteer)\/([^/?#]+)(\/apply)?\/?(\?[^#]*)?(#.*)?$/.exec(path)
  if (!match) return path
  const [, section, value, apply, search, hash] = match
  if (section === 'events' && apply) return path
  const params = new URLSearchParams(search)
  const event = section === 'events'
  const page = event ? 'detail' : apply ? 'apply' : 'task'
  try {
    params.set(event ? 'slug' : 'id', decodeURIComponent(value))
  } catch {
    return '/404/'
  }
  return `/${section}/${page}/?${params}${hash ?? ''}`
}

export function taskPath(id: string, apply = false) {
  return `/volunteer/${apply ? 'apply' : 'task'}/?id=${encodeURIComponent(id)}`
}
