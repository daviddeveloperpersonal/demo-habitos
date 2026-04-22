import useAppStore from '../../store/useAppStore'

export default function CategoryStrip({ selected, onSelect }) {
  const categories = useAppStore((state) => state.categories)

  return (
    <div
      style={{
        width: '100%',
        padding: '10px 18px 8px',
        background: '#FAFAF9',
        overflowX: 'auto',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 10,
          minWidth: 'max-content',
          paddingRight: 8,
        }}
      >
        {categories.map((cat) => {
          const isActive = cat.id === selected

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect?.(cat.id)}
              style={{
                padding: '8px 12px',
                borderRadius: 99,
                border: isActive ? '1px solid transparent' : '1px solid #ECECEC',
                background: isActive ? cat.color : '#FFFFFF',
                color: isActive ? '#FFFFFF' : '#1A1A1A',
                boxShadow: isActive ? `0 10px 24px ${cat.color}50` : 'none',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.12em',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
            >
              {cat.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
