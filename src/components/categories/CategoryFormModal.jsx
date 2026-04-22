import { useState } from 'react'
import useAppStore from '../../store/useAppStore'

const COLOR_OPTIONS = [
  '#FF6B6B',
  '#FF8E53',
  '#FDBA74',
  '#A8D8A8',
  '#4ECDC4',
  '#60A5FA',
  '#A78BFA',
  '#F472B6',
  '#FB7185',
  '#34D399',
  '#FBBF24',
  '#94A3B8',
]

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m3.25 8.25 2.6 2.6 6-6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function CategoryFormModal({ cat, onClose }) {
  const addCategory = useAppStore((state) => state.addCategory)
  const updateCategory = useAppStore((state) => state.updateCategory)
  const deleteCategory = useAppStore((state) => state.deleteCategory)
  const isEditMode = Boolean(cat)
  const [name, setName] = useState(cat?.name ?? '')
  const [color, setColor] = useState(cat?.color ?? COLOR_OPTIONS[0])
  const canSave = name.trim().length > 0

  const handleSave = () => {
    if (!canSave) {
      return
    }

    if (isEditMode) {
      updateCategory(cat.id, name, color)
    } else {
      addCategory(name, color)
    }

    onClose()
  }

  const handleDelete = () => {
    if (!cat) {
      return
    }

    if (window.confirm('¿Eliminar esta actividad?')) {
      deleteCategory(cat.id)
      onClose()
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 120 }}>
      <button
        type="button"
        aria-label="Cerrar formulario de actividad"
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
          maxHeight: '70%',
          overflowY: 'auto',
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

        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1A1A1A' }}>
          {isEditMode ? 'Editar actividad' : 'Nueva actividad'}
        </h2>

        <div style={{ marginTop: 24, fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', color: '#8A8A8A' }}>
          NOMBRE
        </div>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="ej. Correr, Dibujar..."
          maxLength={20}
          style={{
            width: '100%',
            marginTop: 8,
            padding: '8px 0 12px',
            border: 'none',
            borderBottom: '1.5px solid #ECECEC',
            outline: 'none',
            fontSize: 22,
            fontWeight: 600,
            color: '#1A1A1A',
            background: 'transparent',
          }}
        />

        <div style={{ marginTop: 24, fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', color: '#8A8A8A' }}>
          COLOR
        </div>
        <div
          style={{
            marginTop: 12,
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 32px)',
            gap: 16,
            justifyContent: 'start',
          }}
        >
          {COLOR_OPTIONS.map((option) => {
            const isSelected = option === color

            return (
              <button
                key={option}
                type="button"
                onClick={() => setColor(option)}
                aria-label={`Elegir ${option}`}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  border: 'none',
                  background: option,
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                  outline: isSelected ? `2px solid ${option}` : 'none',
                  outlineOffset: 2,
                }}
              >
                {isSelected ? <CheckIcon /> : null}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          disabled={!canSave}
          onClick={handleSave}
          style={{
            marginTop: 28,
            width: '100%',
            height: 48,
            borderRadius: 14,
            border: 'none',
            background: canSave ? '#1A1A1A' : '#D9D7D3',
            color: '#FFFFFF',
            fontSize: 15,
            fontWeight: 700,
            cursor: canSave ? 'pointer' : 'not-allowed',
          }}
        >
          Guardar
        </button>

        {isEditMode ? (
          <button
            type="button"
            onClick={handleDelete}
            style={{
              marginTop: 12,
              border: 'none',
              background: 'transparent',
              color: '#D84B4B',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Eliminar actividad
          </button>
        ) : null}
      </section>
    </div>
  )
}
