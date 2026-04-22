import { useMemo, useState } from 'react'
import { buildMonth, currentStreak, DAYS_FULL, weekCompletion } from '../../data/categories'
import useAppStore from '../../store/useAppStore'

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="m2.25 6.2 2.1 2.15 5-5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PlusIcon({ color }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M5 1.25v7.5M1.25 5h7.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function DayCell({ cat, day, dayLabel, today, onTap }) {
  const isEmpty = day.status === 'empty'
  const isToday = day.iso === today
  const isOutOfMonth = day.outOfMonth === true
  const border = isOutOfMonth ? '1px solid rgba(236,236,236,0.45)' : isToday ? `2px solid ${cat.color}` : 'none'
  const boxShadow = isOutOfMonth ? 'none' : isToday ? 'none' : isEmpty ? 'none' : 'inset 0 0 0 0.5px #ECECEC'

  return (
    <button
      type="button"
      disabled={isOutOfMonth}
      onClick={onTap}
      style={{
        minHeight: 78,
        borderRadius: 12,
        border,
        background: isOutOfMonth ? '#F3F1EE' : isEmpty ? '#F5F4F0' : '#FFFFFF',
        boxShadow,
        position: 'relative',
        padding: '10px 10px 10px 14px',
        textAlign: 'left',
        cursor: isOutOfMonth ? 'default' : 'pointer',
        overflow: 'hidden',
        opacity: isOutOfMonth ? 0.3 : 1,
      }}
    >
      {!isEmpty && !isOutOfMonth ? (
        <span
          style={{
            position: 'absolute',
            left: 0,
            top: 10,
            bottom: 10,
            width: 2.5,
            background: cat.color,
            borderRadius: '0 2px 2px 0',
          }}
        />
      ) : null}

      {day.status === 'done' && !isOutOfMonth ? (
        <span
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 18,
            height: 18,
            borderRadius: 999,
            background: cat.color,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <CheckIcon />
        </span>
      ) : null}

      <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.16em', color: '#8A8A8A' }}>{dayLabel}</div>
      <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>{day.date}</div>

      {isOutOfMonth ? null : isEmpty ? (
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 6, color: cat.color }}>
          <PlusIcon color={cat.color} />
          <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.12em' }}>AGREGAR</span>
        </div>
      ) : (
        <div
          style={{
            marginTop: 10,
            fontSize: 8.5,
            fontWeight: 700,
            color: '#1A1A1A',
            lineHeight: 1.35,
            textTransform: 'uppercase',
          }}
        >
          {day.title}
        </div>
      )}
    </button>
  )
}

export default function CategoryDetail({ cat, monthGrid = [], today, onTapDay }) {
  const [week, setWeek] = useState(0)
  const activities = useAppStore((state) => state.activities)

  const month = useMemo(() => buildMonth(cat.id, activities, monthGrid), [activities, cat.id, monthGrid])
  const streak = currentStreak(cat.id, activities, monthGrid)
  const activeWeek = month[week]

  return (
    <section style={{ padding: '18px 0 0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '0 24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              background: cat.color,
              boxShadow: `0 0 0 6px ${cat.tint}`,
            }}
          />
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.03em', color: '#1A1A1A' }}>
            {cat.name}
          </h2>
        </div>
        <div
          style={{
            padding: '5px 10px',
            borderRadius: 999,
            background: `${cat.color}1F`,
            fontSize: 12,
            fontWeight: 700,
            color: cat.color,
            whiteSpace: 'nowrap',
          }}
        >
          {`🔥 ${streak} días`}
        </div>
      </div>

      <div
        className="hide-scrollbar"
        style={{
          marginTop: 20,
          display: 'flex',
          gap: 12,
          overflowX: 'auto',
          padding: '0 24px 4px',
        }}
      >
        {month.map((_, idx) => {
          const isActive = idx === week

          return (
            <button
              key={`week-${idx + 1}`}
              type="button"
              onClick={() => setWeek(idx)}
              style={{
                minWidth: 96,
                padding: '12px 14px',
                borderRadius: 14,
                border: 'none',
                background: isActive ? cat.color : '#FFFFFF',
                boxShadow: isActive ? `0 6px 16px ${cat.color}40` : 'inset 0 0 0 0.5px #ECECEC',
                color: isActive ? '#FFFFFF' : '#1A1A1A',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{`Sem ${idx + 1}`}</div>
              <div style={{ marginTop: 8, fontSize: 20, fontWeight: 700 }}>
                {weekCompletion(cat.id, idx, activities, monthGrid)}
                <span style={{ fontSize: 13, opacity: 0.76 }}>/7</span>
              </div>
            </button>
          )
        })}
      </div>

      <div
        style={{
          marginTop: 20,
          padding: '0 24px 24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: 8,
        }}
      >
        {activeWeek.map((day, dayIdx) => (
          <DayCell
            key={`${cat.id}-${week}-${dayIdx}`}
            cat={cat}
            day={day}
            dayLabel={DAYS_FULL[dayIdx]}
            today={today}
            onTap={() => {
              if (day.outOfMonth) {
                return
              }

              onTapDay?.({
                cat,
                weekIdx: week,
                dayIdx,
                day,
                dateISO: day.iso,
              })
            }}
          />
        ))}
      </div>
    </section>
  )
}
