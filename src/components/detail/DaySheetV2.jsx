import { useState } from 'react'
import { currentStreak, DAYS_FULL } from '../../data/categories'
import useAppStore from '../../store/useAppStore'

const MONTH_SHORT = ['', 'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

export default function DaySheetV2({ cat, dayIdx, day, dateISO, onClose }) {
  const activities = useAppStore((state) => state.activities)
  const saveActivity = useAppStore((state) => state.saveActivity)
  const deleteActivity = useAppStore((state) => state.deleteActivity)
  const streak = currentStreak(cat.id, activities)
  const isAddMode = day.status === 'empty'
  const [title, setTitle] = useState(day.title ?? '')
  const [minutes, setMinutes] = useState(day.min ?? 30)
  const [completed, setCompleted] = useState(day.status === 'done')
  const [notes, setNotes] = useState(day.notes ?? '')
  const [, sheetMonth, sheetDate] = day.iso.split('-').map(Number)
  const monthShort = MONTH_SHORT[sheetMonth]

  const handleSave = () => {
    saveActivity(cat.id, dateISO, {
      title,
      min: Number(minutes) || 0,
      notes,
      status: completed ? 'done' : 'logged',
    })
    onClose()
  }

  const handleDelete = () => {
    deleteActivity(cat.id, dateISO)
    onClose()
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 120,
      }}
    >
      <button
        type="button"
        aria-label="Cerrar detalle"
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
          height: '60%',
          background: '#FFFFFF',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          boxShadow: '0 -12px 48px rgba(0,0,0,0.18)',
          padding: '10px 22px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 999,
            background: '#E0E0E0',
            margin: '0 auto 4px',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.12em', color: '#1A1A1A' }}>
            {isAddMode ? 'Nueva sesión' : `${DAYS_FULL[dayIdx]} · ${monthShort} ${sheetDate}`}
          </div>
          <div
            style={{
              padding: '6px 10px',
              borderRadius: 999,
              background: cat.tint,
              color: cat.color,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.12em',
            }}
          >
            {cat.name}
          </div>
        </div>

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="¿Qué hiciste?"
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            fontSize: 26,
            fontWeight: 600,
            color: '#1A1A1A',
            padding: 0,
            background: 'transparent',
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div
            style={{
              background: '#FAFAF9',
              borderRadius: 18,
              padding: '16px 16px 14px',
              boxShadow: 'inset 0 0 0 0.5px #ECECEC',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#8A8A8A' }}>DURACIÓN</div>
            <input
              type="number"
              min="0"
              value={minutes}
              onChange={(event) => setMinutes(Number(event.target.value))}
              style={{
                marginTop: 10,
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: 24,
                fontWeight: 700,
                color: '#1A1A1A',
                background: 'transparent',
              }}
            />
          </div>

          <div
            style={{
              background: '#FAFAF9',
              borderRadius: 18,
              padding: '16px 16px 14px',
              boxShadow: 'inset 0 0 0 0.5px #ECECEC',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', color: '#8A8A8A' }}>RACHA</div>
            <div style={{ marginTop: 10, fontSize: 24, fontWeight: 700, color: '#1A1A1A' }}>{`🔥 ${streak}`}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCompleted((value) => !value)}
          style={{
            border: 'none',
            borderRadius: 16,
            padding: '14px 16px',
            background: completed ? cat.color : '#F3F2EF',
            color: completed ? '#FFFFFF' : '#1A1A1A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <span>Completado</span>
          <span>{completed ? 'Sí' : 'No'}</span>
        </button>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Notas de esta sesión..."
          style={{
            flex: 1,
            resize: 'none',
            border: 'none',
            outline: 'none',
            borderRadius: 18,
            padding: 16,
            background: '#FAFAF9',
            boxShadow: 'inset 0 0 0 0.5px #ECECEC',
            fontFamily: 'inherit',
            fontSize: 14,
            color: '#1A1A1A',
          }}
        />

        <button
          type="button"
          onClick={handleSave}
          style={{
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
          Guardar
        </button>

        {!isAddMode ? (
          <button
            type="button"
            onClick={handleDelete}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#D84B4B',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
              marginTop: -8,
            }}
          >
            Eliminar
          </button>
        ) : null}
      </section>
    </div>
  )
}
