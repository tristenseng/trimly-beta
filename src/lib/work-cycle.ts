export type WorkDayType = 'takedown' | 'off' | 'trim'
export type CycleId = 'cycle1' | 'cycle2'

interface CyclePhase {
  type: WorkDayType
  days: number
}

// Cycle 1: 2 days takedown -> 2 days off -> 5 days trim -> 1 day off -> 2 days takedown -> repeat
// Cycle starts July 5th 2025 (Saturday) with takedown
export const cycle1StartDate = new Date(2025, 6, 5) // July 5th 2025
export const cycle1Pattern: CyclePhase[] = [
  { type: 'takedown', days: 2 },
  { type: 'off', days: 2 },
  { type: 'trim', days: 5 },
  { type: 'off', days: 1 },
  { type: 'takedown', days: 2 },
  { type: 'off', days: 2 },
  { type: 'trim', days: 5 },
  { type: 'off', days: 1 }
]
const cycle1TotalDays = cycle1Pattern.reduce((sum, phase) => sum + phase.days, 0) // 20 days total

// Cycle 2: takedown July 18th (2 days) -> trim Aug 1st (7 days) -> takedown Aug 22nd -> repeat
// Pattern: 2 days takedown -> 14 days off -> 7 days trim -> 15 days off -> repeat
export const cycle2StartDate = new Date(2025, 6, 19) // July 18th 2025
export const cycle2Pattern: CyclePhase[] = [
  { type: 'takedown', days: 2 },
  { type: 'off', days: 11 },
  { type: 'trim', days: 7 },
  { type: 'off', days: 15 }
]
const cycle2TotalDays = cycle2Pattern.reduce((sum, phase) => sum + phase.days, 0) // 38 days total

function getCycleType(cyclePattern: CyclePhase[], dayInCycle: number): WorkDayType {
  let currentDay = 0
  for (const phase of cyclePattern) {
    if (dayInCycle < currentDay + phase.days) {
      return phase.type
    }
    currentDay += phase.days
  }
  return 'off'
}

export function getWorkType(date: Date, activeCycle: CycleId): WorkDayType {
  const cycleStartDate = activeCycle === 'cycle1' ? cycle1StartDate : cycle2StartDate
  const cyclePattern = activeCycle === 'cycle1' ? cycle1Pattern : cycle2Pattern
  const totalCycleDays = activeCycle === 'cycle1' ? cycle1TotalDays : cycle2TotalDays

  const diffTime = date.getTime() - cycleStartDate.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    // For dates before cycle start, calculate backwards
    const daysSinceStart = Math.abs(diffDays)
    const cyclePosition = totalCycleDays - (daysSinceStart % totalCycleDays)
    return getCycleType(cyclePattern, cyclePosition === totalCycleDays ? 0 : cyclePosition)
  }

  const cyclePosition = diffDays % totalCycleDays
  return getCycleType(cyclePattern, cyclePosition)
}

// Payday calculation: Every other Friday starting July 11th, 2025
export const paydayStartDate = new Date(2025, 6, 11) // July 11th, 2025 (Friday)
export const paydayIntervalDays = 14 // Every 2 weeks

export function isPayday(date: Date): boolean {
  const diffTime = date.getTime() - paydayStartDate.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return diffDays % paydayIntervalDays === 0
}

// A paycheck covers the prior 14-day pay period, ending 6 days before payday
// (e.g. payday Aug 21, 2026 -> period Aug 2-15, 2026)
export function getPayPeriod(payday: Date): { periodStart: Date; periodEnd: Date } {
  const periodEnd = new Date(payday)
  periodEnd.setDate(payday.getDate() - 6)
  const periodStart = new Date(payday)
  periodStart.setDate(payday.getDate() - 19)
  return { periodStart, periodEnd }
}

export function getPayPeriodDates(payday: Date): Date[] {
  const { periodStart } = getPayPeriod(payday)
  const dates: Date[] = []
  for (let i = 0; i < 14; i++) {
    const d = new Date(periodStart)
    d.setDate(periodStart.getDate() + i)
    dates.push(d)
  }
  return dates
}
