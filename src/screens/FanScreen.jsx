import { useEffect, useMemo } from 'react'
import CategoryDetail from '../components/detail/CategoryDetail'
import DaySheetV2 from '../components/detail/DaySheetV2'
import FanV2 from '../components/fan/FanV2'
import CategoryStrip from '../components/layout/CategoryStrip'
import MonthHeader from '../components/layout/MonthHeader'
import TabBar from '../components/layout/TabBar'
import { currentStreak } from '../data/categories'
import { buildMonthGrid, monthLabel, todayISO } from '../data/dateUtils'
import useAppStore from '../store/useAppStore'
import CalendarScreen from './CalendarScreen'
import ProfileScreen from './ProfileScreen'
import StatsScreen from './StatsScreen'

const MOTIVATIONS = [
  '¡Cada día cuenta. Sigue construyendo tu racha!',
  'La consistencia supera a la intensidad. Paso a paso.',
  'El mejor momento para empezar fue ayer. El segundo mejor es hoy.',
  'Pequeños avances diarios llevan a grandes resultados.',
  'Tus hábitos definen tu dirección.',
]

function MotivationCard({ cat, streak }) {
  const msgIndex = cat.id.length % MOTIVATIONS.length
  const msg = MOTIVATIONS[msgIndex]

  return (
    <div
      style={{
        margin: '8px 18px 0',
        borderRadius: 20,
        padding: '18px 20px',
        background: `${cat.color}12`,
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.10em',
          color: cat.color,
          marginBottom: 8,
        }}
      >
        {streak > 0 ? `${streak} DÍAS EN RACHA` : 'EMPEZÁ HOY'}
      </div>
      <div style={{ fontSize: 13, color: '#1A1A1A', lineHeight: 1.5 }}>{msg}</div>
    </div>
  )
}

function EmptyDetail() {
  return (
    <div style={{ padding: '40px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>Toca una sección para comenzar</div>
      <div style={{ marginTop: 8, fontSize: 13, lineHeight: 1.5, color: '#8A8A8A' }}>
        Cada color representa una actividad. Seleccioná una para ver tu progreso semanal.
      </div>
    </div>
  )
}

export default function FanScreen() {
  const selected = useAppStore((state) => state.selectedCategory)
  const activeTab = useAppStore((state) => state.activeTab)
  const activeMonth = useAppStore((state) => state.activeMonth)
  const activities = useAppStore((state) => state.activities)
  const categories = useAppStore((state) => state.categories)
  const sheet = useAppStore((state) => state.sheet)
  const prevMonth = useAppStore((state) => state.prevMonth)
  const nextMonth = useAppStore((state) => state.nextMonth)
  const setSelected = useAppStore((state) => state.setSelectedCategory)
  const setActiveTab = useAppStore((state) => state.setActiveTab)
  const setSheet = useAppStore((state) => state.setSheet)

  const cat = categories.find((entry) => entry.id === selected) ?? null
  const monthGrid = useMemo(
    () => buildMonthGrid(activeMonth.year, activeMonth.month),
    [activeMonth.month, activeMonth.year],
  )
  const label = monthLabel(activeMonth.year, activeMonth.month)
  const today = todayISO()
  const streak = cat ? currentStreak(cat.id, activities, monthGrid) : 0

  useEffect(() => {
    const { selectedCategory, activities: storedActivities, categories: storedCategories, setSelectedCategory } = useAppStore.getState()

    if (selectedCategory !== null) {
      return
    }

    const currentDay = todayISO()
    const catWithToday = storedCategories.find((entry) => storedActivities[entry.id]?.[currentDay])

    if (catWithToday) {
      setSelectedCategory(catWithToday.id)
    }
  }, [])

  if (activeTab === 'stats') {
    return <StatsScreen />
  }

  if (activeTab === 'cal') {
    return <CalendarScreen />
  }

  if (activeTab === 'me') {
    return <ProfileScreen />
  }

  return (
    <main
      style={{
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'lavender',
        maxWidth: 430,
        margin: '0 auto',
        position: 'relative',
        color: '#1A1A1A',
        width: '100%',
      }}
    >
      <div style={{ flexShrink: 0, paddingTop: 60 }}>
        <MonthHeader label={label} onPrev={prevMonth} onNext={nextMonth} />
      </div>

      <div style={{ flexShrink: 0, padding: '8px 18px 0' }}>
        <FanV2
          selected={selected}
          onSelect={setSelected}
          categories={categories}
          activities={activities}
          monthGrid={monthGrid}
          label={label}
        />
      </div>

      <CategoryStrip selected={selected} onSelect={setSelected} />

      <div className="screen-scroll hide-scrollbar" style={{ paddingBottom: 83 }}>
        {cat ? (
          <>
            <CategoryDetail
              key={`${cat.id}-${activeMonth.year}-${activeMonth.month}`}
              cat={cat}
              monthGrid={monthGrid}
              today={today}
              onTapDay={setSheet}
            />
            <MotivationCard cat={cat} streak={streak} />
          </>
        ) : (
          <EmptyDetail />
        )}
      </div>

      <TabBar active={activeTab} onChange={setActiveTab} />
      {sheet ? <DaySheetV2 key={`${sheet.cat.id}-${sheet.weekIdx}-${sheet.dayIdx}`} {...sheet} onClose={() => setSheet(null)} /> : null}
    </main>
  )
}
