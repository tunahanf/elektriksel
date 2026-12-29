import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { FileSpreadsheet, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { SubscriberType } from '@/config/tariff'
import { MONTH_LABELS, type Scenario } from '@/data/sample'
import { formatKwh } from '@/lib/format'
import { parseNumber, parseUsageCsv, type UsageRow } from '@/lib/usage'
import { parseAnnualKwh, type UsageSource } from '@/lib/usageSource'
import { cn } from '@/lib/utils'
import { ScenarioMenu } from './ScenarioMenu'

const EMPTY_VALUES: readonly string[] = Array(12).fill('')
const MAX_FILE_BYTES = 1024 * 1024
const kwhFormat = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 })

function toRows(labels: readonly string[], values: readonly string[]): UsageRow[] {
  return values.flatMap((v, i) => {
    const kwh = parseNumber(v)
    return kwh !== null && kwh >= 0 ? [{ label: labels[i], kwh }] : []
  })
}

interface UsageInputProps {
  initialAnnualKwh?: number
  onChange: (source: UsageSource) => void
  onSubscriberTypeChange: (type: SubscriberType) => void
}

export function UsageInput({ initialAnnualKwh, onChange, onSubscriberTypeChange }: UsageInputProps) {
  const [labels, setLabels] = useState<readonly string[]>(MONTH_LABELS)
  const [values, setValues] = useState<readonly string[]>(EMPTY_VALUES)
  const [tab, setTab] = useState<string>('annual')
  const [annualRaw, setAnnualRaw] = useState(initialAnnualKwh === undefined ? '' : kwhFormat.format(initialAnnualKwh))
  const [fileName, setFileName] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const annualKwh = parseAnnualKwh(annualRaw)
  const annualInvalid = annualRaw.trim() !== '' && annualKwh === null

  /** Aylık değer girilince yıllık toplam silinir: son girilen geçerlidir. */
  const apply = (nextLabels: readonly string[], nextValues: readonly string[]) => {
    setLabels(nextLabels)
    setValues(nextValues)
    setAnnualRaw('')
    onChange({ kind: 'monthly', rows: toRows(nextLabels, nextValues) })
  }

  const onAnnual = (raw: string) => {
    setAnnualRaw(raw)
    const kwh = parseAnnualKwh(raw)
    if (kwh !== null) onChange({ kind: 'annual', kwh })
    // Alan boşaltılınca varsa aylık değerlere dönülür; geçersiz yazımda eski cevap ekranda kalmaz.
    else onChange(raw.trim() === '' ? { kind: 'monthly', rows: toRows(labels, values) } : { kind: 'none' })
  }

  const loadRows = (rows: readonly UsageRow[]) => {
    const nextLabels = MONTH_LABELS.map((m, i) => rows[i]?.label || m)
    const nextValues = EMPTY_VALUES.map((_, i) => (rows[i] ? kwhFormat.format(rows[i].kwh) : ''))
    apply(nextLabels, nextValues)
  }

  const readFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      toast.error('Dosya çok büyük (en fazla 1 MB).')
      return
    }
    const rows = parseUsageCsv(await file.text())
    if (rows.length === 0) {
      toast.error('Dosyada aylık kWh değeri bulunamadı. Biçimi kontrol edin.')
      return
    }
    setFileName(file.name)
    loadRows(rows)
    toast.success(`${rows.length} aylık tüketim okundu.`)
  }

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) void readFile(file)
  }

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) void readFile(file)
    e.target.value = ''
  }

  const onManual = (index: number, value: string) =>
    apply(labels, values.map((v, i) => (i === index ? value : v)))

  const loadScenario = (scenario: Scenario) => {
    setFileName(null)
    onSubscriberTypeChange(scenario.subscriberType)
    loadRows(scenario.rows)
    setTab('manual')
  }

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="annual">Yıllık Toplam</TabsTrigger>
          <TabsTrigger value="manual">Elle Gir</TabsTrigger>
          <TabsTrigger value="file">Dosya Yükle</TabsTrigger>
        </TabsList>
        <ScenarioMenu onSelect={loadScenario} />
      </div>

      {annualKwh !== null && tab !== 'annual' && (
        <p className="mt-3 rounded-lg bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
          Şu an yıllık toplam kullanılıyor ({formatKwh(annualKwh)}). Buraya aylık değer girerseniz onların toplamı kullanılır.
        </p>
      )}

      <TabsContent value="annual" className="mt-3 grid gap-2">
        <Label htmlFor="annual-kwh">Yıllık Tüketim (kWh)</Label>
        <Input
          id="annual-kwh"
          inputMode="decimal"
          placeholder="3.200"
          value={annualRaw}
          aria-invalid={annualInvalid}
          aria-describedby={annualInvalid ? 'annual-kwh-err' : 'annual-kwh-hint'}
          onChange={(e) => onAnnual(e.target.value)}
          className="h-10 tabular-nums sm:max-w-xs"
        />
        {annualInvalid ? (
          <p id="annual-kwh-err" role="alert" className="text-xs text-destructive">Yıllık tüketiminizi kilovatsaat olarak yazın, örneğin 3.200.</p>
        ) : (
          <p id="annual-kwh-hint" className="text-xs text-muted-foreground">Son 12 faturanızdaki tüketimin toplamını yazın.</p>
        )}
      </TabsContent>

      <TabsContent value="file" className="mt-3">
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors hover:border-ring hover:bg-accent/40',
            dragging && 'border-ring bg-accent/50',
          )}
        >
          {fileName ? <FileSpreadsheet className="size-6 text-saving" /> : <Upload className="size-6 text-muted-foreground" />}
          <span className="text-sm font-medium">{fileName ?? 'CSV dosyasını sürükleyin ya da seçin'}</span>
          <span className="text-xs text-muted-foreground">
            Her satırda dönem ve kWh: <code className="rounded bg-muted px-1">2025-01;412</code> — en fazla son 12 ay kullanılır
          </span>
          <input ref={fileRef} type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={onFile} />
        </label>
      </TabsContent>

      <TabsContent value="manual" className="mt-3">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {values.map((v, i) => (
            <div key={i} className="grid gap-1.5">
              <Label htmlFor={`m-${i}`} className="truncate text-xs text-muted-foreground">{labels[i]}</Label>
              <Input
                id={`m-${i}`}
                inputMode="decimal"
                placeholder="kWh"
                value={v}
                onChange={(e) => onManual(i, e.target.value)}
                className="h-9 tabular-nums"
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Faturanızdaki "Tüketim (kWh)" değerini girin. Eksik aylar ortalamayla tamamlanır.</p>
      </TabsContent>
    </Tabs>
  )
}
