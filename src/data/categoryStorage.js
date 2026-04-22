const STORAGE_KEY = 'habitos_categories'
const LEGACY_NAMES = {
  fitness: ['FITNESS'],
  reading: ['READING'],
  music: ['MUSIC'],
  cooking: ['COOKING', 'COOK'],
  coding: ['CODING'],
  meditation: ['MEDITATION'],
  hobby: ['HOBBY', 'ART'],
}
const SPANISH_NAMES = {
  fitness: 'FÍSICO',
  reading: 'LECTURA',
  music: 'MÚSICA',
  cooking: 'COCINA',
  coding: 'CÓDIGO',
  meditation: 'MEDITACIÓN',
  hobby: 'ARTE',
}

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function hexToTint(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},0.12)`
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
}

function migrateCategory(cat) {
  const legacy = LEGACY_NAMES[cat.id]

  if (legacy && legacy.includes(cat.name)) {
    return { ...cat, name: SPANISH_NAMES[cat.id] }
  }

  return cat
}

export function loadCategories(defaults) {
  if (!canUseStorage()) {
    return defaults
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    const migrated = parsed.map(migrateCategory)
    const changed = migrated.some((cat, index) => cat.name !== parsed[index].name)

    if (changed) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
    }

    return migrated
  } catch {
    return defaults
  }
}

export function saveCategories(categories) {
  if (!canUseStorage()) {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
  } catch {
    // Ignore storage errors to keep the UI usable without persistence.
  }
}

export function buildCategory(name, color, id = null) {
  return {
    id: id ?? generateId(),
    name: name.toUpperCase().trim(),
    color,
    tint: hexToTint(color),
  }
}
