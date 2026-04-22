import { useMemo, useState } from 'react'
import CategoryFormModal from '../components/categories/CategoryFormModal'
import TabBar from '../components/layout/TabBar'
import { currentStreak } from '../data/categories'
import useAppStore from '../store/useAppStore'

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

function CategoryRow({ cat, onEdit }) {
  return (
    <article
      style={{
        background: '#FFFFFF',
        borderRadius: 16,
        padding: '14px 16px',
        boxShadow: 'inset 0 0 0 0.5px #ECECEC',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            background: cat.color,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: '#1A1A1A',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {cat.name}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onEdit(cat)}
        style={{
          border: 'none',
          background: 'transparent',
          color: '#8A8A8A',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Editar
      </button>
    </article>
  )
}

export default function ProfileScreen() {
  const categories = useAppStore((state) => state.categories)
  const activities = useAppStore((state) => state.activities)
  const clearAllActivities = useAppStore((state) => state.clearAllActivities)
  const setActiveTab = useAppStore((state) => state.setActiveTab)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState(null)
  const accentColor = useMemo(() => categories[0]?.color ?? '#8A8A8A', [categories])
  const totalActivities = useMemo(
    () => Object.values(activities).reduce((sum, catActs) => sum + Object.keys(catActs).length, 0),
    [activities],
  )
  const maxStreak = useMemo(
    () => Math.max(0, ...categories.map((cat) => currentStreak(cat.id, activities))),
    [activities, categories],
  )

  const openAdd = () => {
    setEditingCat(null)
    setModalOpen(true)
  }

  const openEdit = (cat) => {
    setEditingCat(cat)
    setModalOpen(true)
  }

  const handleClear = () => {
    if (window.confirm('¿Borrar toda la actividad registrada? Esta acción no se puede deshacer.')) {
      clearAllActivities()
    }
  }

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
      <header style={{ padding: '20px 24px 0' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', color: '#1A1A1A' }}>Perfil</h1>
        <div style={{ marginTop: 4, fontSize: 13, color: '#8A8A8A' }}>Administra tus actividades</div>
      </header>

      <section style={{ padding: '20px 24px 4px' }}>
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 24,
            padding: '20px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: 999,
              overflow: 'hidden',
              flexShrink: 0,
              background: `linear-gradient(135deg, ${accentColor}66, ${accentColor})`,
              border: '2px solid #E5E5EA',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}avatar.jpg`}
              alt="Avatar"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A' }}>Mara K.</div>
            <div style={{ fontSize: 12, color: '#8A8A8A', marginTop: 2 }}>@mara.k</div>
            <div style={{ fontSize: 11, color: '#ADADAD', marginTop: 4 }}>Miembro desde Abril 2024</div>
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
          }}
        >
          {[
            { label: 'SESIONES', value: totalActivities },
            { label: 'CATEGORÍAS', value: categories.length },
            { label: 'RACHA MAX', value: `${maxStreak}d` },
          ].map(({ label, value }) => (
            <div
              key={label}
              style={{
                background: '#FFFFFF',
                borderRadius: 16,
                padding: '14px 10px',
                textAlign: 'center',
                boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 700, color: '#1A1A1A' }}>{value}</div>
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: '#8A8A8A',
                  marginTop: 4,
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <SectionTitle>ACTIVIDADES</SectionTitle>
      <section
        style={{
          padding: '0 24px',
          display: 'grid',
          gap: 8,
        }}
      >
        {categories.map((cat) => (
          <CategoryRow key={cat.id} cat={cat} onEdit={openEdit} />
        ))}

        <button
          type="button"
          onClick={openAdd}
          style={{
            width: '100%',
            borderRadius: 16,
            border: '1.5px dashed #ECECEC',
            background: '#FFFFFF',
            padding: '14px 16px',
            fontSize: 14,
            fontWeight: 600,
            color: accentColor,
            cursor: 'pointer',
          }}
        >
          + Agregar actividad
        </button>
      </section>

      <SectionTitle>DATOS</SectionTitle>
      <section style={{ padding: '0 24px' }}>
        <button
          type="button"
          onClick={handleClear}
          style={{
            width: '100%',
            border: 'none',
            background: '#FFF2F2',
            color: '#D84B4B',
            borderRadius: 14,
            padding: '14px 16px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Borrar toda la actividad
        </button>
      </section>

      <TabBar active="me" onChange={setActiveTab} />
      {modalOpen ? <CategoryFormModal cat={editingCat} onClose={() => setModalOpen(false)} /> : null}
    </main>
  )
}
