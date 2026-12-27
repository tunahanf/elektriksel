// EPİAŞ'tan son 12 tamamlanmış ayın PTF (piyasa takas fiyatı) ve YEKDEM (yenilenebilir
// enerji destek) birim maliyetini çeker, src/data/market.json'a yazar.
//   npm run data
// Hesap bilgileri .env'de (EPIAS_USERNAME / EPIAS_PASSWORD); tarayıcıya hiç gitmez.
import { existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { trDay } from './lib/dates.mjs'
import { loadEnv } from './lib/env.mjs'
import { fetchPtf, fetchSupportCosts, getTgt } from './lib/epias.mjs'
import { MONTHS, completedMonths, latestSupportCosts, summarizeMarket } from './lib/market.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/data/market.json')

loadEnv(join(ROOT, '.env'))
const log = (msg) => process.stdout.write(`${msg}\n`)

const round = (n) => Math.round(n * 100) / 100
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length

async function main() {
  const { EPIAS_USERNAME: user, EPIAS_PASSWORD: pass } = process.env
  if (!user || !pass) {
    log(existsSync(OUT) ? '• .env içinde EPİAŞ hesabı yok, mevcut market.json korunuyor.' : '✗ .env içinde EPİAŞ hesabı yok.')
    if (!existsSync(OUT)) process.exitCode = 1
    return
  }

  const tgt = await getTgt(user, pass)
  // Bir ay fazla istenir: son ayın destek maliyeti ay başında henüz yayımlanmamış olabilir.
  const ranges = completedMonths(trDay(), MONTHS + 1)
  const supportCosts = latestSupportCosts(await fetchSupportCosts(tgt, ranges[0].start, ranges.at(-1).start))

  const months = []
  for (const r of ranges) {
    try {
      const rows = await fetchPtf(tgt, r.start, r.end)
      if (rows.length === 0) throw new Error('veri yok')
      const supportTlMwh = supportCosts.has(r.month) ? round(supportCosts.get(r.month)) : undefined
      months.push({ month: r.month, ptfTlMwh: round(avg(rows.map((x) => x.price))), supportTlMwh, hours: rows.length })
      log(`${supportTlMwh === undefined ? '• destek maliyeti yok' : '✓'} ${r.month}: ${rows.length} saat`)
    } catch (error) {
      log(`! ${r.month}: ${error.message}`)
    }
  }

  // Eksik veride hata verir; market.json değişmeden kalır.
  const summary = summarizeMarket(months)
  const data = { source: 'EPİAŞ Şeffaflık Platformu', fetchedAt: new Date().toISOString(), ...summary }
  writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`)
  log(`✓ market.json: ${summary.monthly.length} ay, ort. PTF ${summary.ptfAnnualAvgTlMwh}, ort. YEKDEM ${summary.supportAnnualAvgTlMwh} TL/MWh`)
}

main().catch((error) => {
  process.stderr.write(`✗ ${error.message}\n`)
  process.exitCode = 1
})
