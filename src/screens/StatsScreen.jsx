import { useMemo } from 'react'
import TabBar from '../components/layout/TabBar'
import { currentStreak, monthCompletion } from '../data/categories'
import { buildMonthGrid, daysInMonth, monthLabel, todayISO } from '../data/dateUtils'
import useAppStore from '../store/useAppStore'

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const CIRCUMFERENCE = 125.66

function ProgressRing({ color, total, value }) {
  const dash = `${(value / total) * CIRCUMFERENCE} ${CIRCUMFERENCE}`

  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="none" stroke="#D4D0CC" strokeWidth="4" />
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeDasharray={dash}
        strokeLinecap="round"
        transform="rotate(-90 24 24)"
      />
      <text x="24" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
        {value}
      </text>
    </svg>
  )
}

function SectionTitle({ children }) {
  return (
    <div
      style={{
        padding: '24px 24px 12px',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.14em',
        color: '#8A8A8A',
      }}
    >
      {children}
    </div>
  )
}

export default function StatsScreen() {
  const activeMonth = useAppStore((state) => state.activeMonth)
  const activities = useAppStore((state) => state.activities)
  const categories = useAppStore((state) => state.categories)
  const setActiveTab = useAppStore((state) => state.setActiveTab)
  const monthGrid = useMemo(
    () => buildMonthGrid(activeMonth.year, activeMonth.month),
    [activeMonth.month, activeMonth.year],
  )
  const headerLabel = monthLabel(activeMonth.year, activeMonth.month)
  const sectionLabel = headerLabel.split(' ')[0]
  const currentMonthDays = daysInMonth(activeMonth.year, activeMonth.month)
  const today = todayISO()

  const monthlyStats = useMemo(
    () =>
      categories.map((cat) => ({
        ...cat,
        completedDays: monthCompletion(cat.id, activities, monthGrid),
        streak: currentStreak(cat.id, activities, monthGrid),
      })),
    [activities, categories, monthGrid],
  )

  const streakRows = useMemo(
    () => [...monthlyStats].sort((left, right) => right.streak - left.streak || left.name.localeCompare(right.name)),
    [monthlyStats],
  )

  const heatmapCells = useMemo(
    () =>
      monthGrid.map((week) =>
        week.map((cell) => {
          const firstMatch = categories.find((cat) => Boolean(activities[cat.id]?.[cell.iso]))

          return {
            ...cell,
            isToday: cell.iso === today,
            color: firstMatch?.color ?? '#D8D3CF',
          }
        }),
      ),
    [activities, categories, monthGrid, today],
  )

  return (
    <main
      style={{
        position: 'absolute',
        inset: 0,
        background: 'lavender',
        overflowY: 'auto',
        paddingTop: 60,
        paddingBottom: 83,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <header style={{ padding: '20px 24px 0' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', color: '#1A1A1A' }}>Estadísticas</h1>
        <div style={{ marginTop: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: '#8A8A8A' }}>
          {headerLabel}
        </div>
      </header>

      <SectionTitle>ESTE MES</SectionTitle>
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 12,
          padding: '0 24px',
        }}
      >
        {monthlyStats.map((cat) => (
          <article
            key={cat.id}
            style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: 16,
              boxShadow: '0 4px 18px rgba(0,0,0,0.10)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <ProgressRing color={cat.color} total={currentMonthDays} value={cat.completedDays} />
            <div style={{ marginTop: 14, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#1A1A1A' }}>
              {cat.name}
            </div>
            <div style={{ marginTop: 6, fontSize: 10, color: '#8A8A8A' }}>{`${cat.completedDays} / ${currentMonthDays} días`}</div>
          </article>
        ))}
      </section>

      <SectionTitle>RACHAS</SectionTitle>
      <section
        style={{
          display: 'grid',
          gap: 8,
          padding: '0 24px',
        }}
      >
        {streakRows.map((cat) => (
          <article
            key={cat.id}
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              padding: '14px 16px',
              boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: cat.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#1A1A1A',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.name}
              </span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: cat.color }}>{`🔥 ${cat.streak} días`}</span>
          </article>
        ))}
      </section>

      <SectionTitle>{sectionLabel}</SectionTitle>
      <section style={{ padding: '0 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            columnGap: 8,
            rowGap: 8,
          }}
        >
          {DAY_LABELS.map((label, index) => (
            <div
              key={`${label}-${index}`}
              style={{
                textAlign: 'center',
                fontSize: 9,
                fontWeight: 700,
                color: '#8A8A8A',
              }}
            >
              {label}
            </div>
          ))}

          {heatmapCells.flat().map((cell) => (
            <div
              key={cell.iso}
              style={{
                aspectRatio: '1',
                minWidth: 0,
                borderRadius: 8,
                background: cell.color,
                border: cell.isToday ? '2px solid #1A1A1A' : '2px solid transparent',
                opacity: cell.isCurrentMonth ? 1 : 0.4,
              }}
              title={cell.iso}
            />
          ))}
        </div>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: 4, background: '#D8D3CF', display: 'inline-block' }} />
          <span style={{ fontSize: 10, color: '#8A8A8A' }}>Sin actividad</span>
          <span style={{ width: 12, height: 12, borderRadius: 4, background: '#60A5FA', display: 'inline-block', marginLeft: 8 }} />
          <span style={{ fontSize: 10, color: '#8A8A8A' }}>Completado</span>
        </div>
      </section>

      <TabBar active="stats" onChange={setActiveTab} />
    </main>
  )
}
