import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { loadEnvFile } from 'node:process'

const mode = process.argv[2]
if (!['development', 'production'].includes(mode)) throw new Error('Unknown build mode')

for (const path of [`.env.${mode}.local`, '.env.local', `.env.${mode}`]) {
  if (existsSync(path)) loadEnvFile(path)
}

const url = new URL(process.env.NEXT_PUBLIC_API_URL)
const otherHost = mode === 'development' ? 'api.sitcommunity.ru' : 'dev-api.sitcommunity.ru'
if (url.hostname === otherHost || url.pathname !== '/api/v1' || url.search || url.hash || url.username || url.password) {
  throw new Error(`Invalid NEXT_PUBLIC_API_URL for ${mode}`)
}

const next = createRequire(import.meta.url).resolve('next/dist/bin/next')
const result = spawnSync(process.execPath, [next, 'build', ...process.argv.slice(3)], { stdio: 'inherit' })
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)

const chunks = '.next/static/chunks'
const bundled = readdirSync(chunks, { recursive: true }).some(file =>
  file.endsWith('.js') && readFileSync(`${chunks}/${file}`, 'utf8').includes(url.href)
)
if (!bundled) throw new Error('Browser API URL missing from build')
console.log(`SITC ${mode} API: ${url.href}`)
