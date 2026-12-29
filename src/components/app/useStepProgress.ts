import { useEffect, useState } from 'react'
import type { SubscriberType } from '@/config/tariff'
import { glideDownTo } from '@/lib/glide'
import { usageEntry } from '@/lib/usageEntry'
import type { UsageSource } from '@/lib/usageSource'

export type Step = 1 | 2 | 3

/** Yazmayı bitirdiğini anlamak için beklenen süre; yazının ortasında sayfa kaymaz. */
const SETTLE_MS = 1200
const USAGE_FIELDS = '#annual-kwh, [id^="m-"]'

/** Kullanıcı aylarını girmeye devam ediyor ya da açık bir listeden seçim yapıyor. */
function isBusy(isPartial: boolean): boolean {
  const isTypingMonths = isPartial && document.activeElement?.matches('[id^="m-"]') === true
  return isTypingMonths || document.querySelector('#basla [aria-expanded="true"]') !== null
}

interface Answers {
  province: string | null
  subscriberType: SubscriberType
  source: UsageSource
}

/** Gelinen adım. Kaydırmaya değil doldurulanlara bakar; birinci adım bitince sayfayı cevaba indirir. */
export function useStepProgress({ province, subscriberType, source }: Answers): Step {
  const [step, setStep] = useState<Step>(1)
  const entry = usageEntry(province, source)
  if (entry === 'empty' && step !== 1) setStep(1)

  useEffect(() => {
    if (step !== 1 || entry === 'empty') return
    let timer = 0
    const advance = () => {
      clearTimeout(timer)
      setStep(2)
      // Telefonda klavye cevabın üstünü örtmesin.
      if (window.matchMedia('(pointer: coarse)').matches && document.activeElement instanceof HTMLElement) document.activeElement.blur()
      glideDownTo('degistirmeli-miyim')
    }
    const settle = () => {
      if (isBusy(entry === 'partial')) timer = window.setTimeout(settle, SETTLE_MS)
      else advance()
    }
    const onEnterKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && e.target instanceof Element && e.target.matches(USAGE_FIELDS)) advance()
    }
    timer = window.setTimeout(settle, SETTLE_MS)
    // Tuş bırakılınca: tuşa basmak süren kaydırmayı durdurur, kendi başlattığını durdurmasın.
    window.addEventListener('keyup', onEnterKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keyup', onEnterKey)
    }
  }, [step, entry, province, subscriberType, source])

  // Cevap adımında doldurulacak zorunlu bir alan yok; kullanıcı teklif bölümüne geçince tamamlanır.
  useEffect(() => {
    if (step !== 2) return
    const onEnter = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('#teklif, a[href="#teklif"]')) setStep(3)
    }
    // Bağlantının üstünden sekmeyle geçmek yetmez, bölümün içine girilmiş olmalı.
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.closest('#teklif')) setStep(3)
    }
    document.addEventListener('click', onEnter)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('click', onEnter)
      document.removeEventListener('focusin', onFocus)
    }
  }, [step])

  return step
}
