import { useMemo, useState } from 'react'
import MonthHeader from '../components/layout/MonthHeader'
import TabBar from '../components/layout/TabBar'
import { currentStreak, DAYS_FULL, monthCompletion } from '../data/categories'
import { buildMonthGrid, daysInMonth, monthLabel, todayISO } from '../data/dateUtils'
import useAppStore from '../store/useAppStore'

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const MONTH_SHORT = ['', 'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

function dayActivities(cell, activities, categories, filterCatId = null) {
  return categories
    .filter((cat) => filterCatId === null || cat.id === filterCatId)
    .map((cat) => {
      const activity = activities[cat.id]?.[cell.iso]
      return activity ? { category: cat, activity } : null
    })
    .filter(Boolean)
}

function PlusDot() {
  return (
    <span
      style={{
        width: 12,
        height: 12,
        borderRadius: 999,
        background: '#D6D3D1',
        color: '#FFFFFF',
        fontSize: 8,
        fontWeight: 700,
        display: 'grid',
        placeItems: 'center',
        lineHeight: 1,
      }}
    >
      +
    </span>
  )
}

function DayCalCell({ cell, today, items, filterCat, onOpen }) {
  const isOutOfMonth = !cell.isCurrentMonth
  const isToday = cell.iso === today
  const hasFilterMatch = Boolean(filterCat && items.length > 0)
  const visibleDots = filterCat ? items.slice(0, 1) : items.length > 3 ? items.slice(0, 2) : items.slice(0, 3)
  const background = isOutOfMonth
    ? 'transparent'
    : hasFilterMatch
      ? `${filterCat.color}22`
      : isToday
        ? '#1A1A1A'
        : '#FFFFFF'
  const boxShadow = isOutOfMonth
    ? 'none'
    : hasFilterMatch
      ? isToday
        ? 'inset 0 0 0 2px #1A1A1A'
        : `inset 0 0 0 0.5px ${filterCat.color}55`
      : isToday
        ? 'none'
        : 'inset 0 0 0 0.5px #ECECEC'

  return (
    <button
      type="button"
      disabled={isOutOfMonth}
      onClick={() => {
        if (!isOutOfMonth && items.length > 0) {
          onOpen(cell)
        }
      }}
      style={{
        minHeight: 64,
        borderRadius: 12,
        padding: '6px 4px',
        border: 'none',
        background,
        boxShadow,
        cursor: isOutOfMonth ? 'default' : items.length > 0 ? 'pointer' : 'default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <span
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: isToday && !hasFilterMatch ? '#FFFFFF' : isOutOfMonth ? '#CCCCCC' : '#1A1A1A',
        }}
      >
        {cell.date}
      </span>

      <div style={{ minHeight: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        {visibleDots.map(({ category, activity }, index) => (
          <span
            key={`${category.id}-${activity.title}-${index}`}
            style={{
              width: filterCat ? 8 : 5,
              height: filterCat ? 8 : 5,
              borderRadius: 999,
              background: category.color,
            }}
          />
        ))}
        {!filterCat && items.length > 3 ? <PlusDot /> : null}
      </div>
    </button>
  )
}

function DayDetailPopup({ cell, items, onClose }) {
  const dayIndex = (new Date(`${cell.iso}T00:00:00`).getDay() + 6) % 7
  const dayLabel = DAYS_FULL[dayIndex]
  const [, month] = cell.iso.split('-').map(Number)
  const headerLabel = `${dayLabel} · ${MONTH_SHORT[month]} ${cell.date}`

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 120 }}>
      <button
        type="button"
        aria-label="Cerrar detalle del calendario"
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          border: 'none',
          background: 'rgba(20,20,20,0.4)',
          cursor: 'pointer',
        }}
      />

      <section
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          background: '#FFFFFF',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: '10px 22px 28px',
          boxShadow: '0 -12px 48px rgba(0,0,0,0.18)',
        }}
      >
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 999,
            background: '#E0E0E0',
            margin: '0 auto 18px',
          }}
        />

        <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1A1A' }}>{headerLabel}</div>

        <div style={{ marginTop: 16 }}>
          {items.length > 0 ? (
            items.map(({ category, activity }) => (
              <div
                key={`${category.id}-${cell.iso}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '0.5px solid #F0F0F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: category.color,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1A1A' }}>{category.name}</div>
                    <div
                      style={{
                        marginTop: 2,
                        fontSize: 14,
                        color: '#1A1A1A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {activity.title}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: '#8A8A8A', flexShrink: 0 }}>{`${activity.min} min`}</div>
              </div>
            ))
          ) : (
            <div style={{ padding: '12px 0', fontSize: 14, color: '#8A8A8A' }}>Sin actividades registradas</div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: 18,
            width: '100%',
            height: 48,
            borderRadius: 14,
            border: 'none',
            background: '#1A1A1A',
            color: '#FFFFFF',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Cerrar
        </button>
      </section>
    </div>
  )
}

export default function CalendarScreen() {
  const activeMonth = useAppStore((state) => state.activeMonth)
  const activities = useAppStore((state) => state.activities)
  const categories = useAppStore((state) => state.categories)
  const prevMonth = useAppStore((state) => state.prevMonth)
  const nextMonth = useAppStore((state) => state.nextMonth)
  const setActiveTab = useAppStore((state) => state.setActiveTab)
  const [selectedCell, setSelectedCell] = useState(null)
  const [filterCatId, setFilterCatId] = useState(null)
  const monthGrid = useMemo(
    () => buildMonthGrid(activeMonth.year, activeMonth.month),
    [activeMonth.month, activeMonth.year],
  )
  const label = monthLabel(activeMonth.year, activeMonth.month)
  const today = todayISO()
  const filterCat = categories.find((cat) => cat.id === filterCatId) ?? null
  const activeSelectedCell =
    selectedCell && selectedCell.year === activeMonth.year && selectedCell.month === activeMonth.month ? selectedCell : null
  const selectedItems = activeSelectedCell ? dayActivities(activeSelectedCell, activities, categories) : []
  const filterStats = useMemo(() => {
    if (!filterCat) return null

    return {
      completions: monthCompletion(filterCat.id, activities, monthGrid),
      streak: currentStreak(filterCat.id, activities, monthGrid),
      total: daysInMonth(activeMonth.year, activeMonth.month),
    }
  }, [filterCat, activities, monthGrid, activeMonth])

  return (
    <main
      style={{
        position: 'absolute',
        inset: 0,
        background: 'lavender',
        overflowY: 'auto',
        paddingTop: 60,
        paddingBottom: 83,
      }}
    >
      <MonthHeader label={label} onPrev={prevMonth} onNext={nextMonth} />

      <div
        className="hide-scrollbar"
        style={{
          marginTop: 12,
          padding: '0 16px 12px',
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => setFilterCatId(null)}
          style={{
            padding: '6px 14px',
            borderRadius: 99,
            background: filterCatId === null ? '#1A1A1A' : '#FFFFFF',
            color: filterCatId === null ? '#FFFFFF' : '#8A8A8A',
            border: filterCatId === null ? 'none' : '1px solid #ECECEC',
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          Todas
        </button>

        {categories.map((cat) => {
          const isActive = cat.id === filterCatId

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCatId((current) => (current === cat.id ? null : cat.id))}
              style={{
                padding: '8px 12px',
                borderRadius: 99,
                border: isActive ? '1px solid transparent' : '1px solid #ECECEC',
                background: isActive ? cat.color : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#1A1A1A',
                boxShadow: isActive ? `0 10px 24px ${cat.color}40` : 'none',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.12em',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {cat.name}
            </button>
          )
        })}
      </div>

      {filterCat && filterStats ? (
        <div
          style={{
            margin: '0 16px 12px',
            borderRadius: 20,
            padding: '16px 20px',
            background: `${filterCat.color}18`,
            boxShadow: `inset 0 0 0 1px ${filterCat.color}30`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: filterCat.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.10em',
                color: '#1A1A1A',
              }}
            >
              {filterCat.name}
            </span>
          </div>
          <div style={{ marginTop: 14, display: 'flex', gap: 32 }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 700, color: filterCat.color, lineHeight: 1 }}>{filterStats.streak}</div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.10em', color: '#8A8A8A', marginTop: 4 }}>RACHA</div>
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 700, color: filterCat.color, lineHeight: 1 }}>{filterStats.completions}</div>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.10em', color: '#8A8A8A', marginTop: 4 }}>
                {`DE ${filterStats.total} DÍAS`}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div
        style={{
          padding: '0 16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 4,
        }}
      >
        {DAY_LABELS.map((labelValue, index) => (
          <div
            key={`${labelValue}-${index}`}
            style={{
              textAlign: 'center',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.05em',
              color: '#8A8A8A',
              paddingBottom: 8,
            }}
          >
            {labelValue}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '0 16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 4,
        }}
      >
        {monthGrid.flat().map((cell) => {
          const items = dayActivities(cell, activities, categories, filterCatId)

          return (
            <DayCalCell
              key={cell.iso}
              cell={cell}
              today={today}
              items={items}
              filterCat={filterCat}
              onOpen={setSelectedCell}
            />
          )
        })}
      </div>

      <TabBar active="cal" onChange={setActiveTab} />
      {activeSelectedCell ? (
        <DayDetailPopup cell={activeSelectedCell} items={selectedItems} onClose={() => setSelectedCell(null)} />
      ) : null}
    </main>
  )
}
