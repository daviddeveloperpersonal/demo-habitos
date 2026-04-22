import { useMemo, useRef } from 'react'
import { monthCompletion } from '../../data/categories'
import { arcLabelPath, polar2, wedgePath } from './FanV2.utils'

function CenterAvatar({ cx, cy, r, label }) {
  const ri = r - 1

  return (
    <g>
      <defs>
        <clipPath id="avatarClip">
          <circle cx={cx} cy={cy} r={ri} />
        </clipPath>
        <linearGradient id="avatarOverlay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.5} />
        </linearGradient>
      </defs>

      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#E5E5EA" strokeWidth="1.25" />
      <image
        href={`${import.meta.env.BASE_URL}avatar.jpg`}
        x={cx - ri}
        y={cy - ri}
        width={ri * 2}
        height={ri * 2}
        clipPath="url(#avatarClip)"
        preserveAspectRatio="xMidYMid slice"
      />
      <circle cx={cx} cy={cy} r={ri} fill="url(#avatarOverlay)" clipPath="url(#avatarClip)" />
      <text
        x={cx}
        y={cy + 18}
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        letterSpacing="0.04em"
        fill="#FFFFFF"
      >
        @mara.k
      </text>
      <text
        x={cx}
        y={cy + 33}
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="0.28em"
        fill="#FFFFFF"
        fillOpacity={0.75}
      >
        {label}
      </text>
    </g>
  )
}

export default function FanV2({
  size = 390,
  height = 260,
  selected = null,
  onSelect,
  categories = [],
  activities = {},
  monthGrid = [],
  label = 'HABITOS',
}) {
  const touchRef = useRef(null)
  const cx = size / 2
  const cy = height - 10
  const rCenter = 44
  const rInner = rCenter + 6
  const rOuterBase = Math.min(cx - 16, height - 14)
  const rLabel = rOuterBase + 16
  const gapDeg = 1
  const wedgeDeg = (180 - gapDeg * categories.length) / categories.length

  const segments = useMemo(
    () =>
      categories.map((cat, index) => {
        const a0 = 180 + index * (wedgeDeg + gapDeg) + gapDeg / 2
        const a1 = a0 + wedgeDeg
        const isSelected = selected === cat.id
        const hasSelection = selected !== null
        const outerRadius = isSelected ? rOuterBase : hasSelection ? rOuterBase - 8 : rOuterBase - 2
        const opacity = isSelected || !hasSelection ? 1 : 0.38
        const mid = a0 + (a1 - a0) / 2
        const badgePoint = polar2(cx, cy, (rInner + outerRadius) / 2, mid)
        const count = monthCompletion(cat.id, activities, monthGrid)

        return {
          ...cat,
          a0,
          a1,
          mid,
          isSelected,
          opacity,
          outerRadius,
          badgePoint,
          count,
        }
      }),
    [activities, categories, cx, cy, monthGrid, rInner, rOuterBase, selected, wedgeDeg],
  )

  const cycleSelection = (delta) => {
    if (!categories.length) {
      return
    }

    const currentIndex = selected ? categories.findIndex((cat) => cat.id === selected) : 0
    const safeIndex = currentIndex < 0 ? 0 : currentIndex
    const nextIndex = (safeIndex + delta + categories.length) % categories.length
    onSelect?.(categories[nextIndex].id)
  }

  const storeStart = (point) => {
    touchRef.current = point
  }

  const handleSwipe = (point) => {
    if (!touchRef.current) {
      return
    }

    const dx = point.x - touchRef.current.x
    const dy = point.y - touchRef.current.y

    if (Math.abs(dx) > 40 && Math.abs(dy) < 40) {
      cycleSelection(dx > 0 ? -1 : 1)
    }

    touchRef.current = null
  }

  return (
    <div
      onMouseDown={(event) => storeStart({ x: event.clientX, y: event.clientY })}
      onMouseUp={(event) => handleSwipe({ x: event.clientX, y: event.clientY })}
      onMouseLeave={() => {
        touchRef.current = null
      }}
      onTouchStart={(event) => {
        const touch = event.touches[0]
        storeStart({ x: touch.clientX, y: touch.clientY })
      }}
      onTouchEnd={(event) => {
        const touch = event.changedTouches[0]
        if (touch) {
          handleSwipe({ x: touch.clientX, y: touch.clientY })
        }
      }}
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'auto',
      }}
    >
      <svg
        viewBox={`0 0 ${size} ${height + 30}`}
        style={{ width: 'min(100%, 390px)', height: 'auto', overflow: 'visible' }}
        role="img"
        aria-label="Habit categories fan selector"
      >
        <defs>
          <filter id="fanShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="7" stdDeviation="10" floodOpacity="0.14" />
          </filter>
        </defs>

        {segments.map((segment) => (
          <g key={segment.id} style={{ cursor: 'pointer' }} onClick={() => onSelect?.(segment.id)}>
            <path
              d={wedgePath(cx, cy, rInner, segment.outerRadius, segment.a0, segment.a1)}
              fill={segment.color}
              opacity={segment.opacity}
              filter={segment.isSelected ? 'url(#fanShadow)' : undefined}
            />

            <path
              id={`label-${segment.id}`}
              d={arcLabelPath(cx, cy, rLabel, segment.a0 + 0.5, segment.a1 - 0.5)}
              fill="none"
            />

            <text
              fontSize="9.5"
              fontWeight="700"
              letterSpacing="0.22em"
              fill={segment.isSelected ? segment.color : '#8A8A8A'}
              opacity={segment.isSelected || selected === null ? 1 : 0.9}
            >
              <textPath href={`#label-${segment.id}`} startOffset="50%" textAnchor="middle">
                {segment.name}
              </textPath>
            </text>

            <g opacity={segment.isSelected ? 1 : segment.opacity}>
              <circle
                cx={segment.badgePoint.x}
                cy={segment.badgePoint.y}
                r={segment.isSelected ? 14 : 11}
                fill={segment.isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.88)'}
              />
              <text
                x={segment.badgePoint.x}
                y={segment.badgePoint.y + (segment.isSelected ? 4 : 3)}
                textAnchor="middle"
                fontSize={segment.isSelected ? 13 : 10}
                fontWeight="700"
                fill={segment.color}
              >
                {segment.count}
              </text>
            </g>
          </g>
        ))}

        <CenterAvatar cx={cx} cy={cy - 6} r={rCenter} label={label} />
      </svg>
    </div>
  )
}
