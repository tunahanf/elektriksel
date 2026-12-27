import { z } from 'zod'
import type { UsageAnalysis } from './usage'

export const contactSchema = z.object({
  fullName: z.string().trim().min(3, 'Ad soyad en az 3 karakter olmalı').max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .pipe(z.string().regex(/^(\+90|0)?5\d{9}$/, 'Geçerli bir cep telefonu girin (05xx xxx xx xx)')),
  email: z.string().trim().email('Geçerli bir e-posta girin'),
  note: z.string().trim().max(500, 'Not en fazla 500 karakter olabilir').optional(),
  consent: z.literal(true, { error: 'Devam etmek için bu onayı vermeniz gerekiyor' }),
})

export type ContactInput = z.input<typeof contactSchema>
export type Contact = z.output<typeof contactSchema>

export interface QuoteRequest {
  id: string
  createdAt: string
  province: string
  regionId: string
  subscriberType: string
  supplierIds: readonly string[]
  contact: Contact
  usage: Pick<UsageAnalysis, 'annualKwh' | 'monthlyAvgKwh' | 'status' | 'isAnnualized'>
}

const STORAGE_KEY = 'elektriksel:quote-requests'

function readAll(): QuoteRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as QuoteRequest[]) : []
  } catch {
    return []
  }
}

/**
 * Talebi kaydeder. Şimdilik tarayıcıda saklanır; backend hazır olduğunda
 * burası API çağrısıyla (POST /api/quote-requests) değiştirilecek.
 */
export async function submitQuoteRequest(input: Omit<QuoteRequest, 'id' | 'createdAt'>): Promise<QuoteRequest> {
  const request: QuoteRequest = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...readAll(), request]))
  } catch (error) {
    throw new Error('Talebiniz kaydedilemedi, lütfen tekrar deneyin.', { cause: error })
  }
  return request
}
