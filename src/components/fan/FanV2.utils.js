export const polar2 = (cx, cy, r, deg) => {
  const rad = (deg * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export function wedgePath(cx, cy, rInner, rOuter, a0, a1) {
  const p1 = polar2(cx, cy, rInner, a0)
  const p2 = polar2(cx, cy, rOuter, a0)
  const p3 = polar2(cx, cy, rOuter, a1)
  const p4 = polar2(cx, cy, rInner, a1)
  const largeArc = a1 - a0 > 180 ? 1 : 0

  return [
    `M ${p1.x} ${p1.y}`,
    `L ${p2.x} ${p2.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p3.x} ${p3.y}`,
    `L ${p4.x} ${p4.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p1.x} ${p1.y}`,
    'Z',
  ].join(' ')
}

export function arcLabelPath(cx, cy, r, a0, a1) {
  const p1 = polar2(cx, cy, r, a0)
  const p2 = polar2(cx, cy, r, a1)
  const largeArc = a1 - a0 > 180 ? 1 : 0
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y}`
}
