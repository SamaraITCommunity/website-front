export function websiteApiUrl(path: string) {
  return new URL(path, process.env.WEBSITE_API_URL ?? 'http://127.0.0.1:8080')
}
