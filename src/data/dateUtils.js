export function toISO(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

export function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month - 1, 1)
  const startOffset = (firstDay.getDay() + 6) % 7
  const totalDays = daysInMonth(year, month)
  const prevYear = month === 1 ? year - 1 : year
  const prevMonth = month === 1 ? 12 : month - 1
  const prevMonthDays = daysInMonth(prevYear, prevMonth)
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const cells = []

  for (let index = startOffset - 1; index >= 0; index -= 1) {
    const day = prevMonthDays - index
    cells.push({
      date: day,
      month: prevMonth,
      year: prevYear,
      iso: toISO(prevYear, prevMonth, day),
      isCurrentMonth: false,
    })
  }

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push({
      date: day,
      month,
      year,
      iso: toISO(year, month, day),
      isCurrentMonth: true,
    })
  }

  let nextDay = 1

  while (cells.length % 7 !== 0) {
    cells.push({
      date: nextDay,
      month: nextMonth,
      year: nextYear,
      iso: toISO(nextYear, nextMonth, nextDay),
      isCurrentMonth: false,
    })
    nextDay += 1
  }

  const weeks = []

  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7))
  }

  return weeks
}

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export function monthLabel(year, month) {
  return `${MONTH_NAMES[month - 1].toUpperCase()} ${year}`
}

export function todayISO() {
  const now = new Date()
  return toISO(now.getFullYear(), now.getMonth() + 1, now.getDate())
}
