import { useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'

interface Building {
  x: number
  w: number
  h: number
}

const BASE = 320
const FAR: readonly Building[] = [
  { x: 0, w: 70, h: 90 }, { x: 78, w: 46, h: 140 }, { x: 130, w: 84, h: 105 }, { x: 222, w: 52, h: 170 }, { x: 282, w: 92, h: 120 },
  { x: 384, w: 44, h: 150 }, { x: 436, w: 96, h: 84 }, { x: 540, w: 60, h: 118 }, { x: 610, w: 110, h: 76 }, { x: 730, w: 58, h: 112 },
  { x: 796, w: 90, h: 90 }, { x: 894, w: 50, h: 156 }, { x: 952, w: 82, h: 122 }, { x: 1042, w: 48, h: 184 }, { x: 1098, w: 94, h: 130 },
  { x: 1200, w: 56, h: 165 }, { x: 1264, w: 78, h: 108 }, { x: 1350, w: 90, h: 142 },
]
const NEAR: readonly Building[] = [
  { x: -10, w: 96, h: 128 }, { x: 94, w: 62, h: 82 }, { x: 164, w: 74, h: 156 }, { x: 246, w: 100, h: 72 }, { x: 354, w: 58, h: 104 },
  { x: 1010, w: 66, h: 92 }, { x: 1084, w: 88, h: 140 }, { x: 1180, w: 70, h: 78 }, { x: 1258, w: 84, h: 168 }, { x: 1350, w: 100, h: 112 },
]
const PYLONS = [60, 460, 980, 1380] as const
const WIRE_TOP = 104
/** Akımın izi: uçları aynı noktada, geriye doğru uzayıp sönen katmanlar. Uzunluklar telin yüzdesidir. */
const TRAIL = [
  { length: 9, width: 2, opacity: 0.25 },
  { length: 5.5, width: 2.5, opacity: 0.4 },
  { length: 3, width: 3, opacity: 0.7 },
  { length: 1.4, width: 3.5, opacity: 1 },
] as const
/** İzin tamamı telin sonundan çıkana kadar ilerler. */
const TRAVEL = 100 + TRAIL[0].length

/** Pencerelerin yaklaşık üçte biri ışıklı; dizilim her çizimde aynıdır. */
function litWindows({ x, w, h }: Building, seed: number) {
  const columns = Math.floor((w - 12) / 14)
  const rows = Math.floor((h - 16) / 18)
  return Array.from({ length: columns * rows }, (_, i) => i)
    .filter((i) => (i * 7 + seed * 5 + Math.floor(i / columns) * 3) % 10 < 3)
    .map((i) => ({ x: x + 10 + (i % columns) * 14, y: BASE - h + 12 + Math.floor(i / columns) * 18 }))
}

function wirePath(offset: number) {
  const y = WIRE_TOP + offset
  const stops = [-140, ...PYLONS, 1580]
  return stops.map((x, i) => (i === 0 ? `M${x} ${y}` : `Q${(stops[i - 1] + x) / 2} ${y + 44} ${x} ${y}`)).join(' ')
}

function Pylon({ x }: { x: number }) {
  return (
    <path
      d={`M${x - 24} ${BASE} L${x - 5} 90 L${x} 78 L${x + 5} 90 L${x + 24} ${BASE} M${x - 34} ${WIRE_TOP} H${x + 34} M${x - 28} ${WIRE_TOP + 26} H${x + 28} M${x - 8} 122 L${x + 12} 176 L${x - 17} 240 L${x + 24} ${BASE} M${x + 8} 122 L${x - 12} 176 L${x + 17} 240 L${x - 24} ${BASE}`}
      fill="none"
      strokeWidth="2.5"
      className="stroke-primary"
    />
  )
}

/** Şehir ve enerji hattı. Işık, bölüm ekrana her girdiğinde tellerden bir kez geçer (5 saniyeden kısa); hareketi azaltma tercihinde gösterilmez. */
export function Skyline() {
  const reduceMotion = useReducedMotion()
  const blurId = useId()
  return (
    <svg viewBox="0 0 1440 320" aria-hidden="true" className="absolute bottom-0 left-0 h-auto w-full min-w-[1440px]">
      <defs>
        {/* Teller yatay uzandığı için bulanıklık da yatay: hareket yönünde yumuşar, tel kalınlığında kalır. */}
        <filter id={blurId} filterUnits="userSpaceOnUse" x="0" y={WIRE_TOP - 12} width="1440" height="76">
          <feGaussianBlur stdDeviation="5 0.9" />
        </filter>
      </defs>
      {FAR.map((b) => (
        <rect key={b.x} x={b.x} y={BASE - b.h} width={b.w} height={b.h} fill="oklch(0.5 0.08 255)" opacity="0.55" />
      ))}
      {NEAR.map((b, i) => (
        <g key={b.x}>
          <rect x={b.x} y={BASE - b.h} width={b.w} height={b.h} fill="oklch(0.36 0.08 258)" />
          {litWindows(b, i).map((w) => (
            <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width="6" height="9" className="fill-energy" opacity="0.85" />
          ))}
        </g>
      ))}
      {PYLONS.map((x) => <Pylon key={x} x={x} />)}
      {[0, 26].map((offset, i) => (
        <g key={offset} fill="none">
          <path d={wirePath(offset)} strokeWidth="1.5" className="stroke-primary" />
          {!reduceMotion && (
            <g filter={`url(#${blurId})`} className="stroke-energy">
              {TRAIL.map(({ length, width, opacity }) => (
                <motion.path
                  key={length}
                  d={wirePath(offset)}
                  pathLength="100"
                  strokeWidth={width}
                  strokeLinecap="round"
                  strokeDasharray={`${length} 200`}
                  opacity={opacity}
                  data-wire
                  initial={{ strokeDashoffset: length }}
                  whileInView={{ strokeDashoffset: length - TRAVEL }}
                  transition={{ duration: 3.8, delay: i * 1.1, ease: 'linear' }}
                />
              ))}
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}
