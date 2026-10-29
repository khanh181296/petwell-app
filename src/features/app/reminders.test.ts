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
