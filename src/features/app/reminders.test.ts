import { usePetStore } from '@/features/pets'

import { appReminders } from './reminders'

const now = new Date(2026, 9, 29, 20)

beforeEach(() =>
  usePetStore.setState({
    pets: [
      {
        id: 'p',
        name: 'Mochi',
        species: 'dog',
        sex: 'female',
        coat: 'ginger',
        added: 0,
        birth: '2024-11-01',
      },
    ],
    care: [],
    tasks: [],
    log: [],
  }),
)

describe('care reminders', () => {
  it('keeps reminding about overdue care every morning until it is done', () => {
    usePetStore.setState({
      care: [{ id: 'c', pet: 'p', kind: 'flea', due: '2026-10-27', repeat: 30 }],
    })
    const reminders = appReminders(now)
    // This morning has passed at 8 pm, so the next six mornings
    expect(reminders).toHaveLength(6)
    expect(reminders.every((reminder) => reminder.body.includes('Mochi'))).toBe(true)
  })

  it('stays quiet on days with nothing due, apart from birthdays', () => {
    const reminders = appReminders(now)
    expect(reminders.map((reminder) => reminder.date.getDate())).toEqual([1])
  })
})

describe('timed task reminders', () => {
  const morning = new Date(2026, 9, 29, 7, 30)

  it('rings at each set time for three days, skipping times already past or done', () => {
    usePetStore.setState({
      tasks: [{ id: 'feed', pet: 'p', kind: 'feed', times: 2, remind: ['07:00', '18:00'] }],
      log: [],
    })
    const feeds = appReminders(morning).filter((reminder) => reminder.id.startsWith('task-'))
    // 07:00 today has passed: 18:00 today, then both times on the next two days
    expect(feeds.map((reminder) => [reminder.date.getDate(), reminder.date.getHours()])).toEqual([
      [29, 18],
      [30, 7],
      [30, 18],
      [31, 7],
      [31, 18],
    ])
    expect(feeds[0]!.body).toContain('Mochi')
  })

  it('drops today’s next reminder once that feed is ticked', () => {
    const early = new Date(2026, 9, 29, 6, 0)
    usePetStore.setState({
      tasks: [{ id: 'feed', pet: 'p', kind: 'feed', times: 2, remind: ['07:00', '18:00'] }],
      log: [{ id: 'l', task: 'feed', pet: 'p', at: early.getTime() }],
    })
    const today = appReminders(early).filter(
      (reminder) => reminder.id.startsWith('task-') && reminder.date.getDate() === 29,
    )
    expect(today.map((reminder) => reminder.date.getHours())).toEqual([18])
  })

  it('stays silent for tasks without reminder times', () => {
    usePetStore.setState({ tasks: [{ id: 'walk', pet: 'p', kind: 'walk', times: 2 }], log: [] })
    expect(appReminders(morning).some((reminder) => reminder.id.startsWith('task-'))).toBe(false)
  })
})
