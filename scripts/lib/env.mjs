import { existsSync, readFileSync } from 'node:fs'

/** .env dosyasını okur (bağımlılıksız). Zaten tanımlı ortam değişkenlerini ezmez. */
export function loadEnv(path) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const [, key, raw] = match
    const value = raw.replace(/^['"]|['"]$/g, '')
    if (process.env[key] === undefined) process.env[key] = value
  }
}
