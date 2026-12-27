// EPİAŞ Şeffaflık Platformu istemcisi (PTF ve YEKDEM birim maliyeti).
// Kaynak: https://seffaflik.epias.com.tr/electricity-service/technical/en/index.html
import { epiasDate } from './dates.mjs'

const AUTH_URL = 'https://giris.epias.com.tr/cas/v1/tickets'
const BASE_URL = 'https://seffaflik.epias.com.tr/electricity-service'
const REQUEST_GAP_MS = 400 // istekler arası kısa bekleme (rate limit'e saygı)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Kullanıcı adı/şifre ile TGT (2 saat geçerli bilet) alır. */
export async function getTgt(username, password) {
  const res = await fetch(AUTH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/plain' },
    body: new URLSearchParams({ username, password }).toString(),
  })
  const text = (await res.text()).trim()
  if (res.status !== 201 || !text.startsWith('TGT-')) {
    throw new Error(`EPİAŞ girişi başarısız (HTTP ${res.status}). Kullanıcı adı/şifreyi kontrol edin.`)
  }
  return text
}

async function postItems(tgt, path, startDate, endDate, label) {
  await sleep(REQUEST_GAP_MS)
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', TGT: tgt },
    body: JSON.stringify({ startDate, endDate }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json) {
    const reason = json?.errors?.[0]?.errorMessage ?? res.statusText
    throw new Error(`${label}: HTTP ${res.status} ${reason}`)
  }
  return json.items ?? json.body?.items ?? []
}

/**
 * Gün öncesi piyasa takas fiyatı (PTF), TL/MWh, saatlik.
 * Servis bitişi gün olarak okur; bitiş saati 00:00 gönderilir.
 */
export async function fetchPtf(tgt, startDay, endDay) {
  const items = await postItems(tgt, '/v1/markets/dam/data/mcp', epiasDate(startDay), epiasDate(endDay), `PTF ${startDay}→${endDay}`)
  return items
    .filter((i) => typeof i.price === 'number')
    .map((i) => ({ day: String(i.date).slice(0, 10), price: i.price }))
}

/** YEKDEM birim maliyeti sürümleri, TL/MWh. Aralık en fazla 1 yıl; iki uç da ayın ilk günüdür. */
export async function fetchSupportCosts(tgt, firstMonthStart, lastMonthStart) {
  return postItems(tgt, '/v1/renewables/data/unit-cost', epiasDate(firstMonthStart), epiasDate(lastMonthStart), 'YEKDEM birim maliyeti')
}
