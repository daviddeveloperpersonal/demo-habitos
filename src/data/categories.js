export const CATEGORIES = [
  { id: 'fitness', name: 'FÍSICO', color: '#FF6B6B', tint: 'rgba(255,107,107,0.12)' },
  { id: 'reading', name: 'LECTURA', color: '#4ECDC4', tint: 'rgba(78,205,196,0.12)' },
  { id: 'music', name: 'MÚSICA', color: '#A78BFA', tint: 'rgba(167,139,250,0.12)' },
  { id: 'cooking', name: 'COCINA', color: '#A8D8A8', tint: 'rgba(168,216,168,0.14)' },
  { id: 'coding', name: 'CÓDIGO', color: '#60A5FA', tint: 'rgba(96,165,250,0.12)' },
  { id: 'meditation', name: 'MEDITACIÓN', color: '#FDBA74', tint: 'rgba(253,186,116,0.14)' },
  { id: 'hobby', name: 'ARTE', color: '#F472B6', tint: 'rgba(244,114,182,0.12)' },
]

export const MOCK_TITLES = {
  fitness: ['Correr', 'Yoga', 'HIIT', 'Ciclismo', 'Estiramiento', 'Nadar'],
  reading: ['Nov. cap.4', 'Ensayos', 'Poesía', 'No ficción', 'Releer'],
  music: ['Piano', 'Guitarra', 'Composición', 'Escuchar', 'Vinilo'],
  cooking: ['Pan', 'Pasta', 'Curry', 'Ramen', 'Repostería'],
  coding: ['Proyecto', 'Algoritmos', 'Open source', 'Bugs', 'Rust'],
  meditation: ['Respiración', 'Box breath', 'Escaneo', 'Silencio'],
  hobby: ['Bocetos', 'Pintura', 'Cerámica', 'Collage', 'Impresión'],
}

export const DAYS_FULL = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']

function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildMonth(catId, activities = {}, monthGrid = []) {
  const categoryActivities = activities[catId] ?? {}
  const list = MOCK_TITLES[catId] || ['Activity']

  return monthGrid.map((week) =>
    week.map((cell) => {
      const stored = categoryActivities[cell.iso]

      if (stored) {
        return {
          ...cell,
          status: stored.status ?? 'done',
          title: stored.title ?? '',
          min: stored.min ?? 30,
          notes: stored.notes ?? '',
          iso: cell.iso,
          outOfMonth: !cell.isCurrentMonth,
        }
      }

      if (!cell.isCurrentMonth) {
        return {
          ...cell,
          status: 'empty',
          iso: cell.iso,
          outOfMonth: true,
        }
      }

      const seed = cell.iso.split('').reduce((sum, char) => sum + char.charCodeAt(0), catId.length * 7)
      const r = mulberry32(seed)
      const value = r()

      if (value < 0.22) {
        return {
          ...cell,
          status: 'empty',
          iso: cell.iso,
        }
      }

      return {
        ...cell,
        status: value < 0.6 ? 'done' : 'logged',
        title: list[Math.floor(r() * list.length)],
        min: Math.round(20 + r() * 50),
        notes: '',
        iso: cell.iso,
      }
    }),
  )
}

export function weekCompletion(catId, weekIdx, activities = {}, monthGrid = []) {
  return buildMonth(catId, activities, monthGrid)[weekIdx]?.filter((day) => day.status === 'done').length ?? 0
}

export function monthCompletion(catId, activities = {}, monthGrid = []) {
  return buildMonth(catId, activities, monthGrid)
    .flat()
    .filter((day) => day.isCurrentMonth !== false && day.status === 'done').length
}

export function currentStreak(catId, activities = {}, monthGrid = []) {
  const month =
    monthGrid.length > 0
      ? buildMonth(catId, activities, monthGrid)
          .flat()
          .filter((day) => day.isCurrentMonth !== false)
      : Object.entries(activities[catId] ?? {})
          .sort(([leftIso], [rightIso]) => leftIso.localeCompare(rightIso))
          .map(([iso, activity]) => ({
            ...activity,
            iso,
          }))
  let streak = 0

  for (let idx = month.length - 1; idx >= 0; idx -= 1) {
    if (month[idx].status === 'done') {
      streak += 1
      continue
    }

    if (month[idx].status === 'logged') {
      break
    }

    break
  }

  return streak
}
