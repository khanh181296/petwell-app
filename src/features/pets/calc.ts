import { localDateKey } from '@/lib/utils'

import type { CareKind, Coat, Species, TaskKind } from './species'

export type Sex = 'male' | 'female' | 'unknown'

export type Pet = {
  id: string
  name: string
  species: Species
  breed?: string
  sex: Sex
  /** YYYY-MM-DD, if known */
  birth?: string
  coat: Coat
  added: number
}

export type Task = {
  id: string
  pet: string
  kind: TaskKind
  /** Shown for custom tasks, or to rename a standard one */
  title?: string
  /** How many times a day */
  times: number
  /** HH:mm for each time of the day, when the user wants a notification */
  remind?: string[]
}

export type Done = { id: string; task: string; pet: string; at: number }

export type Care = {
  id: string
  pet: string
  kind: CareKind
  title?: string
  /** YYYY-MM-DD */
  due: string
  /** Days until it comes back after being done, 0 for once */
  repeat: number
  notes?: string
}

export type CareLog = {
  id: string
  care: string
  pet: string
  kind: CareKind
  title?: string
  at: number
  /** The reminder as it was before, so a mistaken tick can be undone */
  before: Care
}

export type Weight = { id: string; pet: string; at: number; kg: number }

export type CareState = 'overdue' | 'today' | 'soon' | 'later'

const DAY = 86_400_000

export const dayKey = (date: Date | number) => localDateKey(new Date(date))

export const fromKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year!, month! - 1, day!)
}

export const addDays = (key: string, days: number) => {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

export const daysBetween = (from: string, to: string) =>
  Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / DAY)

/** Whole months between a birth date and now */
export function ageMonths(birth: string, now = new Date()) {
  const date = fromKey(birth)
  let months = (now.getFullYear() - date.getFullYear()) * 12 + now.getMonth() - date.getMonth()
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  if (now.getDate() < Math.min(date.getDate(), lastDay)) months--
  return Math.max(0, months)
}

/**
 * Rough age in human years for dogs and cats, following the common veterinary rule of
 * thumb (AAHA/AVMA): 15 for the first year, 9 more for the second, then about 4–5 a year
 * (dogs, medium size) or 4 a year (cats). Other species have no simple conversion.
 */
export function humanYears(species: Species, months: number) {
  if (species !== 'dog' && species !== 'cat') return null
  const years = months / 12
  if (years <= 1) return Math.round(15 * years)
  if (years <= 2) return Math.round(15 + 9 * (years - 1))
  return Math.round(24 + (species === 'dog' ? 5 : 4) * (years - 2))
}

/** How many times a task was done on a day */
export function doneCount(log: readonly Done[], task: string, day: string) {
  return log.filter((entry) => entry.task === task && dayKey(entry.at) === day).length
}

/** Progress through a pet's tasks today, counting each repetition */
export function todayProgress(tasks: readonly Task[], log: readonly Done[], day: string) {
  const total = tasks.reduce((sum, task) => sum + task.times, 0)
  const done = tasks.reduce(
    (sum, task) => sum + Math.min(task.times, doneCount(log, task.id, day)),
    0,
  )
  return { done, total, complete: total > 0 && done >= total }
}

/** Days in a row, up to today, when every task of the pet was done (today counts once complete) */
export function streak(tasks: readonly Task[], log: readonly Done[], now = new Date()) {
  if (!tasks.length) return 0
  let day = dayKey(now)
  if (!todayProgress(tasks, log, day).complete) day = addDays(day, -1)
  let count = 0
  while (todayProgress(tasks, log, day).complete) {
    count++
    day = addDays(day, -1)
  }
  return count
}

export function careState(care: Care, today = dayKey(new Date())): CareState {
  const left = daysBetween(today, care.due)
  if (left < 0) return 'overdue'
  if (left === 0) return 'today'
  if (left <= 7) return 'soon'
  return 'later'
}

/** Care sorted by due date, soonest first */
export const byDue = (items: readonly Care[]) =>
  [...items].sort((a, b) => a.due.localeCompare(b.due))

/** Care due on or before a day */
export const dueBy = (items: readonly Care[], day: string) =>
  byDue(items.filter((care) => care.due <= day))

/** Weights of one pet, oldest first */
export const weightsOf = (weights: readonly Weight[], pet: string) =>
  weights.filter((weight) => weight.pet === pet).sort((a, b) => a.at - b.at)

/** Next birthday of a pet, and how old it turns */
export function nextBirthday(birth: string, now = new Date()) {
  const date = fromKey(birth)
  const today = fromKey(dayKey(now))
  let next = new Date(today.getFullYear(), date.getMonth(), date.getDate())
  if (next < today) next = new Date(today.getFullYear() + 1, date.getMonth(), date.getDate())
  return { day: dayKey(next), turns: next.getFullYear() - date.getFullYear() }
}
