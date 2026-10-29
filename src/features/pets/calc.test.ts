import {
  addDays,
  ageMonths,
  type Care,
  careState,
  dayKey,
  dueBy,
  humanYears,
  nextBirthday,
  streak,
  type Task,
  todayProgress,
} from './calc'

const now = new Date(2026, 9, 29, 18)
const today = dayKey(now)

const tasks: Task[] = [
  { id: 'feed', pet: 'p', kind: 'feed', times: 2 },
  { id: 'walk', pet: 'p', kind: 'walk', times: 1 },
]

const done = (task: string, daysAgo: number, hour = 9) => {
  const at = new Date(now)
  at.setDate(at.getDate() - daysAgo)
  at.setHours(hour)
  return { id: `${task}-${daysAgo}-${hour}`, task, pet: 'p', at: at.getTime() }
}

describe('age', () => {
  it('counts whole months and converts dogs and cats to human years', () => {
    expect(ageMonths('2024-10-29', now)).toBe(24)
    expect(ageMonths('2024-10-30', now)).toBe(23)
    expect(humanYears('dog', 12)).toBe(15)
    expect(humanYears('dog', 24)).toBe(24)
    expect(humanYears('dog', 48)).toBe(34)
    expect(humanYears('cat', 48)).toBe(32)
    expect(humanYears('fish', 48)).toBeNull()
  })

  it('finds the next birthday and the age it brings', () => {
    expect(nextBirthday('2023-11-02', now)).toEqual({ day: '2026-11-02', turns: 3 })
    expect(nextBirthday('2023-10-29', now)).toEqual({ day: '2026-10-29', turns: 3 })
    expect(nextBirthday('2023-01-05', now)).toEqual({ day: '2027-01-05', turns: 4 })
  })
})

describe('daily routine', () => {
  it('counts repetitions up to each task’s daily times', () => {
    const log = [done('feed', 0, 8), done('feed', 0, 12), done('feed', 0, 19)]
    expect(todayProgress(tasks, log, today)).toEqual({ done: 2, total: 3, complete: false })
    expect(todayProgress(tasks, [...log, done('walk', 0)], today).complete).toBe(true)
  })

  it('counts full days in a row, today included once complete', () => {
    const full = (daysAgo: number) => [
      done('feed', daysAgo, 8),
      done('feed', daysAgo, 18),
      done('walk', daysAgo),
    ]
    expect(streak(tasks, [...full(1), ...full(2), ...full(4)], now)).toBe(2)
    expect(streak(tasks, [...full(0), ...full(1)], now)).toBe(2)
    expect(streak([], full(0), now)).toBe(0)
  })
})

describe('care reminders', () => {
  const care = (due: string): Care => ({ id: due, pet: 'p', kind: 'flea', due, repeat: 30 })

  it('sorts by state and due date', () => {
    expect(careState(care(addDays(today, -1)), today)).toBe('overdue')
    expect(careState(care(today), today)).toBe('today')
    expect(careState(care(addDays(today, 5)), today)).toBe('soon')
    expect(careState(care(addDays(today, 20)), today)).toBe('later')
    const list = [care(addDays(today, 3)), care(addDays(today, -2)), care(addDays(today, 30))]
    expect(dueBy(list, addDays(today, 7)).map((item) => item.due)).toEqual([
      addDays(today, -2),
      addDays(today, 3),
    ])
  })
})
