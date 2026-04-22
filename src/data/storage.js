const STORAGE_KEY = 'habitos_activities'

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function loadActivities() {
  if (!canUseStorage()) {
    return {}
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveActivity(catId, dateISO, data) {
  if (!canUseStorage()) {
    return
  }

  try {
    const activities = loadActivities()
    const next = {
      ...activities,
      [catId]: {
        ...(activities[catId] ?? {}),
        [dateISO]: data,
      },
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors to keep the UI usable without persistence.
  }
}

export function deleteActivity(catId, dateISO) {
  if (!canUseStorage()) {
    return
  }

  try {
    const activities = loadActivities()

    if (!activities[catId]?.[dateISO]) {
      return
    }

    const nextCategory = { ...activities[catId] }
    delete nextCategory[dateISO]

    const next = { ...activities }

    if (Object.keys(nextCategory).length === 0) {
      delete next[catId]
    } else {
      next[catId] = nextCategory
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors to keep the UI usable without persistence.
  }
}

export function getActivity(catId, dateISO) {
  const activities = loadActivities()
  return activities[catId]?.[dateISO] ?? null
}
