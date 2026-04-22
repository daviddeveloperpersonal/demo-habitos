function Chevron({ direction = 'left' }) {
  const rotation = direction === 'left' ? 'rotate(0 12 12)' : 'rotate(180 12 12)'

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 6.5 9 12l5.5 5.5"
        transform={rotation}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function MonthHeader({ label, onPrev, onNext }) {
  const buttonStyle = {
    width: 28,
    height: 28,
    borderRadius: 14,
    border: 'none',
    background: 'rgba(0,0,0,0.04)',
    display: 'grid',
    placeItems: 'center',
    color: '#1A1A1A',
    cursor: 'pointer',
  }

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        padding: '0 24px',
      }}
    >
      <button type="button" style={buttonStyle} onClick={onPrev} aria-label="Previous month">
        <Chevron direction="left" />
      </button>
      <div
        style={{
          fontSize: 22,
          fontWeight: 500,
          letterSpacing: '0.16em',
          color: '#1A1A1A',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
      <button type="button" style={buttonStyle} onClick={onNext} aria-label="Next month">
        <Chevron direction="right" />
      </button>
    </header>
  )
}
