export interface Point {
  x: number
  y: number
}

/** Yatay ve dikey parçalardan oluşan, köşeleri yuvarlatılmış SVG yolu. */
export function cablePath(points: readonly Point[], radius: number): string {
  if (points.length < 2) return ''
  const last = points.length - 1
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`
      if (i === last) return `L${p.x} ${p.y}`
      const r = Math.min(radius, distance(p, points[i - 1]) / 2, distance(p, points[i + 1]) / 2)
      const start = towards(p, points[i - 1], r)
      const end = towards(p, points[i + 1], r)
      return `L${start.x} ${start.y} Q${p.x} ${p.y} ${end.x} ${end.y}`
    })
    .join(' ')
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function towards(from: Point, to: Point, length: number): Point {
  const total = distance(from, to)
  if (total === 0) return from
  return { x: from.x + ((to.x - from.x) / total) * length, y: from.y + ((to.y - from.y) / total) * length }
}
